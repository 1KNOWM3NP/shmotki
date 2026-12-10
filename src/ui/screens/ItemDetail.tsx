import { useMemo, useState } from 'react';
import { db } from '../../db/db';
import { categoryById } from '../../domain/catalog';
import { generateOutfits } from '../../domain/engine';
import type { Gender, Item } from '../../domain/types';
import { BackIcon } from '../components/icons';
import { CategoryPicker } from '../components/CategoryPicker';
import { Swatches } from '../components/ItemFields';
import { ItemImage } from '../components/ItemImage';
import { OutfitCard } from '../components/OutfitCard';
import { StudioPhoto } from '../components/StudioPhoto';
import { anyWeatherContext } from '../context';
import { useKeyList, usePrefs } from '../hooks';
import { describeDraft, plural, withCategory, type Draft } from '../itemFactory';

export function ItemDetail({ item, items, gender, hfToken, onClose }: { item: Item; items: Item[]; gender: Gender; hfToken?: string; onClose: () => void }) {
  const [prefs] = usePrefs();
  const [disliked] = useKeyList('disliked');
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const { outfits } = useMemo(
    () => generateOutfits(items, anyWeatherContext(item, prefs, disliked), 6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, item],
  );

  const worn = item.wornAt.length;
  const last = worn ? new Date(item.wornAt[worn - 1]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : null;
  const draft: Draft = { categoryId: item.categoryId, formality: item.formality, seasons: item.seasons };
  const setCategory = (id: string) => {
    const d = withCategory(draft, id);
    const cat = categoryById(id);
    setEditing(false);
    db.items.update(item.id, { categoryId: cat.id, slot: cat.slot, warmth: cat.warmth, formality: d.formality, seasons: d.seasons });
  };
  const remove = async () => { await db.items.delete(item.id); onClose(); };

  return (
    <div className="overlay" role="dialog" aria-label={categoryById(item.categoryId).label}>
      <div className="overlay-head">
        <button className="icon-btn" onClick={onClose} aria-label="Назад"><BackIcon /></button>
      </div>
      <div className="screen detail">
        <div className="detail-pic"><ItemImage item={item} /></div>
        <h1 className="h-display">{categoryById(item.categoryId).label}</h1>
        <button className="link muted small detail-fix" onClick={() => setEditing(!editing)} aria-expanded={editing}>
          {editing ? 'Готово' : `Не ${categoryById(item.categoryId).label.toLowerCase()}?`}
        </button>
        {editing && <CategoryPicker value={item.categoryId} guesses={[]} gender={gender} onChange={setCategory} />}
        <p className="muted small no-margin">{describeDraft(draft)}</p>
        <Swatches colors={item.colors} />
        <p className="muted small">
          {worn ? `В образах: ${worn} ${plural(worn, 'раз', 'раза', 'раз')}, последний — ${last}.` : 'Отметок «Надену» пока нет.'}
        </p>

        <section className="detail-section">
          <h2 className="h-section">С чем носить</h2>
          {outfits.length ? (
            <div className="feed">
              {outfits.map((o) => <OutfitCard key={o.key} outfit={o} items={items} compact />)}
            </div>
          ) : (
            <p className="muted">Пока не с чем: в шкафу не хватает вещей, которые к ней подходят. Что докупить, подскажу на экране «Образ».</p>
          )}
        </section>

        <StudioPhoto item={item} hfToken={hfToken} />

        <section className="detail-section">
          {confirm ? (
            <div className="row">
              <button className="btn btn-danger grow" onClick={remove}>Да, удалить</button>
              <button className="btn grow" onClick={() => setConfirm(false)}>Оставить</button>
            </div>
          ) : (
            <button className="btn btn-ghost btn-block danger-text" onClick={() => setConfirm(true)}>Удалить из шкафа</button>
          )}
        </section>
      </div>
    </div>
  );
}
