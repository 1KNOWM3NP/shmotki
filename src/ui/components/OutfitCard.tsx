import { useState } from 'react';
import type { Item, Outfit } from '../../domain/types';
import type { Feedback } from '../../domain/taste';
import { OutfitCollage } from './OutfitCollage';

export function OutfitCard({ outfit, items, onFeedback, compact = false }: {
  outfit: Outfit; items: Item[]; onFeedback?: (fb: Feedback) => void; compact?: boolean;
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
        <OutfitCollage items={its} />
        <p className="care-label">{outfit.reason}</p>
      </div>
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
