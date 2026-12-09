export function fitSize(w: number, h: number, max: number): { w: number; h: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

/** A cutout is useful when it removed something but kept a real object. */
export function isCutoutUsable(alpha: Uint8ClampedArray): boolean {
  let n = 0;
  for (let i = 0; i < alpha.length; i++) if (alpha[i] > 128) n++;
  const share = n / alpha.length;
  return share >= 0.03 && share <= 0.98;
}

/** Bounding box of opaque pixels, padded by a share of the box's larger side. */
export function cropBox(alpha: Uint8ClampedArray, w: number, h: number, pad = 0.04) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (alpha[y * w + x] > 128) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return { x: 0, y: 0, w, h };
  const p = Math.ceil(Math.max(x1 - x0 + 1, y1 - y0 + 1) * pad);
  const x = Math.max(0, x0 - p), y = Math.max(0, y0 - p);
  return { x, y, w: Math.min(w, x1 + 1 + p) - x, h: Math.min(h, y1 + 1 + p) - y };
}
