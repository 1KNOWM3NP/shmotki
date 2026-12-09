import { useState } from 'react';
import { geocode } from '../../domain/weather';
import type { Gender, Settings } from '../../domain/types';

const GENDERS: [Gender, string][] = [['women', 'Женское'], ['men', 'Мужское'], ['all', 'Всё']];

export function Onboarding({ onDone }: { onDone: (s: Partial<Settings>) => Promise<void> }) {
  const [city, setCity] = useState('');
  const [found, setFound] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const [state, setState] = useState<'idle' | 'search' | 'missing'>('idle');
  const [gender, setGender] = useState<Gender>('all');

  const search = async () => {
    if (!city.trim()) return;
    setState('search');
    const g = await geocode(city.trim());
    setFound(g);
    setState(g ? 'idle' : 'missing');
  };

  return (
    <main className="screen onboarding">
      <h1 className="h-display onboarding-title">Шмотки</h1>
      <p className="onboarding-lead">Сфоткай свои вещи, а я соберу из них образы на сегодня и подскажу, чего не хватает.</p>

      <div className="field">
        <label htmlFor="city">Город, чтобы учитывать погоду</label>
        <div className="row">
          <input id="city" className="input grow" value={city} placeholder="Москва"
            onChange={(e) => { setCity(e.target.value); setFound(null); setState('idle'); }}
            onBlur={search} onKeyDown={(e) => e.key === 'Enter' && search()} />
        </div>
        <p className="small muted hint">
          {state === 'search' && 'Ищу город…'}
          {state === 'missing' && 'Такой город не нашёлся. Можно пропустить: погоду возьму по сезону.'}
          {found && `Нашёл: ${found.name}`}
        </p>
      </div>

      <div className="field">
        <label>Какие вещи показывать в подсказках</label>
        <div className="segmented">
          {GENDERS.map(([g, l]) => (
            <button key={g} aria-pressed={gender === g} onClick={() => setGender(g)}>{l}</button>
          ))}
        </div>
      </div>

      <button className="btn btn-primary btn-block onboarding-go"
        onClick={() => onDone({ city: found?.name ?? '', lat: found?.lat ?? null, lon: found?.lon ?? null, gender })}>
        Начать
      </button>
    </main>
  );
}
