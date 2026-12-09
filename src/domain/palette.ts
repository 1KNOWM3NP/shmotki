import { colorName, labToLch, rgbToLab } from './color';
import type { Rgb, Swatch } from './types';

type Lab = [number, number, number];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const d2 = (a: Lab, b: Lab) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/** Main colors of the opaque part of an RGBA image, biggest first. */
export function extractPalette(rgba: Uint8ClampedArray, w: number, h: number, k = 3): Swatch[] {
  const total = w * h;
  const opaque: number[] = [];
  for (let i = 0; i < total; i++) if (rgba[i * 4 + 3] > 128) opaque.push(i);
  if (opaque.length === 0) return [];

  const step = Math.max(1, Math.floor(opaque.length / 4000));
  const pts: Lab[] = [];
  const rgbs: Rgb[] = [];
  for (let j = 0; j < opaque.length; j += step) {
    const i = opaque[j] * 4;
    const rgb: Rgb = [rgba[i], rgba[i + 1], rgba[i + 2]];
    rgbs.push(rgb);
    pts.push(rgbToLab(rgb));
  }

  const rand = rng(42);
  const centers: Lab[] = [pts[Math.floor(rand() * pts.length)]];
  while (centers.length < Math.min(k, pts.length)) {
    const dist = pts.map((p) => Math.min(...centers.map((c) => d2(p, c))));
    const sum = dist.reduce((a, b) => a + b, 0);
    if (sum === 0) break;
    let r = rand() * sum;
    let idx = 0;
    while (r > dist[idx]) r -= dist[idx++];
    centers.push(pts[Math.min(idx, pts.length - 1)]);
  }

  const assign = new Array<number>(pts.length).fill(0);
  for (let iter = 0; iter < 12; iter++) {
    pts.forEach((p, i) => {
      let best = 0;
      for (let c = 1; c < centers.length; c++) if (d2(p, centers[c]) < d2(p, centers[best])) best = c;
      assign[i] = best;
    });
    for (let c = 0; c < centers.length; c++) {
      const members = pts.filter((_, i) => assign[i] === c);
      if (members.length) centers[c] = [0, 1, 2].map((d) => members.reduce((s, m) => s + m[d], 0) / members.length) as Lab;
    }
  }

  // merge near-identical clusters
  const groups: { lab: Lab; idx: number[] }[] = [];
  centers.forEach((c, ci) => {
    const idx = assign.flatMap((a, i) => (a === ci ? [i] : []));
    if (!idx.length) return;
    const near = groups.find((g) => d2(g.lab, c) < 100);
    if (near) near.idx.push(...idx);
    else groups.push({ lab: c, idx });
  });

  return groups
    .map((g) => {
      const rgb = [0, 1, 2].map((d) => Math.round(g.idx.reduce((s, i) => s + rgbs[i][d], 0) / g.idx.length)) as Rgb;
      const lch = labToLch(rgbToLab(rgb));
      return { rgb, lch, share: g.idx.length / pts.length, name: colorName(lch) };
    })
    .filter((s) => s.share >= 0.08)
    .sort((a, b) => b.share - a.share);
}
