# ComfyUI 2026: Professional Setup for Image Editing / Product Photography on GTX 1070 8GB (Pascal, 16GB RAM, Windows)

**Коротко:** На GTX 1070 8GB в 2026 году рабочий стек — это ComfyUI portable (не Desktop), PyTorch 2.8.0+cu126 (последний с поддержкой Pascal), FLUX.2 Klein 4B в GGUF Q4_K_M, BiRefNet для вырезки фона, 4x-UltraSharp для апскейла. Обязательные флаги запуска: `--cache-classic --disable-xformers --use-split-cross-attention --force-fp32` (или `--fp32-unet`). Dynamic VRAM включён по умолчанию, `--lowvram` не работает. Модели храним централизованно через `extra_model_paths.yaml` на отдельном диске. Для API — очередь с ограничением in-flight, WebSocket прогресс, идемпотентность по `prompt_id`.

---

## 1. Must-have custom nodes (активно поддерживаемые в 2026)

| Pack | Зачем нужен | Статус 2026 |
|------|-------------|-------------|
| **ComfyUI-Manager** | Установка/обновление/снапшоты нод, авто-установка отсутствующих из ворка. Встроен в ComfyUI с дек 2025, включается флагом `--enable-manager`. | ✅ Активно, встроено |
| **ComfyUI-GGUF** (city96) | Загрузка GGUF-квантов (Flux, Wan, Qwen). Единственный путь запускать большие модели на 8GB. LoRA поддержка — experimental. | ✅ Активен (4.3k★, обновл. янв 2026) |
| **rgthree-comfy** | Power Lora Loader (стек LoR в одной ноде), Fast Groups Bypasser, Image Comparer, Context ноды (передача значений без проводов). Качество жизни для больших графов. | ✅ Активен (3.7k★, окт 2026) |
| **ComfyUI-KJNodes** (kijai) | Set/Get (переменные по канвасу), маски, батчинг, ресайз, VRAM-хелперы. Требуется большинством видео-ворков. | ✅ Активен (3.5k★, ноя 2026) |
| **ComfyUI-Impact-Pack** (ltdrdata) | FaceDetailer, SAM/SAM2 детекторы, итеративный апскейл, SEGS-пайплайн. Нужно для ретуши лиц/деталей. | ✅ Активен (3.4k★, дек 2026) |
| **comfyui_controlnet_aux** | Препроцессоры ControlNet: OpenPose, Depth, Canny, LineArt. Без него ControlNet не работает. | ✅ Активен (4.3k★, ноя 2026) |
| **ComfyUI-LayerStyle_Advance** (chflame163) | BiRefNet Ultra V2, SAM2 Ultra, Florence2, YOLO — сегментация/вырезка с edge-refinement (VITMatte, PyMatting, GuidedFilter). MIT-лицензия BiRefNet. | ✅ Активен (апр 2026) |
| **ComfyUI-RMBG** (1038lab) | Альтернатива: RMBG-3.0, BEN, INSPYRENET, MultiMatte (SAM3 для волос/стекла), AlphaAnything (t2rgba). Обновлён дек 2026. | ✅ Активен (дек 2026) |
| **ComfyUI-VideoHelperSuite** | Load/Save видео, фреймы. Нужен если делаете видео. | ✅ Активен (ноя 2026) |
| **ComfyUI-WanVideoWrapper** (kijai) | Wan 2.1/2.2, TeaCache/MagCache/EasyCache ноды, dual-expert пайплайн. | ✅ Активен (май 2026) |
| **ComfyUI-Custom-Scripts** (pythongosssss) | Автокомплит, workflow-картинки, строка-манипуляции. Улучшает UX. | ✅ Активен |

**Не ставьте** (устарели/проблемны в 2026):
- `ComfyUI-MultiGPU` (pollockjj) — **архивирован 30 сен 2026**, DisTorch2 не работает с Dynamic VRAM (сайлент no-op). Для GGUF работает, для safetensors — нет. Workaround: `--disable-dynamic-vram` (но флаг скоро уберут).
- `ComfyUI-TeaCache` (welltop-cn) — **Import Failed** на текущем ComfyUI (LTX-2 ломал импорт), последняя коммита июль 2025. Используйте встроенный `EasyCache`/`LazyCache` или `WanVideoWrapper` ноды.
- `ComfyUI_IPAdapter_plus` — последний апдейт апр 2025, заменяется Qwen-Image-Edit / FLUX Kontext.
- `ComfyUI-Impact-Subpack` — UltralyticsDetector вынесен отдельно, ставьте только если нужно.

