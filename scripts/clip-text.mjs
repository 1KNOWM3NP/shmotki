// Precomputes CLIP text embeddings for catalog prompts so the phone
// does not need to download the text model. Run after changing the catalog:
//   node scripts/clip-text.mjs
import { AutoTokenizer, CLIPTextModelWithProjection } from '@huggingface/transformers';
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('src/domain/catalog.ts', 'utf8');
const re = /c\('([^']+)', '[^']*', '[^']+', '[^']+', '((?:[^'\\]|\\.)*)'/g;
const rows = [...src.matchAll(re)].map((m) => [m[1], m[2].replace(/\\'/g, "'")]);

const id = 'Xenova/clip-vit-base-patch32';
const tok = await AutoTokenizer.from_pretrained(id);
const model = await CLIPTextModelWithProjection.from_pretrained(id, { dtype: 'q8' });
const { text_embeds } = await model(tok(rows.map((r) => r[1]), { padding: true, truncation: true }));
const dim = text_embeds.dims[1];
const out = {};
rows.forEach(([cid], i) => {
  const v = Array.from(text_embeds.data.slice(i * dim, (i + 1) * dim));
  const n = Math.hypot(...v);
  out[cid] = v.map((x) => +(x / n).toFixed(5));
});
writeFileSync('src/ml/clip-text.json', JSON.stringify(out));
console.log('wrote', rows.length, 'embeddings of dim', dim);
