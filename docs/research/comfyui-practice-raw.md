# ComfyUI 2026: Pro Setup for Image Editing / Product Photography on GTX 1070 8GB (Pascal, 16GB RAM, Windows)

**TL;DR:** На GTX 1070 8GB — ComfyUI portable, PyTorch 2.8.0+cu126, FLUX.2 Klein 4B GGUF Q4_K_M, BiRefNet, 4x-UltraSharp. Флаги: `--enable-manager --cache-classic --disable-xformers --use-split-cross-attention --force-fp32 --reserve-vram 1 --preview-method latent2rgb`. Dynamic VRAM включён, `--lowvram` не работает. Модели — `extra_model_paths.yaml`. API — очередь + WebSocket + идемпотентность по `prompt_id`.

---

## 1. Must-have custom nodes (активны в 2026)

| Pack | Зачем | Статус |
|------|-------|--------|
| **ComfyUI-Manager** | Установка/снапшоты/авто missing nodes. Встроен с дек 2025, `--enable-manager`. | ✅ Встроен |
| **ComfyUI-GGUF** | GGUF загрузка (Flux, Wan, Qwen). Единственный путь больших моделей на 8GB. | ✅ 4.3k★, янв 2026 |
| **rgthree-comfy** | Power Lora Loader, Fast Groups Bypasser, Image Comparer, Context ноды. | ✅ 3.7k★, окт 2026 |
| **ComfyUI-KJNodes** | Set/Get, маски, батчинг, VRAM-хелперы. Требуется большинством воркфлоу. | ✅ 3.5k★, ноя 2026 |
| **ComfyUI-Impact-Pack** | FaceDetailer, SAM/SAM2 детекторы, итеративный апскейл, SEGS. | ✅ 3.4k★, дек 2026 |
| **comfyui_controlnet_aux** | Препроцессоры: OpenPose, Depth, Canny, LineArt. Без него ControlNet не работает. | ✅ 4.3k★, ноя 2026 |
| **ComfyUI-LayerStyle_Advance** | BiRefNet Ultra V2, SAM2 Ultra, Florence2, YOLO — сегментация с edge-refinement (VITMatte/PyMatting/GuidedFilter). MIT. | ✅ Апр 2026 |
| **ComfyUI-RMBG** | RMBG-3.0, BEN, INSPYRENET, MultiMatte (SAM3), AlphaAnything (t2rgba). | ✅ Дек 2026 |
| **ComfyUI-WanVideoWrapper** | Wan 2.1/2.2, TeaCache/MagCache/EasyCache, dual-expert пайплайн. | ✅ Май 2026 |

**Не ставьте:** `ComfyUI-MultiGPU` (архивирован 30.09.2026, DisTorch2 не работает с Dynamic VRAM), `ComfyUI-TeaCache` (Import Failed, последний коммит 07/2025), `ComfyUI_IPAdapter_plus` (апдейт 04/2025, заменяется Qwen-Image-Edit/FLUX Kontext).

---

## 2. Launch flags для Pascal / 8GB VRAM

**Критические факты Pascal (GTX 1070, sm_61):** нет тензор-ядер, FP16 эмулируется → **1/64 скорости FP32** (FP16 медленнее FP32). Последний PyTorch — **2.8.0+cu126** (2.9+ не запустится). Desktop дропнул Pascal → только portable/manual. xformers баги с FP16 → отключайте.

**Рабочий пресет (.bat):**
```bat
python main.py --enable-manager ^
  --cache-classic --disable-xformers --use-split-cross-attention ^
  --force-fp32 --reserve-vram 1 --preview-method latent2rgb
```
`--cache-classic` лучше для low-VRAM; `--disable-xformers --use-split-cross-attention` избегает FP16 багов; `--force-fp32` **ускоряет ~50% на Pascal** vs FP16; `--reserve-vram 1` — 1GB под OS; `--preview-method latent2rgb` — дешёвые превью. **Не используйте:** `--lowvram` (игнорируется), `--fast`, `--highvram`.

