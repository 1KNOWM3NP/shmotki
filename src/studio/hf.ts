import { Client, handle_file } from '@gradio/client';
import { STUDIO_PROMPT } from './prompt';

// Free Hugging Face Space (ZeroGPU). Fast 8-step variant of Qwen-Image-Edit: keeps prints and text well.
const SPACE = 'multimodalart/Qwen-Image-Edit-Fast';

export class QuotaError extends Error {}

export async function studioShot(photo: Blob, token?: string): Promise<Blob> {
  let app: Client;
  try {
    app = await Client.connect(SPACE, token ? { token: token as `hf_${string}` } : {});
  } catch {
    throw new Error('Бесплатная модель сейчас недоступна. Попробуй позже или сделай фото в ChatGPT.');
  }
  try {
    const r = await app.predict('/infer', {
      image: handle_file(photo),
      prompt: STUDIO_PROMPT,
      seed: 0,
      randomize_seed: true,
      true_guidance_scale: 1,
      num_inference_steps: 8,
      rewrite_prompt: false,
    });
    const out = (r.data as { url?: string }[])[0];
    if (!out?.url) throw new Error('Модель ничего не вернула.');
    return await (await fetch(out.url)).blob();
  } catch (e) {
    const msg = String((e as { message?: string })?.message ?? e);
    if (/quota|GPU|exceeded|limit/i.test(msg)) throw new QuotaError('Бесплатный лимит на сегодня кончился.');
    throw new Error('Не получилось сгенерировать фото. Попробуй ещё раз или сделай в ChatGPT.');
  }
}
