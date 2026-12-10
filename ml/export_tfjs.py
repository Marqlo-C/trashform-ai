"""Export the trained Keras model to TensorFlow.js format, without TensorFlow.

The official `tensorflowjs_converter` can't read models saved by Keras 3, and
installing it drags in a fragile dependency tree. This script reads the .h5
file directly with h5py and writes a TF.js "layers model":

    frontend/public/model/model.json         topology (Keras 2 style) + weight manifest
    frontend/public/model/group1-shard*.bin  weights, optionally uint8-quantized

It flattens the nested MobileNetV2 base and the classifier head into one
functional graph, translating Keras 3 configs to the Keras 2 shape TF.js expects.

Usage (from the repository root):
    pip install h5py numpy
    python ml/export_tfjs.py                      # uint8 weights, ~4x smaller
    python ml/export_tfjs.py --float32            # full-precision weights
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import h5py
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SHARD_BYTES = 4 * 1024 * 1024

# Keras 3 config keys that TF.js layers don't understand.
DROP_KEYS = {'groups', 'synchronized', 'keepdims', 'quantization_config', 'lora_rank', 'lora_alpha', 'seed'}


def _as_str(value):
    return value.decode() if isinstance(value, bytes) else value


def convert_value(key: str, value):
    """Translate one Keras 3 config value to its Keras 2 form."""
    if key == 'dtype' and isinstance(value, dict):  # DTypePolicy -> "float32"
        return value['config']['name']
    if isinstance(value, dict) and 'class_name' in value and 'config' in value:  # initializers etc.
        return {'class_name': value['class_name'], 'config': value['config']}
    return value


def convert_layer_config(class_name: str, config: dict) -> dict:
    out = {k: convert_value(k, v) for k, v in config.items() if k not in DROP_KEYS}
    if class_name == 'Dropout':
        out.pop('noise_shape', None)
    return out


def convert_inbound(nodes: list) -> list:
    """Keras 3 {'args': [tensor | [tensors]]} -> Keras 2 [[name, node, tensor, {}], ...]."""
    converted = []
    for node in nodes:
        tensors = []
        for arg in node['args']:
            for t in arg if isinstance(arg, list) else [arg]:
                name, node_index, tensor_index = t['config']['keras_history']
                tensors.append([name, node_index, tensor_index, {}])
        converted.append(tensors)
    return converted


def build_topology(model_config: dict) -> dict:
    """Flatten Sequential[Input, Functional(MobileNetV2), head...] into one functional model."""
    outer = model_config['config']['layers']
    input_cfg = next(l for l in outer if l['class_name'] == 'InputLayer')['config']
    base = next(l for l in outer if l['class_name'] == 'Functional')['config']

    base_input = base['input_layers'][0][0]
    layers = [{
        'class_name': 'InputLayer',
        'name': base_input,
        'config': {
            'name': base_input,
            'batch_input_shape': input_cfg['batch_shape'],
            'dtype': input_cfg.get('dtype', 'float32'),
            'sparse': False,
        },
        'inbound_nodes': [],
    }]
    for layer in base['layers']:
        if layer['class_name'] == 'InputLayer':
            continue
        cfg = convert_layer_config(layer['class_name'], layer['config'])
        layers.append({
            'class_name': layer['class_name'],
            'name': cfg['name'],
            'config': cfg,
            'inbound_nodes': convert_inbound(layer['inbound_nodes']),
        })

    previous = base['output_layers'][0][0]
    for layer in outer:
        if layer['class_name'] in ('InputLayer', 'Functional'):
            continue
        cfg = convert_layer_config(layer['class_name'], layer['config'])
        layers.append({
            'class_name': layer['class_name'],
            'name': cfg['name'],
            'config': cfg,
            'inbound_nodes': [[[previous, 0, 0, {}]]],
        })
        previous = cfg['name']

    return {
        'class_name': 'Model',
        'config': {
            'name': 'trashform',
            'layers': layers,
            'input_layers': [[base_input, 0, 0]],
            'output_layers': [[previous, 0, 0]],
        },
    }


def collect_weights(h5: h5py.File, topology: dict) -> list[tuple[str, np.ndarray]]:
    """Return (tfjs_weight_name, array) for every layer, keyed by layer name."""
    by_layer: dict[str, dict[str, np.ndarray]] = {}

    def visit(name, obj):
        if isinstance(obj, h5py.Dataset):
            parts = name.split('/')
            by_layer.setdefault(parts[-2], {})[parts[-1].split(':')[0]] = obj[()]

    h5['model_weights'].visititems(visit)

    # TF.js layer weight order and names, per layer type.
    order = {
        'Conv2D': ['kernel', 'bias'],
        'DepthwiseConv2D': ['depthwise_kernel', 'bias'],
        'Dense': ['kernel', 'bias'],
        'BatchNormalization': ['gamma', 'beta', 'moving_mean', 'moving_variance'],
    }
    weights = []
    for layer in topology['config']['layers']:
        names = order.get(layer['class_name'])
        if not names:
            continue
        stored = by_layer.get(layer['name'], {})
        if layer['class_name'] == 'DepthwiseConv2D' and 'kernel' in stored:
            stored['depthwise_kernel'] = stored.pop('kernel')
        for w in names:
            if w in stored:
                weights.append((f"{layer['name']}/{w}", stored[w].astype(np.float32)))
            elif not (w == 'bias' and not layer['config'].get('use_bias', True)):
                raise KeyError(f"missing weight {layer['name']}/{w}")
    return weights


def encode(weights, quantize: bool):
    specs, chunks = [], []
    for name, arr in weights:
        spec = {'name': name, 'shape': list(arr.shape), 'dtype': 'float32'}
        if quantize:
            lo, hi = float(arr.min()), float(arr.max())
            scale = (hi - lo) / 255 if hi > lo else 1.0
            q = np.round((arr - lo) / scale).clip(0, 255).astype(np.uint8)
            spec['quantization'] = {'dtype': 'uint8', 'min': lo, 'scale': scale}
            chunks.append(q.tobytes())
        else:
            chunks.append(arr.astype('<f4').tobytes())
        specs.append(spec)
    return specs, b''.join(chunks)


def export(h5_path: Path, out_dir: Path, quantize: bool) -> dict:
    with h5py.File(h5_path, 'r') as h5:
        model_config = json.loads(_as_str(h5.attrs['model_config']))
        topology = build_topology(model_config)
        weights = collect_weights(h5, topology)

    specs, blob = encode(weights, quantize)
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob('group1-shard*.bin'):
        old.unlink()
    n = max(1, math.ceil(len(blob) / SHARD_BYTES))
    paths = []
    for i in range(n):
        path = f'group1-shard{i + 1}of{n}.bin'
        (out_dir / path).write_bytes(blob[i * SHARD_BYTES:(i + 1) * SHARD_BYTES])
        paths.append(path)

    model_json = {
        'format': 'layers-model',
        'generatedBy': 'keras (h5)',
        'convertedBy': 'trashform ml/export_tfjs.py',
        'modelTopology': {'keras_version': '2.15.0', 'backend': 'tensorflow', 'model_config': topology},
        'weightsManifest': [{'paths': paths, 'weights': specs}],
    }
    (out_dir / 'model.json').write_text(json.dumps(model_json))
    return {'layers': len(topology['config']['layers']), 'weights': len(specs), 'bytes': len(blob), 'shards': n}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--model', type=Path, default=ROOT / 'models' / 'best_garbage_model.h5')
    parser.add_argument('--out', type=Path, default=ROOT / 'frontend' / 'public' / 'model')
    parser.add_argument('--float32', action='store_true', help='skip uint8 quantization')
    args = parser.parse_args()
    stats = export(args.model, args.out, quantize=not args.float32)
    print(f"Wrote {args.out}: {stats['layers']} layers, {stats['weights']} tensors, "
          f"{stats['bytes'] / 1e6:.1f} MB in {stats['shards']} shard(s)")


if __name__ == '__main__':
    main()
