import { useRef, useState } from 'react';
import { db } from '../../db/db';
import type { Item } from '../../domain/types';
import { analyzeImage } from '../../ml/client';
import { onWhite } from '../../studio/flatten';
import { QuotaError, studioShot } from '../../studio/hf';
import { STUDIO_PROMPT_RU } from '../../studio/prompt';

type State = { kind: 'idle' } | { kind: 'busy'; text: string } | { kind: 'error'; text: string; quota?: boolean } | { kind: 'done' };

/** Replace the item photo with a clean studio shot, keeping the old one to undo. */
export function StudioPhoto({ item, hfToken }: { item: Item; hfToken?: string }) {
  const [st, setSt] = useState<State>({ kind: 'idle' });
  const fileRef = useRef<HTMLInputElement>(null);

  const apply = async (generated: Blob) => {
    setSt({ kind: 'busy', text: 'Убираю фон…' });
    const a = await analyzeImage(generated);
    await db.items.update(item.id, { image: a.cutout, cutoutOk: a.cutoutOk, colors: a.colors, embedding: a.embedding, original: item.original ?? item.image });
    setSt({ kind: 'done' });
  };

  const free = async () => {
    setSt({ kind: 'busy', text: 'Генерирую, это до минуты…' });
    try {
      await apply(await studioShot(await onWhite(item.image), hfToken));
    } catch (e) {
      setSt({ kind: 'error', text: (e as Error).message, quota: e instanceof QuotaError });
    }
  };

  const viaChatGpt = async () => {
    const photo = new File([await onWhite(item.image)], 'вещь.jpg', { type: 'image/jpeg' });
    await navigator.clipboard?.writeText(STUDIO_PROMPT_RU).catch(() => {});
    if (navigator.canShare?.({ files: [photo] })) {
      await navigator.share({ files: [photo], text: STUDIO_PROMPT_RU }).catch(() => {});
    }
    setSt({ kind: 'error', text: 'Задание скопировано. Отправь фото в ChatGPT, вставь текст, а готовую картинку сохрани и загрузи сюда.' });
  };

  const undo = async () => {
    if (!item.original) return;
    await db.items.update(item.id, { image: item.original, original: undefined, cutoutOk: true });
    setSt({ kind: 'idle' });
  };

  return (
    <section className="detail-section studio">
      <h2 className="h-section">Студийное фото</h2>
      <p className="muted small no-margin">Нейросеть разложит вещь ровно на белом фоне и сохранит принт.</p>
      {st.kind === 'busy' ? (
        <p className="small" role="status">{st.text}</p>
      ) : (
        <>
          <div className="row">
            {hfToken && <button className="btn btn-primary grow" onClick={free}>Сделать бесплатно</button>}
            <button className={`btn grow ${hfToken ? '' : 'btn-primary'}`} onClick={viaChatGpt}>Через ChatGPT</button>
            <button className="btn grow" onClick={() => fileRef.current?.click()}>Загрузить готовое</button>
          </div>
          {item.original && <button className="link small" onClick={undo}>Вернуть исходное фото</button>}
        </>
      )}
      {st.kind === 'error' && <p className="small" role="status">{st.text}{st.quota ? ' Можно сделать через ChatGPT.' : ''}</p>}
      {st.kind === 'done' && <p className="small" role="status">Готово, фото заменено.</p>}
      <input ref={fileRef} type="file" accept="image/*" hidden
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) apply(f).catch((x) => setSt({ kind: 'error', text: (x as Error).message })); }} />
    </section>
  );
}