**Dynamic VRAM** включён по дефолту. Лог: `DynamicVRAM support detected and enabled` = работает. `Falling back to legacy ModelPatcher` = обновите PyTorch и `pip install -r requirements.txt`. Если фрагментация → OOM: `--disable-dynamic-vram` (legacy loader, флаг скоро уберут).

**VRAM budget (8GB, 1024² FLUX Klein Q4_K_M + GGUF T5):**
| Компонент | VRAM |
|-----------|------|
| FLUX Klein 4B Q4_K_M | ~2.6 GB |
| T5-XXL Q5_K_M (GGUF) | ~3.4 GB |
| CLIP-L + VAE + Latent + Activations | ~2.0 GB |
| **Резерв OS** | **1 GB** |
| **Пик** | **~7.2 GB** |

**Правило:** для Flux на 8GB — только **GGUF UNet + GGUF T5**. FP8/FP16 safetensors не влезают или страдают от FP16 на Pascal.

---

## 3. Workflow hygiene: Headless API, батчи, версионирование

**Архитектура:** HTTP API → Message Queue (Redis/RabbitMQ) → Worker Pool (1 ComfyUI/GPU) → Object Storage + DB. ComfyUI single-process, single-GPU.

**Ключевые endpoints:** `POST /prompt` (возвр. `prompt_id`), `GET/POST /queue`, `POST /interrupt`, `GET /history/{prompt_id}`, `GET /system_stats`, `POST /free` (сброс VRAM), `WS /ws?clientId=...` (прогресс: `execution_start`, `executing`, `progress`, `executed`, `execution_error`).

**Идемпотентность:** генерируйте свой `prompt_id` (UUID) — проверка `/history/{prompt_id}` после краша. SDK v2: `Idempotency-Key` — повтор с тем же ключом = **422** (не ретрай!). Восстановление — найти job по ключу. Ретраи: exp backoff + jitter, кап 4. `node_errors` (400) — не ретраить. OOM — ретраить с меньшим разрешением после `/free`.

**Батчинг:** In-graph (`batch_size=N`) — VRAM растёт линейно (на 8GB только `batch_size=1`). Job-level (N `/prompt`) — VRAM плоский. **Дефолт: последовательная сабмиссия + WebSocket wait**. Конкурентность: семафор `max_in_flight=2-3`, мониторьте VRAM > 80% → пауза.

**Сохранение/версионирование:** Save format (UI) не сабмитьте в `/prompt`. API format — только исполнение. Именуйте ноды (title: "Positive", "KSampler") — ищите по title. **Snapshot Manager** — JSON с хешами паков. **Пиньте версии:** `git checkout <commit>` в папке пака. Обновляйте по одному, прогоняйте тест. Логи: `IMPORT FAILED` = сломанный пак.

**`extra_model_paths.yaml` (централизованные модели):**
```yaml
central:
  base_path: D:/AI/models/
  is_default: true
  checkpoints: checkpoints/
  diffusion_models: diffusion_models/
  text_encoders: text_encoders/
  vae: vae/
  loras: loras/
  controlnet: controlnet/
  upscale_models: upscale_models/
  clip_vision: clip_vision/
  embeddings: embeddings/
  background_removal: background_removal/
```
Один центр для всех инсталлов. `is_default: true` — ищет там первым.

---

## 4. LoRA Practice: Strength, Stacking, Trigger Words, Quick Eval

**Базовые правила:** 1.0 = тренировочная сила, 0 = выкл. Стекать: цепочкой `Load LoRA` или **Power Lora Loader (rgthree)**. Порядок иногда важен (Flux — только MODEL). **Combined strength ~1.0–1.5** суммарно. Начинайте с 0.5–0.7 каждая.

**Strength_model vs Strength_clip:**
| LoRA type | model | clip |
|-----------|-------|------|
| Character | 0.8–1.0 | 0.6–0.8 |
| Style | 0.7–0.9 | 0.7–0.9 |
| Concept/Detail | 0.6–0.8 | 0.8–1.0 |

**Quick sweep:** фиксируйте prompt/seed/CFG/steps → меняйте только `strength_model`: 0.6→0.8→1.0→1.2 → возьмите сильнейшее чистое → дотюньте `strength_clip`.

