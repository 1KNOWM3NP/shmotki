import { useMemo, useRef, useState } from 'react';
import { db } from '../../db/db';
import { categoriesFor } from '../../domain/catalog';
import { BASE_COLORS, findGaps } from '../../domain/gaps';
import { checkPurchase } from '../../domain/purchase';
import { shopLinks } from '../../domain/shop';
import type { Item, Settings } from '../../domain/types';
import { analyzeImage, type Analysis } from '../../ml/client';
import { BackIcon } from '../components/icons';
import { Swatches } from '../components/ItemFields';
import { ItemImage } from '../components/ItemImage';
import { ModelProgress } from '../components/ModelProgress';
import { OutfitCard } from '../components/OutfitCard';
import { anyWeatherContext, todayContext } from '../context';
import { useKeyList, usePrefs } from '../hooks';
import { draftFrom, itemFrom, plural } from '../itemFactory';

const PRICES: [number | null, string][] = [[2000, 'до 2 000 ₽'], [5000, 'до 5 000 ₽'], [10000, 'до 10 000 ₽'], [null, 'Любая цена']];

export function Shop({ items, settings, save, onClose }: {
  items: Item[]; settings: Settings; save: (s: Partial<Settings>) => Promise<void>; onClose: () => void;
}) {
  return (
    <div className="overlay" role="dialog" aria-label="Перед покупкой">
      <div className="overlay-head">
        <button className="icon-btn" onClick={onClose} aria-label="Назад"><BackIcon /></button>
        <h1 className="h-section">Перед покупкой</h1>
      </div>
      <main className="screen shop">
        <Check items={items} settings={settings} />
        <h2 className="h-section shop-gaps-head">Чего не хватает в шкафу</h2>
        <Gaps items={items} settings={settings} save={save} />
      </main>
    </div>
  );
}

function Check({ items, settings }: { items: Item[]; settings: Settings }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cand, setCand] = useState<{ a: Analysis; item: Item } | null>(null);
  const [saved, setSaved] = useState(false);
  const [prefs] = usePrefs();
  const [disliked] = useKeyList('disliked');
  const allowed = new Set(categoriesFor(settings.gender).map((c) => c.id));

  const run = async (f: File) => {
    setBusy(true); setErr(''); setCand(null); setSaved(false);
    try {
      const a = await analyzeImage(f);
      setCand({ a, item: itemFrom(a, draftFrom(a, allowed), crypto.randomUUID()) });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  const result = useMemo(
    () => (cand ? checkPurchase(cand.item, items, anyWeatherContext(cand.item, prefs, disliked)) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cand, items],
  );

  const keep = async () => {
    if (!cand) return;
    setSaved(true);
    await db.items.put({ ...cand.item, createdAt: Date.now() });
  };

  return (
    <section className="check">
      <ModelProgress active={busy} />
      {!cand && !busy && (
        <p className="muted no-margin">Присматриваешь вещь? Сфоткай её в магазине или сделай скриншот с сайта: скажу, с чем из шкафа она сочетается и нет ли уже похожей.</p>
      )}
      {busy && <p className="muted">Смотрю на вещь…</p>}
      {err && <p className="error small">Не получилось разобрать фото: {err}</p>}

      {cand && result && (
        <div className="verdict">
          <div className="verdict-pic"><ItemImage item={cand.item} /></div>
          <Swatches colors={cand.a.colors} />
          {result.duplicates.length > 0 ? (
            <>
              <h2 className="h-section">Похожая уже есть</h2>
              <ul className="dupes">
                {result.duplicates.map((d) => <li key={d.id}><ItemImage item={d} /></li>)}
              </ul>
              <p className="muted">Если хочется именно такую, это повод, но для образов она почти ничего не добавит.</p>
            </>
          ) : (
            <h2 className="h-section">
              {result.gain > 0
                ? `С твоим шкафом даёт ${result.gain} ${plural(result.gain, 'образ', 'образа', 'образов')}`
                : 'С твоим шкафом её пока не с чем носить'}
            </h2>
          )}
          {result.examples.map((o) => <OutfitCard key={o.key} outfit={o} items={[...items, cand.item]} compact />)}
          {saved ? <p className="small" role="status">Добавлено в шкаф.</p> : (
            <button className="btn btn-tape btn-block" onClick={keep}>Беру, добавить в шкаф</button>
          )}
        </div>
      )}

      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) run(f); }} />
      <button className="btn btn-primary btn-block" disabled={busy} onClick={() => input.current?.click()}>
        {cand ? 'Проверить другую' : 'Проверить вещь'}
      </button>
    </section>
  );
}

function Gaps({ items, settings, save }: { items: Item[]; settings: Settings; save: (s: Partial<Settings>) => Promise<void> }) {
  const [prefs] = usePrefs();
  const gaps = useMemo(
    () => findGaps(items, todayContext('daily', null, prefs, [], []), settings.gender),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, settings.gender],
  );
  const rgbOf = (name: string) => BASE_COLORS.find((c) => c[0] === name)?.[1] ?? [128, 128, 128];

  if (items.length < 3) {
    return <div className="empty"><p className="muted">Добавь хотя бы верх, низ и обувь, тогда станет видно, чего не хватает.</p></div>;
  }

  return (
    <section className="gaps">
      <div className="chips" role="group" aria-label="Цена">
        {PRICES.map(([p, l]) => (
          <button key={l} className="chip" aria-pressed={settings.maxPrice === p} onClick={() => save({ maxPrice: p })}>{l}</button>
        ))}
      </div>
      {gaps.length === 0 && <p className="muted">Шкаф уже хорошо собран: ни одна базовая вещь не добавит заметно новых образов.</p>}
      <ul className="gap-list">
        {gaps.map((g) => (
          <li key={g.categoryId} className="gap">
            <span className="gap-swatch" style={{ background: `rgb(${rgbOf(g.colorName).join(',')})` }} />
            <div className="gap-body">
              <p className="gap-title">{g.title.charAt(0).toUpperCase() + g.title.slice(1)}</p>
              <p className="gap-gain">+{g.gain} {plural(g.gain, 'образ', 'образа', 'образов')} к сезону</p>
              <div className="gap-links">
                {shopLinks(g.query, settings.maxPrice).map((l) => (
                  <a key={l.shop} className="btn btn-small" href={l.url} target="_blank" rel="noreferrer">{l.shop}</a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
