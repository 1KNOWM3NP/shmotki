import { useMemo, useState } from 'react';
import { db } from '../../db/db';
import { generateOutfits } from '../../domain/engine';
import { applyFeedback, type Feedback } from '../../domain/taste';
import type { Item, Occasion, Outfit, Settings, Slot } from '../../domain/types';
import { formatTemp, type Weather } from '../../domain/weather';
import { GearIcon } from '../components/icons';
import { OutfitCard } from '../components/OutfitCard';
import { todayContext } from '../context';
import { useKeyList, usePrefs } from '../hooks';

const OCCASIONS: [Occasion, string][] = [
  ['daily', 'Каждый день'], ['work', 'Работа'], ['date', 'Свидание'], ['evening', 'Вечер'], ['sport', 'Спорт'],
];

const MISSING: Record<Slot, string> = {
  top: 'Добавь пару футболок, рубашек или свитеров, и я соберу первые образы.',
  bottom: 'Не хватает низа: джинсов, брюк или юбки.',
  onepiece: '',
  shoes: 'Добавь обувь, и я соберу первые образы.',
  outer: 'На улице холодно, а верхней одежды в шкафу нет. Добавь куртку или пальто.',
  accessory: '',
};

function weatherLine(w: Weather | null, city: string) {
  if (!w) return city ? `${city}, погода не загрузилась` : 'Погода по сезону';
  const sky = w.precip ? (w.temp < 1 ? 'снег' : 'дождь') : 'без осадков';
  return `${formatTemp(w.temp)}, ${sky}`;
}

export function Today({ items, settings, weather, onSettings, onAdd }: {
  items: Item[]; settings: Settings; weather: Weather | null; onSettings: () => void; onAdd: () => void;
}) {
  const [occasion, setOccasion] = useState<Occasion>('daily');
  const [prefs, savePrefs] = usePrefs();
  const [recent, pushRecent] = useKeyList('recent');
  const [disliked, pushDisliked] = useKeyList('disliked');

  // prefs are read once per shuffle so a like doesn't reorder the feed under your finger
  const { outfits, missing } = useMemo(
    () => generateOutfits(items, todayContext(occasion, weather, prefs, recent, disliked), 5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, occasion, weather, disliked],
  );

  const feedback = async (o: Outfit, fb: Feedback) => {
    await savePrefs(applyFeedback(prefs, o, items, fb));
    if (fb === 'dislike') await pushDisliked(o.key);
    if (fb === 'wear') {
      await pushRecent(o.key);
      const now = Date.now();
      await db.items.bulkUpdate(o.itemIds.map((id) => ({ key: id, changes: { wornAt: [...(items.find((x) => x.id === id)?.wornAt ?? []), now] } })));
    }
  };

  const oldest = items.reduce((m, i) => Math.min(m, i.createdAt), Date.now());
  const needBackup = items.length >= 5 && Date.now() - oldest > 3 * 864e5
    && (!settings.lastExportAt || Date.now() - settings.lastExportAt > 14 * 864e5);
  const date = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <main className="screen today">
      <header className="today-head">
        <div>
          <p className="today-date">{date}</p>
          <h1 className="h-display">{weatherLine(weather, settings.city)}</h1>
        </div>
        <button className="icon-btn" onClick={onSettings} aria-label="Настройки"><GearIcon /></button>
      </header>

      {needBackup && (
        <div className="banner">
          <span>Шкаф хранится только на телефоне. Сохрани копию.</span>
          <button className="btn btn-ghost small" onClick={onSettings}>Сохранить</button>
        </div>
      )}

      <div className="chips" role="group" aria-label="Повод">
        {OCCASIONS.map(([o, l]) => (
          <button key={o} className="chip" aria-pressed={occasion === o} onClick={() => setOccasion(o)}>{l}</button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <p className="h-section">Шкаф пока пустой</p>
          <p className="muted">Сфоткай несколько вещей: верх, низ и обувь. Этого хватит для первых образов.</p>
          <button className="btn btn-tape" onClick={onAdd}>Сфоткать вещи</button>
        </div>
      ) : outfits.length === 0 ? (
        <div className="empty">
          <p className="h-section">Пока не из чего собрать</p>
          {(missing.length ? missing : []).map((s) => MISSING[s] && <p key={s} className="muted">{MISSING[s]}</p>)}
          {!missing.length && <p className="muted">Для повода «{OCCASIONS.find((x) => x[0] === occasion)![1]}» вещи не складываются в образ. Попробуй другой повод или добавь вещей.</p>}
          <button className="btn btn-tape" onClick={onAdd}>Добавить вещи</button>
        </div>
      ) : (
        <div className="feed" aria-label="Образы на сегодня">
          {outfits.map((o) => (
            <OutfitCard key={o.key} outfit={o} items={items} onFeedback={(fb) => feedback(o, fb)} />
          ))}
        </div>
      )}
    </main>
  );
}
