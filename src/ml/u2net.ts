/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web/webgpu';

const URL_U2NETP = 'https://huggingface.co/BritishWerewolf/U-2-Netp/resolve/main/onnx/model.onnx';
const SIZE = 320;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

let session: Promise<ort.InferenceSession> | null = null;

async function fetchCached(url: string, onProgress?: (loaded: number, total: number) => void): Promise<ArrayBuffer> {
  const cache = await caches.open('shmotki-models');
  const hit = await cache.match(url);
  if (hit) return hit.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`model download failed: ${r.status}`);
  const total = Number(r.headers.get('content-length') ?? 0);
  const reader = r.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onProgress?.(loaded, total);
  }
  const buf = new Uint8Array(loaded);
  let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.length; }
  await cache.put(url, new Response(buf));
  return buf.buffer;
}

export function loadU2Net(onProgress?: (loaded: number, total: number) => void) {
  if (!session) {
    session = fetchCached(URL_U2NETP, onProgress).then((b) => ort.InferenceSession.create(b, { executionProviders: ['wasm'] }));
    session.catch(() => { session = null; });
  }
  return session;
}

/** Foreground mask (0..255) of an RGBA image, same size as the input. */
export async function u2netMask(rgba: Uint8ClampedArray, w: number, h: number): Promise<Uint8ClampedArray> {
  const s = await loadU2Net();
  const src = new OffscreenCanvas(w, h);
  src.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);
  const small = new OffscreenCanvas(SIZE, SIZE);
  const sctx = small.getContext('2d', { willReadFrequently: true })!;
  sctx.drawImage(src, 0, 0, SIZE, SIZE);
  const px = sctx.getImageData(0, 0, SIZE, SIZE).data;

  let max = 1;
  for (let i = 0; i < px.length; i++) if ((i & 3) !== 3 && px[i] > max) max = px[i];
  const input = new Float32Array(3 * SIZE * SIZE);
  for (let i = 0; i < SIZE * SIZE; i++)
    for (let c = 0; c < 3; c++) input[c * SIZE * SIZE + i] = (px[i * 4 + c] / max - MEAN[c]) / STD[c];

  const feeds = { [s.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) };
  const out = await s.run(feeds);
  const pred = out[s.outputNames[0]].data as Float32Array;
  let mn = Infinity, mx = -Infinity;
  for (const v of pred) { if (v < mn) mn = v; if (v > mx) mx = v; }
  const range = mx - mn || 1;

  const m = new ImageData(SIZE, SIZE);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const v = Math.round(((pred[i] - mn) / range) * 255);
    m.data[i * 4] = m.data[i * 4 + 1] = m.data[i * 4 + 2] = v;
    m.data[i * 4 + 3] = 255;
  }
  const mc = new OffscreenCanvas(SIZE, SIZE);
  mc.getContext('2d')!.putImageData(m, 0, 0);
  const big = new OffscreenCanvas(w, h);
  const bctx = big.getContext('2d', { willReadFrequently: true })!;
  bctx.drawImage(mc, 0, 0, w, h);
  const bd = bctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8ClampedArray(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = bd[i * 4];
  return mask;
}