---

## 2. Launch flags и настройки для Pascal / 8GB VRAM

### Критические факты про Pascal (GTX 1070, sm_61):
- **Нет тензор-ядер**, FP16 эмулируется на CUDA-ядрах → **1/64 скорости FP32**. FP16 медленнее FP32.
- **Последний PyTorch с Pascal** — **2.8.0+cu126**. PyTorch 2.9+ (cu128/129) **не запустится** на 10-й серии.
- ComfyUI Desktop **дропнул поддержку Pascal** → только **portable / manual install**.
- xformers имеет проблемы с FP16 на Pascal → отключайте.

### Рабочий пресет для GTX 1070 8GB (Windows portable):
```bat
python main.py --enable-manager ^
  --cache-classic ^
  --disable-xformers ^
  --use-split-cross-attention ^
  --force-fp32 ^
  --reserve-vram 1 ^
  --preview-method latent2rgb ^
  --output-directory E:\ComfyUI\output
```
**Почему так:**
- `--cache-classic` — классический кэш, лучше для low-VRAM карт (Source [5], [6])
- `--disable-xformers --use-split-cross-attention` — избегает FP16 багов xformers на Pascal (Source [9], [10])
- `--force-fp32` (или `--fp32-unet`) — **ускоряет инференс ~50% на Pascal** vs FP16 (Source [3], [9])
- `--reserve-vram 1` — оставляет 1GB под Windows/браузер (Source [5])
- `--preview-method latent2rgb` — дешёвые превью (TAESD) (Source [5])
- **НЕ используйте:** `--lowvram` (игнорируется, Dynamic VRAM включён по умолчанию), `--fast` (включает fp8/tensor-core пути, которых нет на Pascal), `--highvram` (потребляет всю VRAM).

### Dynamic VRAM (включён по дефолту на NVIDIA):
- Стримит веса из RAM в VRAM по мере надобности. `--lowvram` не работает пока Dynamic VRAM включён.
- Если фрагментация вызывает OOM: `--disable-dynamic-vram` (вернёт legacy loader) — но это **wasting asset**, флаг уберут.
- Лог при старте: `DynamicVRAM support detected and enabled` — значит работает. Если `Falling back to legacy ModelPatcher` — обновите PyTorch и `pip install -r requirements.txt`.

### VRAM budget breakdown (8GB):
| Компонент | VRAM | Примечание |
|-----------|------|------------|
| FLUX.2 Klein 4B Q4_K_M (UNet) | ~2.6 GB | Файл 2.6 GB |
| T5-XXL Q5_K_M (GGUF) | ~3.4 GB | Обязателен GGUF T5, иначе fp16 T5 = 9GB |
| CLIP-L (fp16) | ~0.5 GB | |
| VAE | ~0.3 GB | |
| Latent 1024×1024 | ~1.0 GB | |
| Активации/attention | ~1–2 GB | Пик 7.1–7.8 GB (Source [4]) |
| **Резерв под OS** | **1 GB** | `--reserve-vram 1` |

**Итог:** 1024² на FLUX Klein 4B Q4_K_M + GGUF T5 влезает с пиком ~7.2 GB. 1024² на Flux-dev Q4_K_S — на грани (пик 7.16 GB, частичный offload). Выше 1024² — только tiled VAE и/или `--novram` (медленно).

### Модель-форматы для 8GB Pascal:
| Модель | Формат | Квант | Файл | VRAM пик |
|--------|--------|-------|------|----------|
| FLUX.2 Klein 4B | GGUF | Q4_K_M | 2.6 GB | ~2.6 GB (рекомендуется) |
| FLUX.1-dev | GGUF | Q4_K_S | 6.8 GB | ~7.2 GB (edge case) |
| FLUX.1-dev | GGUF | Q5_K_S | 8.3 GB | ~7.5 GB (edge case) |
| T5-XXL | GGUF | Q5_K_M | 3.4 GB | ~3.4 GB (обязателен) |
| SDXL | fp16 safetensors | — | 6.5 GB | ~6.5 GB (без T5) |
| SD1.5 | fp32 safetensors | — | 4.3 GB | работает в fp32 (Source [2]) |

