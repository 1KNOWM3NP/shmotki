import type { Gender, Season, Swatch } from '../../domain/types';
import { FORMALITY_LABELS, SEASON_LABELS, withCategory, type Draft } from '../itemFactory';
import { CategoryPicker } from './CategoryPicker';

export function Swatches({ colors }: { colors: Swatch[] }) {
  if (!colors.length) return null;
  return (
    <ul className="swatches">
      {colors.map((c, i) => (
        <li key={i}><span className="swatch" style={{ background: `rgb(${c.rgb.join(',')})` }} />{c.name}</li>
      ))}
    </ul>
  );
}

export function ItemFields({ draft, guesses, gender, onChange }: {
  draft: Draft; guesses: string[]; gender: Gender; onChange: (d: Draft) => void;
}) {
  const toggle = (s: Season) => {
    const has = draft.seasons.includes(s);
    const next = has ? draft.seasons.filter((x) => x !== s) : [...draft.seasons, s];
    if (next.length) onChange({ ...draft, seasons: next });
  };
  return (
    <div className="fields">
      <CategoryPicker value={draft.categoryId} guesses={guesses} gender={gender}
        onChange={(id) => onChange(withCategory(draft, id))} />
      <div className="field">
        <label>Насколько нарядно: {FORMALITY_LABELS[draft.formality - 1].toLowerCase()}</label>
        <input type="range" min={1} max={5} step={1} value={draft.formality} className="range"
          aria-label="Формальность" onChange={(e) => onChange({ ...draft, formality: +e.target.value })} />
      </div>
      <div className="chips wrap" role="group" aria-label="Сезон">
        {SEASON_LABELS.map(([s, l]) => (
          <button key={s} className="chip" aria-pressed={draft.seasons.includes(s)} onClick={() => toggle(s)}>{l}</button>
        ))}
      </div>
    </div>
  );
}
