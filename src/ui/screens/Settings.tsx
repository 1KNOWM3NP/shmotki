import { useRef, useState } from 'react';
import { exportAll, importAll, peekBackup } from '../../db/backup';
import type { Gender, Settings as S } from '../../domain/types';
import { geocode } from '../../domain/weather';
import { BackIcon } from '../components/icons';

const GENDERS: [Gender, string][] = [['women', 'Женское'], ['men', 'Мужское'], ['all', 'Всё']];

const SLOT_LABEL: Record<string, string> = { top: 'Верх', bottom: 'Низ', shoes: 'Обувь', outer: 'Куртки', onepiece: 'Платья', accessory: 'Аксессуары' };

export function SettingsScreen({ settings, save, onClose }: { settings: S; save: (s: Partial<S>) => Promise<void>; onClose: () => void }) {
  const [city, setCity] = useState(settings.city);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const saveCity = async () => {
    if (city.trim() === settings.city) return;
    const g = await geocode(city.trim());
    if (g) { await save({ city: g.name, lat: g.lat, lon: g.lon }); setCity(g.name); setMsg(''); }
    else setMsg('Такой город не нашёлся.');
  };

  const doExport = async () => {
    const blob = await exportAll();
    const name = `shmotki-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([blob], name, { type: 'application/json' });
    let shared = false;
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); shared = true; } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    if (!shared) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
    await save({ lastExportAt: Date.now() });
    setMsg('Копия шкафа сохранена.');
  };

  const doImport = async (f: File) => {
    try {
      const count = await peekBackup(f);
      if (!confirm(`Заменить текущий шкаф копией из файла (${count} шт.)? Сейчас в шкафу всё будет заменено.`)) return;
      const n = await importAll(f);
      setMsg(`Шкаф восстановлен: ${n} вещ${n % 10 === 1 && n % 100 !== 11 ? 'ь' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'и' : 'ей'}.`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Файл не подошёл.');
    }
  };

  return (
    <div className="overlay" role="dialog" aria-label="Настройки">
      <div className="overlay-head">
        <button className="icon-btn" onClick={onClose} aria-label="Назад"><BackIcon /></button>
        <h1 className="h-section">Настройки</h1>
      </div>
      <div className="screen stack">
        <div className="field">
          <label htmlFor="s-city">Город</label>
          <input id="s-city" className="input" value={city} onChange={(e) => setCity(e.target.value)} onBlur={saveCity} />
        </div>
        <div className="field">
          <label>Какие вещи показывать в подсказках</label>
          <div className="segmented">
            {GENDERS.map(([g, l]) => (
              <button key={g} aria-pressed={settings.gender === g} onClick={() => save({ gender: g })}>{l}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Копия шкафа</label>
          <p className="small muted no-margin">
            Всё хранится только на этом телефоне. Если очистить Safari, шкаф пропадёт, поэтому иногда сохраняй копию в Файлы.
            {settings.lastExportAt ? ` Последняя копия: ${new Date(settings.lastExportAt).toLocaleDateString('ru-RU')}.` : ''}
          </p>
          <div className="row">
            <button className="btn btn-primary grow" onClick={doExport}>Сохранить копию</button>
            <button className="btn grow" onClick={() => fileRef.current?.click()}>Восстановить</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) doImport(f); }} />
        </div>
        {!!settings.skipped?.length && (
          <div className="field">
            <label>Не предлагаю докупить</label>
            <div className="chips">
              {settings.skipped.map((s) => (
                <button key={s} className="chip" aria-pressed onClick={() => save({ skipped: settings.skipped!.filter((x) => x !== s) })}>
                  {SLOT_LABEL[s]} ×
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="field">
          <label htmlFor="s-hf">Ключ Hugging Face</label>
          <p className="small muted no-margin">
            Нужен для бесплатных студийных фото прямо в приложении, около трёх в день. Ключ бесплатный: зарегистрируйся
            на huggingface.co, открой Settings → Access Tokens и создай ключ с правом Read.
          </p>
          <input id="s-hf" className="input" placeholder="hf_…" autoComplete="off" defaultValue={settings.hfToken ?? ''}
            onBlur={(e) => save({ hfToken: e.target.value.trim() || undefined })} />
        </div>
        {msg && <p className="small" role="status">{msg}</p>}
      </div>
    </div>
  );
}