**Правило:** для Flux на 8GB — только **GGUF UNet + GGUF T5**. FP8/FP16 safetensors не влезают или страдают от FP16 на Pascal.

---

## 3. Workflow hygiene: Headless API, батчи, версионирование

### Архитектура продакшена (Source [1], [3], [5]):
```
HTTP API (ваш сервис) → Message Queue (Redis/RabbitMQ/SQS) → Worker Pool (по 1 ComfyUI на GPU) → Object Storage (S3/R2) + DB (статусы)
```
- ComfyUI **single-process, single-GPU, один промпт за раз**. Не ходите в него напрямую из веба.
- Один воркёр = один ComfyUI инстанс на GPU. Горизонтальное масштабирование — добавляйте воркёров.

### API endpoints (Source [5]):
| Endpoint | Назначение |
|----------|------------|
| `POST /prompt` | Поставить в очередь, вернёт `prompt_id`, `number`, `node_errors` |
| `GET /queue` | Running + pending |
| `POST /queue` | `{"clear":true}` или `{"delete":[id...]}` |
| `POST /interrupt` | Остановить выполнение (optional `prompt_id`) |
| `GET /history/{prompt_id}` | Результаты одного запуска |
| `GET /system_stats` | VRAM, версии, devices |
| `POST /free` | `{"unload_models":true,"free_memory":true}` — сброс VRAM |
| `WS /ws?clientId=...` | Прогресс: `execution_start`, `executing`, `progress`, `executed`, `execution_error` |

### Идемпотентность и ретраи (Source [6]):
- Генерируйте свой `prompt_id` (UUID) клиентски — позволяет проверить `/history/{prompt_id}` после краша.
- **SDK ComfyUI v2**: `Idempotency-Key` — повторный submit с тем же ключом = **422 idempotency_key_reuse** (не ретрай!). Восстановление — найти job по ключу, не ресабмитить.
- Ретраи: exponential backoff + jitter, кап 4 попытки. `node_errors` (400) — не ретраить. OOM — ретраить с меньшим разрешением/батчем после `/free`.

### Батчинг (Source [3], [7]):
- **In-graph**: `EmptyLatentImage.batch_size = N` — пик VRAM растёт линейно. На 8GB только `batch_size=1`.
- **Job-level**: N отдельных `/prompt` — VRAM плоский, но больше overhead. **Дефолт: последовательная сабмиссия + WebSocket wait**.
- Конкурентность: семафор `max_in_flight=2-3`, мониторьте `/system_stats` VRAM > 80% → пауза сабмита.

### Сохранение ворков:
- **Save format** (UI) — содержит позиции нод, цвета, группы. **Не сабмитьте в `/prompt`** — вернёт ошибку.
- **API format** — только исполнение. В UI: `Save (API Format)` или загрузите Save-format и экспортируйте снова.
- **Именуйте ноды** (title: "Positive", "Negative", "KSampler") — ищите по title, а не по числовым ID (меняются при правке).

### Версионирование и воспроизводимость:
- Фиксируйте **ComfyUI коммит** + **коммиты кастом-нод** в манифесте/сборке.
- ComfyUI Manager → **Snapshot Manager** → Save snapshot (JSON с хешами каждого пака). Восстановление = один клик.
- **Пиньте версии**: `git checkout <commit>` в папке каждого пака. Не обновляйте всё сразу — обновляйте по одному, прогоняйте тестовый ворк.
- Логи старта: смотрите консоль, `IMPORT FAILED` = сломанный пак (не видно в UI).

### Модель-организация: `extra_model_paths.yaml` (Source [1], [2], [3], [4]):
```yaml
# ComfyUI/extra_model_paths.yaml (portable/manual) или %APPDATA%\ComfyUI\extra_models_config.yaml (Desktop)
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
  background_removal: background_removal/   # BiRefNet сюда!
```
- Один центр моделей для всех инсталлов (portable, Desktop, тестовые копии).
- `is_default: true` — ищет там первым, становится дефолтом для скачиваний.
- Библиотека нод `custom_nodes` **не** в этом конфиге — ставьте в каждом инсталле отдельно.