**Stacking веса:**
| Стек | Схема |
|------|-------|
| 2 LoRA | 0.5–0.6 каждая |
| 3+ LoRA | Primary 0.8, secondary 0.3–0.5 |
| Char + Style | Char 0.8–1.0, Style 0.5–0.7 |

**Distillation LoRA (Lightning, Turbo, LCM, Hyper, CausVid, LightX2V) — ОТДЕЛЬНО:** меняют траекторию инференса. Не кладите в общий стек — ставьте через `Load LoRA` **upstream** до стека стилей. **ComfyUI-LoRA-Optimizer**: `auto_strength=enabled` нормализует энергию (interference-aware). `output_strength=-1` = авто-мастер. **Polyhedron LoRA Engine**: отдельная нода для engine-LoRA. Wan 2.2: engine LoRA на LOW lane, strength 0.4–0.6, CFG 1.0.

**Trigger words:** проверяйте базовую модель перед скачиванием. Триггеры в описании. A/B тест: тумблер strength=0 (rgthree Power Lora Loader позволяет).

---

## 5. Upscale / Finish для продуктовых фото

**Консервативный апскейл (fidelity first):**
| Модель | Scale | Best for |
|--------|-------|----------|
| **4x-UltraSharp** | 4x | **Продукт** (лого, текст, края) — острый, сохраняет лого/текст |
| RealESRGAN_x4plus | 4x | General, фото с шумом — чуть мягче |
| RealESRGAN_x2plus | 2x | Когда 2x достаточно — быстрее, меньше VRAM |
| NMKD Siax | 4x | Лёгкий, быстро, мало VRAM — старые GPU / большие батчи |

**Правило:** не creative upscaler (Z-Image-Turbo, SUPIR) на лого/тексте — галлюцинируют. Denoise > 0.25 = дрифт бренда.

**Воркфлоу "Product → Pure White #FFFFFF":**
1. **BiRefNet** (MIT, 0.44 GB) → RGBA + маска. `models/background_removal/birefnet.safetensors`. GPU ~2–5с.
2. **Edge cleanup:** `MaskBoundingBox+` → кроп по bbox → равномерные маржи.
3. **White canvas:** пустой белый + `ImageCompositeMasked` → чистый #FFFFFF.
4. **Center + Resize:** `ResizeAndPadImage` → 1600/1800/2000 px с маржинами 100px.
5. **Conservative Upscale:** `UpscaleModelLoader` (4x-UltraSharp / RealESRGAN_x2plus) → `ImageUpscaleWithModel`. Альфа сохраняется.
6. **Color Match (опц.):** `QG_ColorMatch` (reinhard, strength 0.5, scope=chroma-only, mask=продукт) к исходнику.
7. **Soft Shadow (опц.):** ControlNet Depth + inpaint.

**Ноды Color Match:** `QG_ColorMatch` (reinhard/wavelet/adain, `scope=chroma-only`, `mask`+`mask_use`, `detail`, `feather`); `JHPixelProColorMatcherRegion` (`target_mask` гайтит и статы, и применение); `SmartColorMatchAdvanced` (freq separation, `ignore_mask`, `luma_protection`). **Best:** `chroma-only` + strength 0.5–0.7 + референс = исходник.

**BiRefNet vs WeVisOne-VL vs RMBG:** Single product → BiRefNet (MIT, 0.44 GB, чистые эджи, ~50с CPU). "Вырезать только кружку" → WeVisOne-VL (Apache 2.0, 2.89 GB, по имени). RMBG-2.0 — CC BY-NC (коммерция = платная).

**Tiled VAE (OOM на декоде >1024²):** `VAEDecodeTiled`, `VAEEncodeTiled`. `tile_size=512`, `overlap=64`, `fast_mode=true`. Пик 2048²: стандартный ~8GB → tiled ~1GB.

---

## 6. Common Mistakes Beginners Make (2026)

