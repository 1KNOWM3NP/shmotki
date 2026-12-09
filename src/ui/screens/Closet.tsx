import { useState } from 'react';
import { categoryById } from '../../domain/catalog';
import type { Item, Slot } from '../../domain/types';
import { PlusIcon } from '../components/icons';
import { ItemImage } from '../components/ItemImage';
import { plural } from '../itemFactory';

const FILTERS: [Slot | 'all', string][] = [
  ['all', 'Всё'], ['top', 'Верх'], ['bottom', 'Низ'], ['onepiece', 'Платья'], ['shoes', 'Обувь'], ['outer', 'Верхняя одежда'], ['accessory', 'Аксессуары'],
];

export function Closet({ items, onAdd, onOpen }: { items: Item[]; onAdd: () => void; onOpen: (id: string) => void }) {
  const [f, setF] = useState<Slot | 'all'>('all');
  const shown = f === 'all' ? items : items.filter((i) => i.slot === f);
  const present = new Set(items.map((i) => i.slot));

  return (
    <main className="screen closet">
      <header className="closet-head">
        <div>
          <h1 className="h-display">Шкаф</h1>
          <p className="muted small no-margin">{items.length} {plural(items.length, 'вещь', 'вещи', 'вещей')}</p>
        </div>
        {items.length > 0 && <button className="btn btn-tape" onClick={onAdd}><PlusIcon /> Добавить</button>}
      </header>

      {items.length > 0 && (
        <div className="chips" role="group" aria-label="Фильтр">
          {FILTERS.filter(([s]) => s === 'all' || present.has(s)).map(([s, l]) => (
            <button key={s} className="chip" aria-pressed={f === s} onClick={() => setF(s)}>{l}</button>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty">
          <p className="h-section">Здесь будут твои вещи</p>
          <p className="muted">Фоткай по одной вещи на ровном фоне: на полу, на кровати, на вешалке у стены. Фон я уберу сам.</p>
          <button className="btn btn-tape" onClick={onAdd}>Сфоткать вещи</button>
        </div>
      ) : (
        <ul className="masonry">
          {shown.map((it) => (
            <li key={it.id}>
              <button className="tile" onClick={() => onOpen(it.id)}>
                <ItemImage item={it} />
                <span className="tile-label">{categoryById(it.categoryId).label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

    </main>
  );
}