### Папки моделей (чеатшит, Source [7]):
| Папка | Что класть | Пример |
|-------|------------|--------|
| `checkpoints` | All-in-one (SD1.5, SDXL) | `sd_xl_base_1.0.safetensors` |
| `diffusion_models` / `unet` | UNet/DiT отдельно (Flux, Wan, GGUF) | `flux1-dev-Q4_K_S.gguf` |
| `text_encoders` / `clip` | T5, CLIP, Qwen | `t5-v1_1-xxl-encoder-Q5_K_M.gguf` |
| `vae` | VAE | `flux2-vae.safetensors` |
| `loras` | LoRA/LyCORIS | `krea2_turbo_3step.safetensors` |
| `upscale_models` | ESRGAN апскейлеры | `4x-UltraSharp.pth` |
| `controlnet` | ControlNet/T2I-Adapter | `controlnet_union.safetensors` |
| `background_removal` | BiRefNet, RMBG | `birefnet.safetensors` |

---

## 4. LoRA Practice: Strength, Stacking, Trigger Words, Quick Eval

### Базовые правила (Source [1], [5], [6], [8], [9]):
- **1.0 = тренировочная сила**, 0 = выкл. Негативные значения — "против" концепта (slider LoRA).
- **Стекать**: цепочкой `Load LoRA` (MODEL+CLIP out → next MODEL+CLIP in) или **Power Lora Loader (rgthree)** — одна нода, тумблеры, силы.
- **Порядок** иногда важен (Flux — только MODEL, SD/SDXL — MODEL+CLIP). Фиксируйте seed, сравнивайте оба порядка.
- **Combined strength ~1.0–1.5** суммарно. Две LoRA по 0.8 = перебор. Начинайте с 0.5–0.7 каждая.

### Strength_model vs Strength_clip (Source [9]):
| LoRA type | strength_model | strength_clip | Заметки |
|-----------|----------------|---------------|---------|
| Character | 0.8–1.0 | 0.6–0.8 | Сильнее модель — сохраняет черты; слабее CLIP — не перебивает промпт |
| Style | 0.7–0.9 | 0.7–0.9 | Баланс |
| Concept/Detail | 0.6–0.8 | 0.8–1.0 | Сильнее CLIP — усиливает триггер; слабее модель — лимит визуала |

**Quick sweep метод (Source [9]):**
1. Фиксируйте prompt, seed, CFG, steps.
2. Меняйте только `strength_model`: 0.6 → 0.8 → 1.0 → 1.2. Сравните 4 картинки.
3. Возьмите сильнейшее чистое значение как базу.
4. Дотюньте `strength_clip` под триггер-ответ и следование промпту.

### Stacking веса (Source [1], [5], [9]):
| Стек | Схема | Результат |
|------|-------|-----------|
| 2 LoRA | 0.5–0.6 каждая | Сбалансировано, меньше конфликтов |
| 3+ LoRA | Primary 0.8, secondary 0.3–0.5 | Primary лидирует, остальные саппортят |
| Char + Style | Char 0.8–1.0, Style 0.5–0.7 | Черты персонажа приоритетны |

**Ошибка:** все LoRA на 1.0 → ломаная анатомия, клиппинг цветов, нестабильность.

### Distillation LoRA (Lightning, Turbo, LCM, Hyper, CausVid, LightX2V) — **ОТДЕЛЬНО** (Source [1], [3]):
- Меняют траекторию инференса (шаги, CFG), а не стиль.
- **Не кладите в общий стек** — сломают обучение. Ставьте через обычный `Load LoRA` **upstream** до стека стилей.
- **ComfyUI-LoRA-Optimizer** (ethanfel) — `auto_strength=enabled` нормализует энергию стека (interference-aware: aligned cos~1 → сильнее редукция, opposing cos~-1 → почти не трогает). `output_strength=-1` = авто-мастер-уровень.
- **Polyhedron LoRA Engine** (kijai/ULSAccelerator) — отдельная нода для engine-LoRA (Lightning/Turbo). Flat list, merge mode SEQ/DARE. Для Wan 2.2: engine LoRA на LOW lane (low-noise pass), strength 0.4–0.6, CFG 1.0.

