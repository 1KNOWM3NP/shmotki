import { useState } from 'react';
import { type Suggestion } from '../../domain/gaps';
import { fieldColor } from '../../domain/field';
import { shopLinks } from '../../domain/shop';
import { categoryById } from '../../domain/catalog';
import type { Item, Outfit, Slot } from '../../domain/types';
import type { Feedback } from '../../domain/taste';
import { OutfitCollage } from './OutfitCollage';

export function OutfitCard({ outfit, items, onFeedback, compact = false, fill = [], maxPrice, onSkip }: {
  outfit: Outfit; items: Item[]; onFeedback?: (fb: Feedback) => void; compact?: boolean;
  fill?: Suggestion[]; maxPrice?: number | null; onSkip?: (slot: Slot) => void;
}) {
  const [state, setState] = useState<'none' | 'dislike' | 'wear'>('none');
  const its = outfit.itemIds.map((id) => items.find((x) => x.id === id)).filter((x): x is Item => !!x);
  const field = `rgb(${fieldColor(its.map((i) => i.colors)).join(',')})`;
  const act = (fb: Feedback) => {
    setState(fb === 'wear' ? 'wear' : 'dislike');
    onFeedback?.(fb);
  };
  return (
    <article className={`outfit ${compact ? 'outfit-compact' : ''}`}>
      <div className="outfit-stage" style={{ background: field }}>
        <OutfitCollage items={its} holes={outfit.holes} />
        {!compact && <p className="outfit-why">{outfit.reason}</p>}
      </div>
      {!compact && (
        <div className="outfit-body">
          <p className="outfit-names">{its.map((i) => categoryById(i.categoryId).label.toLowerCase()).join(', ')}</p>
          {onFeedback && (
            <div className="outfit-actions">
              <button className="btn" onClick={() => act('dislike')} disabled={state !== 'none'}>Не моё</button>
              <button className="btn btn-primary" onClick={() => act('wear')} disabled={state === 'wear'}>
                {state === 'wear' ? 'Запомнил' : 'Надену'}
              </button>
            </div>
          )}
          {fill.map((s) => (
            <div key={s.categoryId} className="fill">
              <p className="fill-title">Сюда подойдут: {s.title}</p>
              <div className="fill-shops">
                {shopLinks(s.query, maxPrice).map((l) => (
                  <a key={l.shop} className="btn btn-small" href={l.url} target="_blank" rel="noreferrer">{l.shop}</a>
                ))}
                {onSkip && <button className="link muted small" onClick={() => onSkip(categoryById(s.categoryId).slot)}>Не предлагать</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
