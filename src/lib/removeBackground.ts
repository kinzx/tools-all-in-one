'use client';

import type { InferenceSession } from 'onnxruntime-web/wasm';

const MODEL_PATH = '/models/u2netp.onnx';
const MODEL_INPUT_SIZE = 320;

// ImageNet normalization used by U2Net / U2Netp
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

let ortModulePromise: Promise<typeof import('onnxruntime-web/wasm')> | null = null;
let sessionPromise: Promise<InferenceSession> | null = null;

async function getOrt() {
  if (!ortModulePromise) {
    ortModulePromise = import('onnxruntime-web/wasm').then((ort) => {
      ort.env.wasm.wasmPaths = {
        mjs: '/ort/ort-wasm-simd-threaded.mjs',
        wasm: '/ort/ort-wasm-simd-threaded.wasm',
      };
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.proxy = false;
      return ort;
    });
  }
  return ortModulePromise;
}

async function getSession(onProgress?: (status: string) => void): Promise<InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      onProgress?.('Memuat runtime ONNX...');
      const ort = await getOrt();
      onProgress?.('Memuat model U²-Netp (4,4 MB)...');
      return ort.InferenceSession.create(MODEL_PATH, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
    })().catch((err) => {
      // Allow retry if loading failed
      sessionPromise = null;
      throw err;
    });
  }
  return sessionPromise;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar'));
    img.src = src;
  });
}

function preprocess(img: HTMLImageElement): Float32Array {
  const canvas = document.createElement('canvas');
  canvas.width = MODEL_INPUT_SIZE;
  canvas.height = MODEL_INPUT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context tidak tersedia');

  ctx.drawImage(img, 0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);
  const { data } = ctx.getImageData(0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);

  const area = MODEL_INPUT_SIZE * MODEL_INPUT_SIZE;
  const tensorData = new Float32Array(3 * area);

  // Convert HWC RGBA [0..255] to CHW RGB normalized
  for (let i = 0; i < area; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;

    tensorData[i] = (r - MEAN[0]) / STD[0];
    tensorData[area + i] = (g - MEAN[1]) / STD[1];
    tensorData[2 * area + i] = (b - MEAN[2]) / STD[2];
  }

  return tensorData;
}

export interface RemoveBackgroundResult {
  dataUrl: string;
  width: number;
  height: number;
  durationMs: number;
}

export async function removeBackgroundWithOnnx(
  imageSrc: string,
  options?: {
    onProgress?: (status: string) => void;
    threshold?: number; // 0 = soft alpha, >0 = sharper cutout
  }
): Promise<RemoveBackgroundResult> {
  const { onProgress, threshold = 0 } = options ?? {};
  const startTime = performance.now();

  const img = await loadImage(imageSrc);
  const ort = await getOrt();
  const session = await getSession(onProgress);

  onProgress?.('Memproses gambar dengan AI...');
  const inputData = preprocess(img);
  const inputTensor = new ort.Tensor('float32', inputData, [
    1,
    3,
    MODEL_INPUT_SIZE,
    MODEL_INPUT_SIZE,
  ]);

  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];
  const results = await session.run({ [inputName]: inputTensor });
  const outputTensor = results[outputName];
  const maskData = outputTensor.data as Float32Array;

  // Min-max normalize mask to [0..1]
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < maskData.length; i++) {
    const v = maskData[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const range = max - min || 1;

  // Create mask canvas at 320x320
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = MODEL_INPUT_SIZE;
  maskCanvas.height = MODEL_INPUT_SIZE;
  const maskCtx = maskCanvas.getContext('2d');
  if (!maskCtx) throw new Error('Canvas mask context tidak tersedia');

  const maskImgData = maskCtx.createImageData(MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);
  for (let i = 0; i < MODEL_INPUT_SIZE * MODEL_INPUT_SIZE; i++) {
    let norm = (maskData[i] - min) / range;
    if (threshold > 0) {
      // Soft contrast boost around threshold
      norm = norm >= threshold ? Math.min(1, (norm - threshold) / (1 - threshold) + 0.5) : 0;
    }
    const alpha = Math.max(0, Math.min(255, Math.round(norm * 255)));
    maskImgData.data[i * 4] = 255;
    maskImgData.data[i * 4 + 1] = 255;
    maskImgData.data[i * 4 + 2] = 255;
    maskImgData.data[i * 4 + 3] = alpha;
  }
  maskCtx.putImageData(maskImgData, 0, 0);

  // Upscale mask smoothly to original image dimensions
  const width = img.naturalWidth;
  const height = img.naturalHeight;

  const resizedMaskCanvas = document.createElement('canvas');
  resizedMaskCanvas.width = width;
  resizedMaskCanvas.height = height;
  const resizedMaskCtx = resizedMaskCanvas.getContext('2d');
  if (!resizedMaskCtx) throw new Error('Canvas resize mask context tidak tersedia');
  resizedMaskCtx.imageSmoothingEnabled = true;
  resizedMaskCtx.imageSmoothingQuality = 'high';
  resizedMaskCtx.drawImage(maskCanvas, 0, 0, width, height);
  const resizedMaskData = resizedMaskCtx.getImageData(0, 0, width, height).data;

  // Apply alpha mask to original image
  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('Canvas output context tidak tersedia');
  outCtx.drawImage(img, 0, 0, width, height);
  const outImgData = outCtx.getImageData(0, 0, width, height);

  for (let i = 0; i < width * height; i++) {
    outImgData.data[i * 4 + 3] = resizedMaskData[i * 4 + 3];
  }
  outCtx.putImageData(outImgData, 0, 0);

  const durationMs = Math.round(performance.now() - startTime);

  return {
    dataUrl: outCanvas.toDataURL('image/png'),
    width,
    height,
    durationMs,
  };
}
