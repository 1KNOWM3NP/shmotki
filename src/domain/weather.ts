import type { Season } from './types';

export interface Weather { temp: number; precip: boolean }
export interface Needs { outerMinWarmth: number | null; outerRequired: boolean; seasons: Season[]; maxTopWarmth: number }

// typical temperature by month for central Russia, used when weather is unknown
const TYPICAL = [-7, -7, 0, 8, 15, 21, 21, 21, 13, 6, 0, -7];

export function weatherNeeds(w: Weather | null, month: number): Needs {
  const t = w ? w.temp : TYPICAL[((month % 12) + 12) % 12];
  if (t < 0) return { outerRequired: true, outerMinWarmth: 4, seasons: ['winter'], maxTopWarmth: 5 };
  if (t < 10) return { outerRequired: true, outerMinWarmth: 3, seasons: ['demi', 'winter'], maxTopWarmth: 5 };
  if (t < 17) return { outerRequired: false, outerMinWarmth: 1, seasons: ['demi'], maxTopWarmth: 4 };
  if (t < 24) return { outerRequired: false, outerMinWarmth: null, seasons: ['demi', 'summer'], maxTopWarmth: 3 };
  return { outerRequired: false, outerMinWarmth: null, seasons: ['summer'], maxTopWarmth: 2 };
}

export const formatTemp = (t: number) => `${t < 0 ? '−' : t > 0 ? '+' : ''}${Math.abs(Math.round(t))}`;

export async function fetchWeather(lat: number, lon: number): Promise<Weather | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation`;
    const r = await fetch(url);
    if (!r.ok) return null;
    const j = await r.json();
    return { temp: j.current.temperature_2m, precip: j.current.precipitation > 0 };
  } catch {
    return null;
  }
}

export async function geocode(city: string): Promise<{ lat: number; lon: number; name: string } | null> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru`;
    const r = await fetch(url);
    if (!r.ok) return null;
    const j = await r.json();
    const g = j.results?.[0];
    return g ? { lat: g.latitude, lon: g.longitude, name: g.name } : null;
  } catch {
    return null;
  }
}