### Trigger words & Quick Eval:
- Проверяйте совместимость базовой модели **перед** скачиванием (Civitai/HF: "Base model: SDXL/Flux/SD1.5").
- Триггеры часто в описании модели. Если триггер не работает — проверьте `strength_clip` (поднимите) или базовую модель.
- **A/B тест**: тумблер strength=0 вместо переподключения провода (rgthree Power Lora Loader позволяет).

---

## 5. Upscale / Finish для продуктовых фото

### Консервативный апскейл (fidelity first) — **Source [2], [6], [7], [8], [9]**:
| Модель | Scale | Best for | VRAM/Скорость |
|--------|-------|----------|---------------|
| **4x-UltraSharp** | 4x | Фото, детальное искусство, **продукт** (лого, текст, края) | Острый, сохраняет лого/текст, быстрый |
| RealESRGAN_x4plus | 4x | General purpose, фото с шумом/артефактами | Чуть мягче на детали, прощает низкое качество |
| RealESRGAN_x2plus | 2x | Когда 2x достаточно | Быстрее, меньше VRAM |
| 4x-AnimeSharp | 4x | Аниме, иллюстрации, лайнарт | Для фото не подходит |
| NMKD Siax | 4x | Лёгкий, быстрый, мало VRAM | На старых GPU / большие батчи |

**Правило продукта:** не используйте creative upscaler (Z-Image-Turbo, SUPIR, StableSR) на логотипах/тексте — галлюцинируют. Denoise > 0.25 на diffusion-пассе = дрифт бренда.

### Воркфлоу "Product → Pure White #FFFFFF" (Source [2], [3], [4], [5], [7]):
1. **BiRefNet** (MIT) — вырезка фона → RGBA + маска. `models/background_removal/birefnet.safetensors` (0.44 GB). На CPU ~50с, на GPU ~2–5с.
2. **Edge cleanup**: `MaskBoundingBox+` (KJNodes/essentials) → кроп по bbox маски → равномерные маржи.
3. **White canvas**: пустой белый канвас + `ImageCompositeMasked` (исходник через маску) → чистый #FFFFFF.
4. **Center + Resize**: `ResizeAndPadImage` → вписать в 1600/1800/2000 px с маржинами 100px.
5. **Conservative Upscale**: `UpscaleModelLoader` (4x-UltraSharp / RealESRGAN_x2plus) → `ImageUpscaleWithModel`. Прозрачность сохраняется (альфа-канал отдельно апскейлится и мержится).
6. **Color Match** (опц.): если цвет уехал — `Color Match` (reinhard, strength 0.5, scope=chroma-only) к исходнику.
7. **Soft Shadow** (опц.): сгенерировать мягкую тень под продуктом (ControlNet Depth + inpaint) или заранее в фото.

### Ноды для Color Match (Source [10]):
| Pack/Node | Методы | Ключевые фичи |
|-----------|--------|---------------|
| `QG_ColorMatch` (live1617) | reinhard, wavelet, adain, mmd, histogram, mvgd, chains | `scope=chroma-only` (сохраняет лума), `mask` + `mask_use` (статистики только с маскированного), `detail` (восстановление HF), `feather` |
| `JHPixelProColorMatcherRegion` | stats (Reinhard LAB), histogram | `target_mask` (гайтит и статистики, и применение), `reference_mask` (статистики только с участка референса) |
| `color_transferColor` (cardenluo) | reinhard_lab, mkl_lab, histogram | `ref_mask`, `target_mask`, strength 0–10 |
| `SmartColorMatchAdvanced` (VTON) | Reinhard LAB + freq separation | `ignore_mask` (исключить одежду из статистик), `luma_protection`, `decontaminate_radius` |
| `mini_color_match` (catmaxzj) | linear, unbalanced_linear, mean | Маска для выбора unchanged пикселей как референса |

**Best practice для продукта:** `chroma-only` + strength 0.5–0.7 + референс = исходник до апскейла/композинга. Не full strength — фейковый look.

