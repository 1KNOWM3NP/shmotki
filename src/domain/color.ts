import type { Lch, Rgb, Swatch } from './types';

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

export function rgbToLab([r, g, b]: Rgb): [number, number, number] {
  const R = toLinear(r), G = toLinear(g), B = toLinear(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function labToLch([L, a, b]: [number, number, number]): Lch {
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [L, Math.hypot(a, b), h < 0 ? h + 360 : h];
}

export function lchToLab([L, C, h]: Lch): [number, number, number] {
  const r = (h * Math.PI) / 180;
  return [L, C * Math.cos(r), C * Math.sin(r)];
}

export const rgbToLch = (rgb: Rgb): Lch => labToLch(rgbToLab(rgb));

export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function deltaE(a: Lch, b: Lch): number {
  const p = lchToLab(a), q = lchToLab(b);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

const inHue = (h: number, from: number, to: number) => h >= from && h < to;

const isBeige = ([L, C, h]: Lch) => inHue(h, 50, 95) && C < 35 && L > 55;
const isDenim = ([L, C, h]: Lch) => inHue(h, 230, 290) && C >= 15 && C <= 40 && L >= 20 && L <= 60;
const isKhaki = ([L, C, h]: Lch) => inHue(h, 85, 115) && C < 30 && L > 25;
const isBrown = ([L, C, h]: Lch) => inHue(h, 30, 85) && L < 50 && C < 45;

export function isNeutral(lch: Lch): boolean {
  return lch[1] < 12 || isBeige(lch) || isDenim(lch) || isKhaki(lch) || isBrown(lch);
}

export function colorName(lch: Lch): string {
  const [L, C, h] = lch;
  if (L < 18 && C < 25) return 'чёрный';
  if (C < 10) {
    if (L > 88) return 'белый';
    if (L < 25) return 'чёрный';
    return 'серый';
  }
  if (isBeige(lch)) return L > 90 ? 'белый' : 'бежевый';
  if (isKhaki(lch)) return L < 45 ? 'оливковый' : 'хаки';
  if (isDenim(lch)) return L < 30 ? 'тёмно-синий' : 'деним';
  if (isBrown(lch)) return 'коричневый';
  if (h >= 345 || h < 50) {
    if (L > 72) return 'розовый';
    return L < 35 ? 'бордовый' : 'красный';
  }
  if (inHue(h, 50, 75)) return 'оранжевый';
  if (inHue(h, 75, 105)) return L < 55 ? 'оливковый' : 'жёлтый';
  if (inHue(h, 105, 200)) return 'зелёный';
  if (inHue(h, 200, 310)) {
    if (L < 35) return 'тёмно-синий';
    return L > 65 ? 'голубой' : 'синий';
  }
  if (inHue(h, 310, 335)) return 'фиолетовый';
  return 'розовый';
}

export type HarmonyKind = 'neutral' | 'single-accent' | 'tone-on-tone' | 'analogous' | 'contrast' | 'clash';

const list = (names: string[]) => {
  const u = [...new Set(names)];
  if (u.length <= 1) return u[0] ?? '';
  return `${u.slice(0, -1).join(', ')} и ${u[u.length - 1]}`;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function harmony(colors: Swatch[]): { kind: HarmonyKind; score: number; reason: string } {
  const accents = colors.filter((c) => !isNeutral(c.lch));
  const neutrals = colors.filter((c) => isNeutral(c.lch));
  const nNames = neutrals.map((c) => c.name);

  if (accents.length === 0) {
    return { kind: 'neutral', score: 0.8, reason: `Спокойная нейтральная база: ${list(nNames)} сочетаются без усилий.` };
  }
  if (accents.length === 1) {
    const a = accents[0].name;
    return { kind: 'single-accent', score: 0.9, reason: `Единственный яркий цвет здесь ${a}, ${nNames.length ? list(nNames) + ' его не перебивают' : 'и ему ничего не мешает'}.` };
  }
  let maxD = 0;
  for (let i = 0; i < accents.length; i++)
    for (let j = i + 1; j < accents.length; j++) maxD = Math.max(maxD, hueDistance(accents[i].lch[2], accents[j].lch[2]));
  const aNames = list(accents.map((c) => c.name));
  if (maxD < 25) return { kind: 'tone-on-tone', score: 0.85, reason: `Тон в тон: ${aNames} из одной гаммы, образ выглядит собранным.` };
  if (maxD < 50) return { kind: 'analogous', score: 0.8, reason: `${cap(aNames)} стоят рядом на цветовом круге, поэтому переход мягкий.` };
  if (accents.length === 2 && maxD >= 150) {
    return { kind: 'contrast', score: 0.7, reason: `${cap(aNames)} дают контрастную пару${nNames.length ? `, а ${list(nNames)} её уравновешивают` : ''}.` };
  }
  return { kind: 'clash', score: 0, reason: `${cap(aNames)} спорят между собой.` };
}