| # | Ошибка | Фикс |
|---|--------|------|
| 1 | Не загрузили VAE / не тот | Проверьте model card: SDXL часто встроен. Нет — `Load VAE`. |
| 2 | Не сохранили ворк | `Ctrl+S` / `Save (API Format)`. PNG сохраняет ворк — drag&drop восстанавливает. |
| 3 | Не то разрешение под модель | SD1.5 ~512², SDXL/Flux ~1024². Match latent size. |
| 4 | OOM и не знают почему | FP8/GGUF, `batch_size=1`, tiled VAE, отключите ControlNet/Detailer, `--reserve-vram`. |
| 5 | Не тот CFG | Flux: CFG 1.0–1.5. SD1.5/SDXL: CFG 6–8. |
| 6 | Слишком много/мало шагов | Flux/Klein: 4–8 (distill) или 20–28 (base). SDXL: 20–30. Lightning/LCM: строго их steps+CFG. |
| 7 | Игнорируют Seed | Фиксируйте seed, логируйте в метаданных/БД. |
| 8 | Красные ноды / missing custom nodes | **Manager → Install Missing Custom Nodes → Restart**. |
| 9 | Модель в не той папке | Читшит папок выше. Перезапуск ComfyUI. |
| 10 | 50 кастом-нод в день 1 | Начинайте: Manager + KJNodes + rgthree + Impact + GGUF + controlnet_aux. |
| 11 | Не пингуют версии нод | Snapshot Manager перед обновлением. `git checkout <commit>` в папке пака. |
| 12 | Все LoRA на 1.0 | Primary 0.8, secondary 0.3–0.5. Engine-LoRA — отдельно upstream. |
| 13 | Creative upscale на продукте | Только консервативный (4x-UltraSharp, RealESRGAN) + denoise ≤0.25. |
| 14 | Не проверяют маску BiRefNet | Zoom в MaskPreview. Ручное тач-ап перед композом. |
| 15 | ComfyUI Desktop на Pascal | Только portable/manual + PyTorch 2.8.0+cu126. |

---

## Что поставить и настроить у нас (12 строк)

1. **ComfyUI portable** + **Python 3.11** + **PyTorch 2.8.0+cu126**.
2. **Флаги:** `--enable-manager --cache-classic --disable-xformers --use-split-cross-attention --force-fp32 --reserve-vram 1 --preview-method latent2rgb`.
3. **extra_model_paths.yaml** на отдельном диске (D:/AI/models/), `is_default: true`, все категории включая `background_removal`.
4. **Модели 8GB Pascal:** FLUX.2 Klein 4B GGUF Q4_K_M (2.6 GB) + T5-XXL GGUF Q5_K_M (3.4 GB) + FLUX VAE fp16 + CLIP-L fp16.
5. **Кастом-ноды (Manager):** ComfyUI-GGUF, rgthree-comfy, ComfyUI-KJNodes, ComfyUI-Impact-Pack, comfyui_controlnet_aux, ComfyUI-LayerStyle_Advance, ComfyUI-RMBG, ComfyUI-Custom-Scripts.
6. **BiRefNet** (MIT) в `models/background_removal/birefnet.safetensors` — авто-вырезка фона продукта.
7. **4x-UltraSharp.pth** в `models/upscale_models/` — консервативный 4x апскейл (лого/текст сохраняются).
8. **API-воркер:** очередь (Redis), 1 воркёр/GPU, сабмит по `prompt_id` (UUID), WebSocket прогресс, VRAM монитор >80% = пауза, ретраи с backoff.
9. **LoRA стек:** rgthree Power Lora Loader. Character 0.8 / Style 0.5–0.6. Engine-LoRA — отдельный `Load LoRA` upstream. `auto_strength` в LoRA Optimizer если много стилей.
10. **Color Match:** `QG_ColorMatch` (reinhard, strength 0.5, scope=chroma-only, mask=продукт) — вернуть цвет исходника после апскейла/композа.
11. **Snapshot Manager:** снапшот перед любым обновлением нод/ComfyUI. Пин версии (`git checkout <commit>`).
12. **Тестовый прогон:** 1024² FLUX Klein Q4_K_M + GGUF T5 + BiRefNet + 4x-UltraSharp → пик VRAM ≤ 7.2 GB, время < 60с, чистый #FFFFFF, лого читаем.