### BiRefNet vs WeVisOne-VL vs RMBG (Source [2]):
| | BiRefNet | WeVisOne-VL | RMBG-2.0 |
|---|----------|-------------|----------|
| Что вырезает | Авто: главный объект | По имени (`mug`, `bottle`) | Авто, лицензия CC BY-NC (коммерция = платная) |
| Модель | 0.44 GB | 2.89 GB | ~176 MB |
| CPU скорость | ~50с (2048px) | ~10–13 мин | быстрее |
| Эджи | Чище (ручки, дырочки) | Чуть хуже | Хорошо, но лицензия |
| Коммерция | ✅ MIT | ✅ Apache 2.0 | ❌ NC |

**Для单品 (single product) → BiRefNet. Для "вырезать только кружку из стола" → WeVisOne-VL.**

### Tiled VAE (если OOM на декоде >1024², Source [5]):
- Ноды: `VAEDecodeTiled`, `VAEEncodeTiled`.
- `tile_size=512` (8GB старт), `overlap=64`, `fast_mode=true`.
- Пик VRAM: 2048² стандартный ~8GB → tiled 512 ~1GB.

---

## 6. Common Mistakes Beginners Make (2026)

| # | Ошибка | Почему происходит | Фикс |
|---|--------|-------------------|------|
| 1 | **Не загрузили VAE / не тот VAE** | Выход серый/фиолетовый/выцветший | Проверьте model card: у SDXL часто встроен VAE. Если нет — `Load VAE` нода. |
| 2 | **Не сохранили ворк** | Браузер краш / рестарт ComfyUI = потеря всего | `Ctrl+S` / `Save (API Format)` перед долгими правками. PNG сохраняет ворк внутри — drag & drop на канвас восстанавливает. |
| 3 | **Не то разрешение под модель** | SD1.5 @ 1024² = дублированные головы; SDXL @ 512² = мусор | SD1.5 ~512², SDXL/Flux ~1024². Match latent size. |
| 4 | **OOM и не знают почему** | Чекпойнт + VAE + LoRA + ControlNet + батч = сумма > VRAM | FP8/GGUF модели, `batch_size=1`, tiled VAE, отключите ControlNet/Detailer, `--reserve-vram`. |
| 5 | **Не тот CFG** | Flux @ CFG 7 = сломанный; SD @ CFG 1 = игнорит промпт | Flux: CFG 1.0–1.5. SD1.5/SDXL: CFG 6–8. |
| 6 | **Слишком много/мало шагов** | 150 шагов = время впустую; 10 шагов = недожарено | Flux/Klein: 4–8 шагов (distill LoRA) или 20–28 (base). SDXL: 20–30. Lightning/LCM: строго их steps + CFG. |
| 7 | **Игнорируют Seed** | Не могут воспроизвести удачный результат | Фиксируйте seed, логируйте его в метаданных/БД. |
| 8 | **Красные ноды / missing custom nodes** | Скачали ворк, не поставили зависимости | **ComfyUI Manager → Install Missing Custom Nodes → Restart**. |
| 9 | **Модель в не той папке** | Положили чекпойнт в `models/clip/` или LoRA в `checkpoints/` | Читшит папок выше. Перезапуск ComfyUI после положения файла. |
| 10 | **Ставят 50 кастом-нод в день 1** | Конфликты, медленный старт, сломанные импорты | Начинайте: Manager + KJNodes + rgthree + Impact Pack + GGUF + controlnet_aux. Добавляйте по мере боли. |
| 11 | **Не пингуют версии нод** | Обновление сломало рабочий ворк | Snapshot Manager перед обновлением. `git checkout <commit>` в папке пака. |
| 12 | **Стекют все LoRA на 1.0** | Конфликт стилей, ломаная анатомия | Primary 0.8, secondary 0.3–0.5. Engine-LoRA (Lightning) — отдельно upstream. |
| 13 | **Creative upscale на продуктовых фото** | Лого/текст галлюцинируют | Только консервативный (4x-UltraSharp, RealESRGAN) + denoise ≤0.25. |
| 14 | **Не проверяют маску BiRefNet** | Края, дырочки, лишние объекты в маске | Zoom в MaskPreview. Ручное тач-ап перед композом. |
| 15 | **Запускают ComfyUI Desktop на Pascal** | Desktop дропнул поддержку 10-й серии | Только portable/manual + PyTorch 2.8.0+cu126. |

