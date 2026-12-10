import type * as TF from '@tensorflow/tfjs';
import { MATERIALS } from './materials';

type Loaded = { tf: typeof TF; model: TF.LayersModel };
export type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';
export type PixelSource = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap | ImageData;

const MODEL_URL = '/model/model.json';
let loading: Promise<Loaded> | null = null;
let status: ModelStatus = 'idle';
const listeners = new Set<(s: ModelStatus) => void>();

function setStatus(s: ModelStatus) {
  status = s;
  listeners.forEach((fn) => fn(s));
}

export function modelStatus() {
  return status;
}

export function onModelStatus(fn: (s: ModelStatus) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Load TensorFlow.js and the classifier once. Both are code-split, so the
 * page renders before the ~3 MB of model weights arrive; the browser caches them.
 */
export function loadModel(): Promise<Loaded> {
  if (!loading) {
    setStatus('loading');
    loading = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const model = await tf.loadLayersModel(MODEL_URL);
      // Warm-up run compiles the GPU shaders, so the first real photo is fast.
      tf.tidy(() => model.predict(tf.zeros([1, 224, 224, 3])));
      setStatus('ready');
      return { tf, model };
    })();
    loading.catch(() => {
      loading = null;
      setStatus('error');
    });
  }
  return loading;
}

/** Class probabilities for an image, in MATERIALS order. */
export async function classifyPixels(source: PixelSource): Promise<number[]> {
  const { tf, model } = await loadModel();
  const output = tf.tidy(() => {
    const x = tf.browser
      .fromPixels(source)
      .resizeBilinear([224, 224])
      .toFloat()
      .div(127.5) // must match training: MobileNetV2 scales pixels to [-1, 1]
      .sub(1)
      .expandDims(0);
    return model.predict(x) as TF.Tensor;
  });
  const probs = Array.from(await output.data());
  output.dispose();
  if (probs.length !== MATERIALS.length) throw new Error('Model output does not match the material list');
  return probs;
}
