import { useEffect, useRef, useState } from 'react';
import { db } from '../../db/db';
import { categoriesFor } from '../../domain/catalog';
import type { Gender } from '../../domain/types';
import { analyzeImage, type Analysis } from '../../ml/client';
import { BackIcon, CloseIcon } from '../components/icons';
import { ItemFields, Swatches } from '../components/ItemFields';
import { blobUrl } from '../components/ItemImage';
import { ModelProgress } from '../components/ModelProgress';
import { draftFrom, itemFrom, type Draft } from '../itemFactory';

interface Entry { key: string; itemId: string; file: File; status: 'wait' | 'work' | 'ready' | 'error'; stage?: string; analysis?: Analysis; draft?: Draft; error?: string }

const STAGE: Record<string, string> = { 'loading-models': 'Готовлю нейросети…', cutout: 'Убираю фон…', classify: 'Определяю, что это…' };

export function AddItems({ gender, onClose }: { gender: Gender; onClose: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const running = useRef(false);
  const queue = useRef<Entry[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const allowed = new Set(categoriesFor(gender).map((c) => c.id));

  const patch = (key: string, p: Partial<Entry>) => setEntries((es) => es.map((e) => (e.key === key ? { ...e, ...p } : e)));

  const pump = async () => {
    if (running.current) return;
    running.current = true;
    while (queue.current.length) {
      const e = queue.current.shift()!;
      patch(e.key, { status: 'work' });
      try {
        const a = await analyzeImage(e.file, (s) => patch(e.key, { stage: s }));
        patch(e.key, { status: 'ready', analysis: a, draft: draftFrom(a, allowed) });
      } catch (err) {
        patch(e.key, { status: 'error', error: err instanceof Error ? err.message : String(err) });
      }
    }
    running.current = false;
  };

  const add = (files: FileList | null) => {
    if (!files?.length) return;
    const fresh = [...files].map((file) => ({ key: crypto.randomUUID(), itemId: crypto.randomUUID(), file, status: 'wait' as const }));
    setEntries((es) => [...es, ...fresh]);
    queue.current.push(...fresh);
    pump();
  };

  const [saving, setSaving] = useState(false);
  const ready = entries.filter((e) => e.status === 'ready');
  const saveAll = async () => {
    if (saving) return;
    setSaving(true);
    const batch = ready;
    // ids are fixed per entry, so a repeated save overwrites instead of duplicating
    await db.items.bulkPut(batch.map((e, i) => ({ ...itemFrom(e.analysis!, e.draft!, e.itemId), createdAt: Date.now() + i })));
    const saved = new Set(batch.map((e) => e.key));
    setEntries((es) => {
      const left = es.filter((e) => !saved.has(e.key));
      if (!left.length) setTimeout(onClose);
      return left;
    });
    setSaving(false);
  };
  const close = () => {
    if (ready.length && !confirm(`Не сохранено: ${ready.length}. Закрыть без сохранения?`)) return;
    onClose();
  };
  useEffect(() => () => { queue.current = []; }, []);
  const remove = (key: string) => {
    queue.current = queue.current.filter((e) => e.key !== key);
    setEntries((es) => es.filter((e) => e.key !== key));
  };

  return (
    <div className="overlay" role="dialog" aria-label="Добавить вещи">
      <div className="overlay-head">
        <button className="icon-btn" onClick={close} aria-label="Назад"><BackIcon /></button>
        <h1 className="h-section">Новые вещи</h1>
      </div>
      <div className="screen add">
        <ModelProgress active={entries.some((e) => e.status === 'work')} />
        {entries.length === 0 && (
          <div className="empty">
            <p className="muted">Можно выбрать сразу много фото из галереи или снять камерой. Лучше по одной вещи в кадре, целиком, на ровном фоне.</p>
          </div>
        )}
        <ul className="drafts">
          {entries.map((e) => (
            <li key={e.key} className="draft">
              <div className="draft-pic">
                <img src={e.analysis ? blobUrl(e.analysis.cutout) : blobUrl(e.file)} alt=""
                  className={e.analysis?.cutoutOk ? 'item-img cut' : 'item-img photo'} />
              </div>
              <div className="draft-body">
                <button className="icon-btn draft-x" aria-label="Убрать" onClick={() => remove(e.key)}><CloseIcon /></button>
                {e.status === 'wait' && <p className="muted small">В очереди</p>}
                {e.status === 'work' && <p className="muted small">{STAGE[e.stage ?? 'loading-models']}</p>}
                {e.status === 'error' && <p className="small error">Не получилось разобрать фото: {e.error}</p>}
                {e.status === 'ready' && e.draft && (
                  <>
                    {!e.analysis!.cutoutOk && <p className="small muted">Фон убрать не вышло, оставлю фото как есть.</p>}
                    <Swatches colors={e.analysis!.colors} />
                  </>
                )}
              </div>
              {e.status === 'ready' && e.draft && (
                <div className="draft-fields">
                  <ItemFields draft={e.draft} gender={gender}
                    guesses={e.analysis!.categoryScores.filter((s) => allowed.has(s.id)).slice(0, 3).map((s) => s.id)}
                    onChange={(d) => patch(e.key, { draft: d })} />
                </div>
              )}
            </li>
          ))}
        </ul>

        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(ev) => { add(ev.target.files); ev.target.value = ''; }} />
        <div className="add-bar">
          <button className="btn grow" onClick={() => input.current?.click()}>{entries.length ? 'Ещё фото' : 'Выбрать фото'}</button>
          {ready.length > 0 && (
            <button className="btn btn-tape grow" onClick={saveAll} disabled={saving}>
              Сохранить ({ready.length})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
