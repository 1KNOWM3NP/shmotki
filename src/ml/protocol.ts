import type { Swatch } from '../domain/types';

export interface Analysis {
  cutout: Blob;
  cutoutOk: boolean;
  colors: Swatch[];
  embedding: number[];
  categoryScores: { id: string; score: number }[];
}

export type Stage = 'loading-models' | 'cutout' | 'classify';

export type ToWorker = { type: 'warmup' } | { type: 'analyze'; id: number; file: Blob };
export type FromWorker =
  | { type: 'progress'; id?: number; stage: Stage; pct?: number }
  | { type: 'result'; id: number; analysis: Analysis }
  | { type: 'error'; id?: number; message: string };