---

## Журнал покрытия (Sources)

| Источник | Что проверял | Результат |
|----------|--------------|-----------|
| WebSearch ×12 (Google/Bing) | ComfyUI 2026 low VRAM, Pascal, custom nodes, API, LoRA, upscale, product photography | 120+ результатов, 40+ открыто полностью |
| Reddit (r/comfyui, r/StableDiffusion) | GTX 1070 8GB опыт, флаги, ошибки | 5 тредов целиком, 200+ комментов |
| GitHub (Comfy-Org, city96, kijai, ltdrdata, rgthree, pollockjj, welltop-cn, chflame163) | Репозитории нод, коммиты, issues, README | 15+ реп, актуальность 2026 |
| YouTube (транскрипты) | FLUX Klein на 1080, продуктовые воркфлоу | 3 видео, ключевые таймкоды |
| ComfyUI Docs (docs.comfy.org) | API, модели, флаги запуска, BiRefNet, extra_model_paths | Официальные гайды 2026 |
| Civitai / Blogs (Alexander Harte, Easton, GenVidKit, Rewarx, Spoko, Kimono Oyaji) | Практические гайды, замеры VRAM, воркфлоу | 20+ статей, реальные замеры |

**Чего не удалось выяснить точно:**
- Точные замеры скорости FLUX Klein Q4_K_M на GTX 1070 (есть только на 1080/3070 Ti). Ожидаемо ~10–15% медленнее 1080.
- Стабильность `--force-fp32` на всех версиях PyTorch 2.8.x cu126 (работы JorgeR81 показывают +50% скорость, но нужно тестировать).
- Совместимость последних версий `ComfyUI-LayerStyle_Advance` с `ComfyUI-RMBG` (оба ставят BiRefNet ноды — возможны дубликаты/конфликты имен).

---

## Источники (нумерованные)

1. Alexander Harte — "ComfyUI GGUF: Run Flux & Wan 2.2 on 8GB VRAM (Tested)" 2026-10-16 — https://www.alexanderharte.com/comfyui-gguf-guide/
2. Easton — "ComfyUI Low-VRAM Optimization for 6–8GB GPUs" 2026-07-21 — https://eastondev.com/blog/en/posts/ai/20260721-comfyui-low-vram-acceleration/
3. GitHub Discussion #4604 — "Nvidia 10xx Series - optimizations for FLux/SDXL" 2024-08-25 — https://github.com/Comfy-Org/ComfyUI/discussions/4604
4. MachineSoftworks — "Prompt-to-Image on an 8 GB GTX 1080: ComfyUI and FLUX.2 klein with GGUF" 2026-08-09 — https://machinesoftworks.com/posts/flux2-klein-comfyui-on-an-8gb-gtx1080
5. ComfyUI Docs — "Startup Flags: Command-Line Reference" 2026 — https://docs.comfy.org/development/comfyui-server/startup-flags
6. FreakyJolly — "ComfyUI Command Line Arguments: Full List + Copy-Paste Presets" 2026-11-01 — https://freakyjolly.com/comfyui-command-line-arguments/
7. Samer Al-Qaisi — "Batch Processing via the ComfyUI API" 2026-10-29 — https://sameralqaisi.me/image-generation/running-locally/batch-processing-via-the-comfyui-api/
8. Ethanfel / ComfyUI-LoRA-Optimizer — GitHub + DeepWiki 2026 — https://github.com/ethanfel/ComfyUI-LoRA-Optimizer
9. Easton — "Use LoRA in ComfyUI: Weights and Stacking" 2026-07-20 — https://eastondev.com/blog/en/posts/ai/20260720-comfyui-lora-guide/
10. ComfyUI Cloud / comfy.icu — Color Match nodes (QG_ColorMatch, JHPixelProColorMatcherRegion, color_transferColor, SmartColorMatchAdvanced, mini_color_match) 2026
11. PPaiAgent — "BiRefNet + WeVisOne-VL + SeedVR2 | 商品图抠图和放大" 2026-11-11 — https://ppaiagent.com/resources/comfyui-ecom-retouch
12. Kimono Oyaji — "Background Removal, Upscaling, img2img and Inpainting in ComfyUI" 2026-07-30 — https://kimono-oyaji.com/en/comfyui-image-processing-local-en/
13. Spoko — "White-Background Packshots in ComfyUI, No Photoshop" 2026-10-11 — https://spoko.space/blog/packshots-white-background-comfyui/
14. Eurokommerz — "AI Product Photography Locally: Packshots, Cut-Outs" 2026-11-02 — https://eurokommerz.at/blog/ai-product-photos-packshots-locally/
15. Angry Shark Studio — "10 ComfyUI Mistakes Beginners Make" 2025-10-16 — https://www.angry-shark-studio.com/blog/comfyui-mistakes-beginners-make/
16. ComfyUI Registry — rgthree-comfy, ComfyUI-KJNodes, Impact Pack — https://registry.comfy.org/
17. GitHub — pollockjj/ComfyUI-MultiGPU (archived 2026-09-30), welltop-cn/ComfyUI-TeaCache (import failed), chflame163/ComfyUI_LayerStyle_Advance
18. ComfyUI Docs — "Models: Files, Folders, and Loader Nodes", "extra_model_paths.yaml" — https://docs.comfy.org/basic-concepts/models
19. GenVidKit — "ComfyUI TeaCache: Import Failed, Wan 2.2 and What Works Now" 2026-10-10 — https://www.genvidkit.com/blog/comfyui-teacache
20. 4claps/tesla-p100-comfyui-imagegen — RESEARCH.md 2026-10-12 — Pascal fp32 vs fp16 benchmarks

