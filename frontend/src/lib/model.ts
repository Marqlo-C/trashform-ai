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

export interface Classification {
  /** Class probabilities, in MATERIALS order */
  probs: number[];
  /** 0-1: how much visual detail the frame has (standard deviation of brightness) */
  detail: number;
}

/** Classify an image and measure how much there is to see in it. */
export async function classifyPixels(source: PixelSource): Promise<Classification> {
  const { tf, model } = await loadModel();
  const [output, spread] = tf.tidy(() => {
    const pixels = tf.browser.fromPixels(source).resizeBilinear([224, 224]);
    const { variance } = tf.moments(pixels.mean(2));
    const x = pixels
      .toFloat()
      .div(127.5) // must match training: MobileNetV2 scales pixels to [-1, 1]
      .sub(1)
      .expandDims(0) as TF.Tensor4D;
    // Test-time augmentation: also classify the mirror image and average.
    // Steadies borderline calls for one extra pass, with no retraining.
    const batch = tf.concat([x, tf.image.flipLeftRight(x)]);
    return [(model.predict(batch) as TF.Tensor).mean(0), variance.sqrt().div(255)];
  }) as [TF.Tensor, TF.Tensor];
  const probs = Array.from((await output.data()) as Float32Array);
  const detail = (await spread.data())[0];
  output.dispose();
  spread.dispose();
  if (probs.length !== MATERIALS.length) throw new Error('Model output does not match the material list');
  return { probs, detail };
}
