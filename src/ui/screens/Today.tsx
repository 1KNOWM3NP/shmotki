import { useMemo, useState } from 'react';
import { db } from '../../db/db';
import { generateOutfits } from '../../domain/engine';
import { suggestForHole } from '../../domain/gaps';
import { applyFeedback, type Feedback } from '../../domain/taste';
import type { Item, Occasion, Outfit, Settings, Slot } from '../../domain/types';
import { formatTemp, type Weather } from '../../domain/weather';
import { GearIcon } from '../components/icons';
import { OutfitCard } from '../components/OutfitCard';
import { todayContext } from '../context';
import { useKeyList, usePrefs } from '../hooks';
import { loadDemo, removeDemo } from '../demo';

const OCCASIONS: [Occasion, string][] = [
  ['daily', 'Каждый день'], ['work', 'Работа'], ['date', 'Свидание'], ['evening', 'Вечер'], ['sport', 'Спорт'],
];


function weatherParts(w: Weather | null, city: string): [string, string] {
  if (!w) return [city || 'Сегодня', 'погода не загрузилась, подбираю по сезону'];
  const sky = w.precip ? (w.temp < 1 ? 'снег' : 'дождь') : 'без осадков';
  return [`${formatTemp(w.temp)}°`, city ? `${sky}, ${city}` : sky];
}

export function Today({ items, settings, weather, save, onSettings, onAdd, onShop }: {
  items: Item[]; settings: Settings; weather: Weather | null; save: (s: Partial<Settings>) => Promise<void>;
  onSettings: () => void; onAdd: () => void; onShop: () => void;
}) {
  const [occasion, setOccasion] = useState<Occasion>('daily');
  const [prefs, savePrefs] = usePrefs();
  const [recent, pushRecent] = useKeyList('recent');
  const [disliked, pushDisliked] = useKeyList('disliked');

  // prefs are read once per shuffle so a like doesn't reorder the feed under your finger
  const skipped = settings.skipped ?? [];
  const { outfits, fills } = useMemo(() => {
    const ctx = todayContext(occasion, weather, prefs, recent, disliked, skipped);
    const r = generateOutfits(items, ctx, 5);
    const fills = r.outfits.map((o) => o.holes.flatMap((h) => {
      const s = suggestForHole(o.itemIds.map((id) => items.find((x) => x.id === id)!), h, ctx, settings.gender);
      return s ? [s] : [];
    }));
    return { ...r, fills };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, occasion, weather, disliked, skipped.join()]);
  const skip = (slot: Slot) => save({ skipped: [...skipped, slot] });

  const feedback = async (o: Outfit, fb: Feedback) => {
    await savePrefs(applyFeedback(prefs, o, items, fb));
    if (fb === 'dislike') await pushDisliked(o.key);
    if (fb === 'wear') {
      await pushRecent(o.key);
      const now = Date.now();
      await db.items.bulkUpdate(o.itemIds.map((id) => ({ key: id, changes: { wornAt: [...(items.find((x) => x.id === id)?.wornAt ?? []), now] } })));
    }
  };

  const [demoBusy, setDemoBusy] = useState(false);
  const showDemo = async () => { setDemoBusy(true); try { await loadDemo(settings.gender); } finally { setDemoBusy(false); } };
  const hasDemo = items.some((i) => i.demo);

  const oldest = items.reduce((m, i) => Math.min(m, i.createdAt), Date.now());
  const needBackup = items.length >= 5 && Date.now() - oldest > 3 * 864e5
    && (!settings.lastExportAt || Date.now() - settings.lastExportAt > 14 * 864e5);
  const date = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <main className="screen today">
      <header className="today-head">
        <div>
          <p className="today-date">{date}</p>
          <h1 className="h-display">{weatherParts(weather, settings.city)[0]}</h1>
          <p className="today-sky">{weatherParts(weather, settings.city)[1]}</p>
        </div>
        <button className="icon-btn" onClick={onSettings} aria-label="Настройки"><GearIcon /></button>
      </header>

      {hasDemo && (
        <div className="banner">
          <span>Это пример гардероба. Свои вещи добавляются через «+».</span>
          <button className="btn btn-small" onClick={removeDemo}>Убрать</button>
        </div>
      )}

      {needBackup && !hasDemo && (
        <div className="banner">
          <span>Шкаф хранится только на телефоне. Сохрани копию.</span>
          <button className="btn btn-ghost small" onClick={onSettings}>Сохранить</button>
        </div>
      )}

      {items.length > 0 && (
        <div className="chips" role="group" aria-label="Повод">
          {OCCASIONS.map(([o, l]) => (
            <button key={o} className="chip" aria-pressed={occasion === o} onClick={() => setOccasion(o)}>{l}</button>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty">
          <button className="empty-peek" disabled={demoBusy} onClick={showDemo} aria-label="Посмотреть на примере">
            {['w_knit', 'w_trench', 'w_skirt', 'w_boots'].map((f) => <img key={f} src={`${import.meta.env.BASE_URL}demo/${f}.webp`} alt="" />)}
          </button>
          <p className="h-section">Шкаф пока пустой</p>
          <p className="muted">Начни с одной вещи. Образ соберу сразу, а чего не хватает, подскажу и найду в магазинах.</p>
          <button className="btn btn-primary" onClick={onAdd}>Добавить первую вещь</button>
          <button className="link" disabled={demoBusy} onClick={showDemo}>{demoBusy ? 'Раскладываю пример…' : 'Сначала посмотреть на примере'}</button>
        </div>
      ) : outfits.length === 0 ? (
        <div className="empty">
          <p className="h-section">Для этого повода не складывается</p>
          <p className="muted">Вещи есть, но вместе они сюда не подходят. Выбери другой повод или посмотри, чего не хватает.</p>
          <button className="btn" onClick={onShop}>Чего не хватает</button>
        </div>
      ) : (
        <>
          <div className="feed" aria-label="Образы на сегодня">
            {outfits.map((o, i) => (
              <OutfitCard key={o.key} outfit={o} items={items} fill={fills[i]} maxPrice={settings.maxPrice} onSkip={skip}
                onFeedback={(fb) => feedback(o, fb)} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