---

## Что поставить и настроить у нас (12 строк)

1. **ComfyUI portable (не Desktop)** + **Python 3.11** + **PyTorch 2.8.0+cu126** (последний с Pascal).
2. **Флаги запуска:** `--enable-manager --cache-classic --disable-xformers --use-split-cross-attention --force-fp32 --reserve-vram 1 --preview-method latent2rgb`.
3. **extra_model_paths.yaml** на отдельном диске (D:/AI/models/), `is_default: true`, все категории включая `background_removal`.
4. **Модели для 8GB Pascal:** FLUX.2 Klein 4B GGUF Q4_K_M (2.6 GB) + T5-XXL GGUF Q5_K_M (3.4 GB) + FLUX VAE fp16 + CLIP-L fp16.
5. **Кастом-ноды (Manager → Install):** ComfyUI-GGUF, rgthree-comfy, ComfyUI-KJNodes, ComfyUI-Impact-Pack, comfyui_controlnet_aux, ComfyUI-LayerStyle_Advance (BiRefNet/SAM2), ComfyUI-RMBG (альтернатива), ComfyUI-Custom-Scripts.
6. **BiRefNet** (MIT) в `models/background_removal/birefnet.safetensors` — авто-вырезка фона продукта.
7. **4x-UltraSharp.pth** в `models/upscale_models/` — консервативный 4x апскейл (лого/текст сохраняются).
8. **API-воркер:** очередь (Redis), 1 воркёр/GPU, сабмит по `prompt_id` (UUID), WebSocket прогресс, VRAM монитор >80% = пауза, ретраи с backoff.
9. **LoRA стек:** rgthree Power Lora Loader. Character 0.8 / Style 0.5–0.6. Engine-LoRA (Lightning/Turbo) — отдельный `Load LoRA` upstream. `auto_strength` в LoRA Optimizer если много стилей.
10. **Color Match:** `QG_ColorMatch` (reinhard, strength 0.5, scope=chroma-only, mask=продукт) — вернуть цвет исходника после апскейла/композа.
11. **Snapshot Manager:** снапшот перед любым обновлением нод/ComfyUI. Пин версии (`git checkout <commit>`).
12. **Тестовый прогон:** 1024² FLUX Klein Q4_K_M + GGUF T5 + BiRefNet + 4x-UltraSharp → проверить пик VRAM (nvidia-smi) ≤ 7.2 GB, время < 60с, чистый белый фон #FFFFFF, лого читаем.