import { useEffect, useRef, useState } from 'react';
import { db } from '../../db/db';
import { categoriesFor, categoryById } from '../../domain/catalog';
import type { Gender } from '../../domain/types';
import { analyzeImage, type Analysis } from '../../ml/client';
import { CategoryPicker } from '../components/CategoryPicker';
import { BackIcon, CloseIcon } from '../components/icons';
import { blobUrl } from '../components/ItemImage';
import { ModelProgress } from '../components/ModelProgress';
import { describeDraft, draftFrom, itemFrom, plural, withCategory, type Draft } from '../itemFactory';

interface Entry { key: string; itemId: string; file: File; status: 'wait' | 'work' | 'saved' | 'error'; stage?: string; analysis?: Analysis; draft?: Draft; error?: string; fixing?: boolean }

const STAGE: Record<string, string> = { 'loading-models': 'Готовлю нейросети…', cutout: 'Убираю фон…', classify: 'Определяю, что это…' };

export function AddItems({ gender, onClose, onCheck }: { gender: Gender; onClose: () => void; onCheck: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const running = useRef(false);
  const queue = useRef<Entry[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const allowed = new Set(categoriesFor(gender).map((c) => c.id));

  const patch = (key: string, p: Partial<Entry>) => setEntries((es) => es.map((e) => (e.key === key ? { ...e, ...p } : e)));

  // every photo is saved the moment it is understood: no form, no save button
  const pump = async () => {
    if (running.current) return;
    running.current = true;
    while (queue.current.length) {
      const e = queue.current.shift()!;
      patch(e.key, { status: 'work' });
      try {
        const a = await analyzeImage(e.file, (s) => patch(e.key, { stage: s }));
        const draft = draftFrom(a, allowed);
        await db.items.put({ ...itemFrom(a, draft, e.itemId), createdAt: Date.now() });
        patch(e.key, { status: 'saved', analysis: a, draft });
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

  const recategorize = (e: Entry, id: string) => {
    const d = withCategory(e.draft!, id);
    const cat = categoryById(id);
    db.items.update(e.itemId, { categoryId: cat.id, slot: cat.slot, warmth: cat.warmth, formality: d.formality, seasons: d.seasons });
    patch(e.key, { draft: d, fixing: false });
  };

  const remove = (e: Entry) => {
    queue.current = queue.current.filter((x) => x.key !== e.key);
    if (e.status === 'saved') db.items.delete(e.itemId);
    setEntries((es) => es.filter((x) => x.key !== e.key));
  };

  useEffect(() => () => { queue.current = []; }, []);
  const busy = entries.some((e) => e.status === 'wait' || e.status === 'work');
  const saved = entries.filter((e) => e.status === 'saved').length;

  return (
    <div className="overlay" role="dialog" aria-label="Добавить вещи">
      <div className="overlay-head">
        <button className="icon-btn" onClick={onClose} aria-label="Назад"><BackIcon /></button>
        <h1 className="h-section">{saved ? `В шкафу +${saved} ${plural(saved, 'вещь', 'вещи', 'вещей')}` : 'Новые вещи'}</h1>
      </div>
      <div className="screen add">
        <ModelProgress active={entries.some((e) => e.status === 'work')} />
        {entries.length === 0 && (
          <div className="empty">
            <p className="muted">Лучше всего: вещь разложена на полу, снято сверху. Можно выбрать сразу много фото.</p>
            <button className="link muted small" onClick={onCheck}>Присматриваешь вещь в магазине? Проверить перед покупкой</button>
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
                <button className="icon-btn draft-x" aria-label="Убрать" onClick={() => remove(e)}><CloseIcon /></button>
                {e.status === 'wait' && <p className="muted small">В очереди</p>}
                {e.status === 'work' && <p className="muted small">{STAGE[e.stage ?? 'loading-models']}</p>}
                {e.status === 'error' && <p className="small error">Не получилось разобрать фото. Попробуй другое: вещь целиком, при дневном свете.</p>}
                {e.status === 'saved' && e.draft && (
                  <>
                    <button className="draft-cat" onClick={() => patch(e.key, { fixing: !e.fixing })} aria-expanded={!!e.fixing}>
                      {categoryById(e.draft.categoryId).label}
                    </button>
                    <p className="muted small no-margin">{describeDraft(e.draft)}</p>
                    {!e.analysis!.cutoutOk && <p className="small muted no-margin">Фон убрать не вышло, оставил фото как есть.</p>}
                  </>
                )}
              </div>
              {e.fixing && e.draft && (
                <div className="draft-fields">
                  <CategoryPicker value={e.draft.categoryId} gender={gender}
                    guesses={e.analysis!.categoryScores.filter((s) => allowed.has(s.id)).slice(0, 3).map((s) => s.id)}
                    onChange={(id) => recategorize(e, id)} />
                </div>
              )}
            </li>
          ))}
        </ul>

        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(ev) => { add(ev.target.files); ev.target.value = ''; }} />
        <div className="add-bar">
          <button className={`btn grow ${entries.length ? '' : 'btn-tape'}`} onClick={() => input.current?.click()}>
            {entries.length ? 'Ещё фото' : 'Выбрать фото'}
          </button>
          {entries.length > 0 && (
            <button className="btn btn-tape grow" onClick={onClose} disabled={busy}>{busy ? 'Разбираю…' : 'Готово'}</button>
          )}
        </div>
      </div>
    </div>
  );
}
