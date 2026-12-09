import { categoriesFor, categoryById } from '../../domain/catalog';
import type { Gender } from '../../domain/types';

/** Top guesses as chips, everything else in a select. */
export function CategoryPicker({ value, guesses, gender, onChange }: {
  value: string; guesses: string[]; gender: Gender; onChange: (id: string) => void;
}) {
  const all = categoriesFor(gender);
  const top = [...new Set([value, ...guesses])].slice(0, 3);
  return (
    <div className="picker">
      <div className="chips wrap">
        {top.map((id) => (
          <button key={id} className="chip" aria-pressed={value === id} onClick={() => onChange(id)}>{categoryById(id).label}</button>
        ))}
      </div>
      <select className="input" aria-label="Другая категория" value={top.includes(value) ? '' : value}
        onChange={(e) => e.target.value && onChange(e.target.value)}>
        <option value="">Другое…</option>
        {all.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
    </div>
  );
}
