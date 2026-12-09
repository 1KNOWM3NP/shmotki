import { useState } from 'react';
import { BASE_COLORS, type Suggestion } from '../../domain/gaps';
import { shopLinks } from '../../domain/shop';
import { categoryById } from '../../domain/catalog';
import type { Item, Outfit, Slot } from '../../domain/types';
import type { Feedback } from '../../domain/taste';
import { OutfitCollage } from './OutfitCollage';

export function OutfitCard({ outfit, items, onFeedback, compact = false, fill = [], maxPrice, onSkip }: {
  outfit: Outfit; items: Item[]; onFeedback?: (fb: Feedback) => void; compact?: boolean;
  fill?: Suggestion[]; maxPrice?: number | null; onSkip?: (slot: Slot) => void;
}) {
  const [state, setState] = useState<'none' | 'like' | 'wear'>('none');
  const its = outfit.itemIds.map((id) => items.find((x) => x.id === id)).filter((x): x is Item => !!x);
  const act = (fb: Feedback) => {
    if (fb !== 'dislike') setState(fb === 'like' ? 'like' : 'wear');
    onFeedback?.(fb);
  };
  return (
    <article className={`outfit ${compact ? 'outfit-compact' : ''}`}>
      <div className="outfit-stage">
        <OutfitCollage items={its} holes={outfit.holes} />
        <p className="care-label">{outfit.reason}</p>
      </div>
      {fill.map((s) => (
        <div key={s.categoryId} className="fill">
          <p className="fill-title">
            <span className="gap-swatch" style={{ background: `rgb(${(BASE_COLORS.find((c) => c[0] === s.colorName)?.[1] ?? [0, 0, 0]).join(',')})` }} />
            Докупить: {s.title}
          </p>
          <div className="fill-shops">
            {shopLinks(s.query, maxPrice).map((l) => (
              <a key={l.shop} className="btn btn-small" href={l.url} target="_blank" rel="noreferrer">{l.shop}</a>
            ))}
            {onSkip && <button className="link muted small" onClick={() => onSkip(categoryById(s.categoryId).slot)}>Не предлагать</button>}
          </div>
        </div>
      ))}
      {onFeedback && (
        <div className="outfit-actions">
          <button className="btn btn-ghost" onClick={() => act('dislike')}>Не то</button>
          <button className="btn" aria-pressed={state === 'like'} onClick={() => act('like')} disabled={state !== 'none'}>
            {state === 'like' ? 'Запомнил' : 'Нравится'}
          </button>
          <button className="btn btn-tape" onClick={() => act('wear')} disabled={state === 'wear'}>
            {state === 'wear' ? 'Отмечено' : 'Надену'}
          </button>
        </div>
      )}
    </article>
  );
}
