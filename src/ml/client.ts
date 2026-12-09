import type { Analysis, FromWorker, Stage } from './protocol';

export type { Analysis, Stage };

type Pending = { resolve: (a: Analysis) => void; reject: (e: Error) => void; onProgress?: (s: Stage, pct?: number) => void };

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, Pending>();
const listeners = new Set<(pct: number | undefined) => void>();
let lastModelPct: number | undefined;

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const die = () => {
    pending.forEach((p) => p.reject(new Error('Телефону не хватило памяти. Попробуй ещё раз.')));
    pending.clear();
    worker?.terminate();
    worker = null;
  };
  worker.onerror = die;
  worker.onmessageerror = die;
  worker.onmessage = (e: MessageEvent<FromWorker>) => {
    const m = e.data;
    if (m.type === 'progress') {
      if (m.stage === 'loading-models' && m.pct !== undefined) {
        lastModelPct = m.pct;
        listeners.forEach((l) => l(m.pct));
        pending.forEach((p) => p.onProgress?.('loading-models', m.pct));
      } else if (m.id !== undefined) pending.get(m.id)?.onProgress?.(m.stage, m.pct);
    } else if (m.type === 'result') {
      pending.get(m.id)?.resolve(m.analysis);
      pending.delete(m.id);
    } else if (m.type === 'error') {
      if (m.id !== undefined) {
        pending.get(m.id)?.reject(new Error(m.message));
        pending.delete(m.id);
      } else console.warn('model warmup failed:', m.message);
    }
  };
  return worker;
}

export function warmUp(): void {
  getWorker().postMessage({ type: 'warmup' });
}

/** Subscribe to model download progress (0..100). */
export function onModelProgress(fn: (pct: number | undefined) => void): () => void {
  listeners.add(fn);
  if (lastModelPct !== undefined) fn(lastModelPct);
  return () => listeners.delete(fn);
}

export function analyzeImage(file: Blob, onProgress?: (stage: Stage, pct?: number) => void): Promise<Analysis> {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, onProgress });
    getWorker().postMessage({ type: 'analyze', id, file });
  });
}
