import type { Context } from '../domain/engine';
import type { Item, Occasion, Prefs , Slot } from '../domain/types';
import { weatherNeeds, type Needs, type Weather } from '../domain/weather';

export function todayContext(occasion: Occasion, weather: Weather | null, prefs: Prefs, recent: string[], disliked: string[], skipped: Slot[] = []): Context {
  return {
    occasion,
    needs: weatherNeeds(weather, new Date().getMonth()),
    weather,
    prefs,
    recentKeys: new Set(recent),
    dislikedKeys: new Set(disliked),
    skipped,
  };
}

/** Context that ignores today's weather: for «с чем носить» and purchase checks. */
export function anyWeatherContext(anchor: Item, prefs: Prefs, disliked: string[]): Context {
  const needs: Needs = {
    outerRequired: anchor.slot === 'outer',
    outerMinWarmth: anchor.slot === 'outer' ? 1 : null,
    seasons: anchor.seasons.length ? anchor.seasons : ['summer', 'demi', 'winter'],
    maxTopWarmth: 5,
  };
  return {
    occasion: anchor.formality >= 4 ? 'work' : 'daily',
    needs,
    weather: null,
    prefs,
    recentKeys: new Set(),
    dislikedKeys: new Set(disliked),
    anchorId: anchor.id,
  };
}
