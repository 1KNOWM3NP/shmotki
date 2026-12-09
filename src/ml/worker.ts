/// <reference lib="webworker" />
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';
import clipText from './clip-text.json';
import { loadU2Net, u2netMask } from './u2net';
import { CATEGORIES } from '../domain/catalog';
import { extractPalette } from '../domain/palette';
import { cropBox, fitSize, isCutoutUsable } from './image';
import type { Analysis, FromWorker, ToWorker } from './protocol';

env.allowLocalModels = false;

const CLIP_ID = 'Xenova/clip-vit-base-patch32';
const post = (m: FromWorker) => (self as unknown as Worker).postMessage(m);

const files = new Map<string, { loaded: number; total: number }>();
function onProgress(info: any) {
  if (info.status === 'progress' && info.file) {
    files.set(`${info.name}/${info.file}`, { loaded: info.loaded ?? 0, total: info.total ?? 0 });
    let l = 0, t = 0;
    for (const f of files.values()) { l += f.loaded; t += f.total; }
    post({ type: 'progress', stage: 'loading-models', pct: t ? Math.round((l / t) * 100) : undefined });
  }
}

interface Models {
  processor: any;
  vision: any;
  textEmbeds: Float32Array[];
}

let ready: Promise<Models> | null = null;

function normalize(v: ArrayLike<number>): Float32Array {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1;
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] / n;
  return out;
}

function load(): Promise<Models> {
  if (ready) return ready;
  ready = (async () => {
    const [processor, vision] = await Promise.all([
      AutoProcessor.from_pretrained(CLIP_ID, { progress_callback: onProgress }),
      CLIPVisionModelWithProjection.from_pretrained(CLIP_ID, { dtype: 'q8', progress_callback: onProgress }),
    ]);
    await loadU2Net((loaded, total) => onProgress({ status: 'progress', name: 'u2netp', file: 'model.onnx', loaded, total }));
    const table = clipText as Record<string, number[]>;
    const textEmbeds = CATEGORIES.map((c) => normalize(table[c.id]));
    return { processor, vision, textEmbeds };
  })();
  ready.catch(() => { ready = null; });
  return ready;
}

async function analyze(id: number, file: Blob): Promise<Analysis> {
  post({ type: 'progress', id, stage: 'loading-models' });
  const m = await load();

  post({ type: 'progress', id, stage: 'cutout' });
  const bmp = await createImageBitmap(file);
  const { w, h } = fitSize(bmp.width, bmp.height, 1024);
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const src = ctx.getImageData(0, 0, w, h);

  const alpha = await u2netMask(src.data, w, h);
  const rgba = new Uint8ClampedArray(src.data);
  for (let i = 0; i < w * h; i++) rgba[i * 4 + 3] = alpha[i];
  const cutoutOk = isCutoutUsable(alpha);

  let box = { x: 0, y: 0, w, h };
  if (cutoutOk) {
    box = cropBox(alpha, w, h, 0.04);
  } else {
    for (let i = 0; i < w * h; i++) rgba[i * 4 + 3] = 255;
  }
  ctx.clearRect(0, 0, w, h);
  ctx.putImageData(new ImageData(rgba, w, h), 0, 0);
  const cropped = ctx.getImageData(box.x, box.y, box.w, box.h);

  // palette: the cutout itself, or the central part of the photo when the cutout failed
  let palette;
  if (cutoutOk) palette = extractPalette(cropped.data, box.w, box.h);
  else {
    const cx = Math.round(w * 0.25), cy = Math.round(h * 0.25);
    const mid = ctx.getImageData(cx, cy, Math.round(w * 0.5), Math.round(h * 0.5));
    palette = extractPalette(mid.data, mid.width, mid.height);
  }

  const size = fitSize(box.w, box.h, 800);
  const outCanvas = new OffscreenCanvas(size.w, size.h);
  const octx = outCanvas.getContext('2d')!;
  const tmp = new OffscreenCanvas(box.w, box.h);
  tmp.getContext('2d')!.putImageData(cropped, 0, 0);
  octx.drawImage(tmp, 0, 0, size.w, size.h);
  // Safari can't encode WebP and silently falls back to PNG; photos without a cutout go as JPEG
  const cutout = cutoutOk
    ? await outCanvas.convertToBlob({ type: 'image/webp', quality: 0.86 })
    : await outCanvas.convertToBlob({ type: 'image/jpeg', quality: 0.85 });

  post({ type: 'progress', id, stage: 'classify' });
  // CLIP sees the item on white, like a catalog photo
  const clipCanvas = new OffscreenCanvas(box.w, box.h);
  const cctx = clipCanvas.getContext('2d')!;
  cctx.fillStyle = '#fff';
  cctx.fillRect(0, 0, box.w, box.h);
  cctx.drawImage(tmp, 0, 0);
  const clipData = cctx.getImageData(0, 0, box.w, box.h);
  const img = new RawImage(clipData.data, box.w, box.h, 4).rgb();
  const { image_embeds } = await m.vision(await m.processor(img));
  const emb = normalize(image_embeds.data as Float32Array);

  const logits = m.textEmbeds.map((t) => {
    let d = 0;
    for (let i = 0; i < t.length; i++) d += t[i] * emb[i];
    return d * 100;
  });
  const mx = Math.max(...logits);
  const ex = logits.map((l) => Math.exp(l - mx));
  const sum = ex.reduce((a, b) => a + b, 0);
  const categoryScores = CATEGORIES.map((c, i) => ({ id: c.id, score: ex[i] / sum })).sort((a, b) => b.score - a.score);

  return { cutout, cutoutOk, colors: palette, embedding: Array.from(emb), categoryScores };
}

self.onmessage = async (e: MessageEvent<ToWorker>) => {
  const msg = e.data;
  if (msg.type === 'warmup') {
    load().catch((err) => post({ type: 'error', message: String(err?.message ?? err) }));
    return;
  }
  try {
    post({ type: 'result', id: msg.id, analysis: await analyze(msg.id, msg.file) });
  } catch (err: any) {
    post({ type: 'error', id: msg.id, message: String(err?.message ?? err) });
  }
};
