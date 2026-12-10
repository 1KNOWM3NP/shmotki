# Garment Extraction Pipeline Research (2026)

## 1. Best Current Pipelines (2026)

**Segmentation-first → Inpaint/Outpaint:**
- **SAM 2.1 + Grounding DINO**: Text-prompted segmentation ("red shirt, upper garment"). SAM 2.1 runs 6× faster than SAM, precise hair-fine edges. Use Grounding DINO for boxes, SAM 2.1 for masks. [6][7]
- **BiRefNet / BRIA RMBG-2.0**: Bilateral Reference Network, sota for dichotomous segmentation. BRIA RMBG-2.0 trained on proprietary licensed data, expects 1024×1024, outputs 8-bit alpha. Best edge quality for production. [8]
- **SegFormer-clothes (mattmdjaga/segformer_b2_clothes)**: 18-class apparel parsing (upper_clothes, dress, pants, skirt, coat, etc.). Fast (~0.3s on CUDA), cross-platform. Used by DeltaE pipeline as primary strategy with fallbacks. [4][5]
- **Fashn Human Parser (SegFormer-B4, 18 classes)**: Fashion-optimized, exact training preprocessing (cv2.INTER_AREA), batch support. [5]
- **SCHP (Self-Correction Human Parsing)**: ResNet-101, ATR 82.3% mIoU (18 classes), LIP 59.4% (20 classes). Good for upper-clothes, dress, pants masks. [1][2]

**Pure Instruction-Edit Models (best print/text preservation):**
| Model | Identity | Text/Print | License | VRAM (quantized) |
|-------|----------|------------|---------|------------------|
| **Qwen-Image-2.1 (7B)** | 5/5 | **4/4 strings perfect**, Devanagari 55/55 | Apache 2.0 | Q4_K_M GGUF ~8GB |
| **FLUX.2 Klein 9B** | 3/5 | 0/4 (gibberish) | Non-commercial | FP8/INT8 ~8GB |
| **FLUX.2 Klein 4B** | — | — | Apache 2.0 | FP8/INT8 ~6GB |
| **H3-Image (MiniMax)** | 39.5% win rate | Good text | — | FP8 ~12GB |
| **Step1X-Edit v1.2** | Reasoning helps | — | Apache 2.0 | 34GB FP8 + offload |

**Key finding**: Qwen-Image-2.1 best preserves prints/logos/text; FLUX Klein better instruction-following but redraws textures. For ghost mannequin: FLUX.2 Klein 4B (Apache 2.0) + LoRA is commercially clean choice. [1][2][3][7]

---

## 2. GitHub Repos & ComfyUI Workflows

| Repo | Stars | Last Update | VRAM | Description |
|------|-------|-------------|------|-------------|
| **rizavelioglu/tryoffdiff** | ~300 | 2025-08 | 8-12GB | TryOffDiff: SD1.4 + SigLIP conditioning, multi-garment (upper/lower/dress). DISTS 20.3 on VITON-HD. [1][2] |
| **ixarchakos/try-off-anyone** | ~150 | 2025-01 | 6-8GB | TryOffAnyone: Single-stage SD + SegFormer mask, no text encoder. DISTS 21.01, better LPIPS/KID than TryOffDiff. HF model: ixarchakos/tryOffAnyone. [4][6] |
| **RodrigoSKohl/comfyui-tryoff-anyone** | ~50 | 2025 | 6-8GB | ComfyUI nodes for TryOffAnyone. Available in ComfyUI Manager. [8] |
| **asutermo/ComfyUI-Flux-TryOff** | ~80 | 2026 | 12GB+ | Flux + CatVTON for try-off. Uses SegFormer for mask. Sample workflow included. Tested on 4080, slow; needs 4090+. [10] |
| **temu-vtoff-page (TEMU-VTOFF)** | — | 2025-05 | — | Dual DiT + multimodal attention (image/text/mask), alignment module. SOTA on VITON-HD/DressCode. [8][9] |
| **Voost** | — | 2025-08 | — | Unified DiT for bidirectional try-on/try-off, attention temperature scaling, self-corrective sampling. [10] |
| **MGT (Multi-Garment TryOffDiff)** | — | 2025-04 | — | Extends TryOffDiff to upper/lower/dress with class embeddings. Improves p2p-VTON when paired. [5][7] |

**ComfyUI Workflows:**
- `comfyui-tryoff-anyone`: Load Image → SegFormer mask → TryOffAnyone sampler → Save
- `ComfyUI-Flux-TryOff`: SegFormer mask → FluxFill/Klein → CatVTON → Ghost mannequin pass
- PixelAI Labs 2-step workflow: (1) "put exact jacket on front-facing mannequin" → (2) "remove mannequin, keep hollow ghost-mannequin shape" → swap to back-facing for back view. [2][3]

---

## 3. LoRAs on Hugging Face / Civitai

| LoRA | Base Model | Trigger Prompt | Source | Notes |
|------|------------|----------------|--------|-------|
| **prithivMLmods/QIE-2511-Extract-Outfit** | Qwen-Image-Edit-2511 | `Extract the clothing and create a flat mockup.` | HF [1] | Apache 2.0, LoRA strength 1.75-2.0, preserves fabric/stitching/patterns. OpenTryOn integration. [2] |
| **Outfit Extractor - Qwen Edit (Civitai)** | Qwen-Image-Edit | `extract the outfit onto a white background` | Civitai [3] | 11k downloads, strength 1.75-2.0, loses fine details sometimes. [4] |
| **fal/virtual-tryoff-lora** | FLUX.2-klein-base-9B | `TRYOFF extract the [t-shirt/dress/pants/outfit] over a white background... NO HUMAN VISIBLE` | HF [5] | Trained 10k steps on 300 pairs. Non-commercial base (9B). ComfyUI weights available. |
| **Tagbliton/kontext_extract_clothes_lora** | FLUX.1-Kontext-dev | `extract only the [shirt/trouser/hat/coat/dress/skirt] over a white background, product photography style` | HF [7][9] | 42 synthetic samples, V2 upgraded. Single garment recommended. |
| **ovi054/extract-clothes-kontext-dev-lora** | FLUX.1-Kontext-dev | `extract only the [shirt/pant/dress] over a plain background, product photography style` | HF [10] | Trained via fal.ai flux-kontext-trainer. |
| **kontext-getclothes (Civitai)** | FLUX.1-Kontext | `the clothes are laid out flat on a solid-colored background` | Civitai [6] | 720×1024 output. |
| **BizyAir kontext Clothing Extraction V2** | FLUX.1-Kontext | `extract only the clothes over a white background, product photography style` | BizyAir [8] | More data/steps, untested. |
| **nhathoangfoto/FLUX.2-klein-ghost-mannequin** | FLUX.2-klein | `3Dghostmannequin, plain white background, studio lighting...` | HF | Ghost mannequin specific trigger. |

**Best commercial stack**: Qwen-Image-Edit-2511 + QIE-2511-Extract-Outfit LoRA (both Apache 2.0). [1][2]

---

## 4. Prompting Best Practices

**Universal Formula (Kontext/Qwen/FLUX):**
```
[Change X to Y]. Keep [face, hair, pose, background, lighting, color, texture, print, logo, buttons, stitching] exactly the same.
```

**Ghost Mannequin Specific:**
- Front: `put the exact [garment] from picture 1 in the center of the image and on a front-facing mannequin on a white background.`
- Pass 2: `remove the mannequin, keeping the garment's shape as a hollow ghost-mannequin product photo.`
- Back: Change `front-facing` → `back-facing` in pass 1, use real back photo as reference. [2][3][4]

**Critical Rules:**
- **One change per pass** — bundle causes drift. Chain edits sequentially. [5][9]
- **Name subject specifically** — "the woman with silver bob" not "her". [5][9]
- **Preservation clause mandatory** — "Keep face, pose, background, lighting, color, print, logo, text exactly the same" measurably cuts drift. [1][5][9]
- **Text edits**: `Replace "OLD" with "NEW" matching original font, colour, placement.` [5][9]
- **No negative prompts** — Qwen ignores them; FLUX Klein has field but positive phrasing works better. [1][10]
- **Reference images**: Crop to object, refer as "image 1", "image 2". Qwen/FLUX.2 Klein support multi-ref. [1][5]

**Settings:**
| Model | Steps | CFG/Guide | Resolution | Notes |
|-------|-------|-----------|------------|-------|
| Qwen-Image-Edit-2511 | 40 (base) / 8 (Lightning LoRA) | true_cfg_scale 4.0 / CFG 1 (Lightning) | ~1MP, scales input | Lightning LoRA weight 1.0 |
| FLUX.1 Kontext | 28 | Guidance 2.5 | 768-1024 | Raise guidance if ignored |
| FLUX.2 Klein 4B/9B | 4 (distilled) | CFG 1 | 1024×1024 or 2MP | 4 steps sufficient |

**Failure Modes & Fixes:**
| Failure | Fix |
|---------|-----|
| Print/logo redrawn | Add "preserve exact print/logo/text" to preservation clause; use Qwen-Image-2.1 |
| Color shift | Add "preserve exact color #HEX"; provide color reference image |
| Extra patterns/artifacts | Lower guidance/CFG; add "no extra patterns, no hallucinated details" |
| Identity drift (face/body) | Cap chain at 2-3 edits; composite untouched regions back; use IP-Adapter face embedding |
| Invented back view | **Never mirror front** — photograph real back or use separate pass with back photo [4][6] |
| Buttons/seams wrong count | Split task: extract garment first (LoRA), then place on mannequin |

**Seed Tricks**: Fix seed while testing prompts; change one word per run. [5]

---

## 5. Speed Tricks for GTX 1070 8GB (Pascal, No Tensor Cores)

**ComfyUI Launch Flags (priority order):**
```bash
# Dynamic VRAM is default (v0.16+). --lowvram does NOTHING unless dynamic VRAM disabled.
python main.py --disable-dynamic-vram --lowvram --use-split-cross-attention --cache-classic --fp16-vae
```
- `--disable-dynamic-vram --lowvram`: Enables old estimate-based loader, offloads text encoder to CPU. [10][11]
- `--use-split-cross-attention`: Memory-efficient attention, works on Pascal. [10][11]
- `--cache-classic`: Aggressive caching, reduces re-computation. [11]
- `--fp16-vae`: Saves ~1-1.5GB VRAM on decode. [10]
- `--disable-smart-memory`: Aggressive offload to RAM. [10]
- `--vram-headroom 1`: Keep 1GB free for OS. [10]

**Model Quantization (Critical):**
| Format | VRAM (Flux/SDXL) | Quality | Pascal Support |
|--------|------------------|---------|----------------|
| **GGUF Q4_K_M** | ~50% of FP16 | Slight texture loss | ✅ Best for 8GB |
| **GGUF Q5_K_M** | ~60% | Practically identical | ✅ |
| **GGUF Q8_0** | ~95% | Identical | ⚠️ Tight on 8GB |
| **FP8 (E4M3FN)** | 50% | Near-identical | ❌ Needs tensor cores |
| **INT8** | ~50% | Cleaner than FP8 on Pascal | ✅ Recommended |

**GGUF Setup:**
1. Install `ComfyUI-GGUF` custom node (city96). [10]
2. Download GGUF checkpoints (Flux Q4_K_M ~7GB, SDXL Q4_K_M ~2.5GB). [10]
3. Use `GGUFModelLoader` instead of `CheckpointLoader`. [10]

**VAE Tiling (Mandatory for ≥1024²):**
- Install `TileVAE` node (ComfyUI Manager). [10]
- Tile size: 512 (8GB), 384 (6GB), 256 (4GB). [10]
- Place between VAE Loader and VAE Decode. Saves 40-60% decode VRAM. [10]

**Attention Backends:**
- `--use-split-cross-attention` (works on Pascal, stable). [10][11]
- SageAttention/FlashAttention need Triton → broken on Windows Pascal. [8]
- xFormers default but uses VAE ops anyway. [8]

**Resolution Strategy:**
- Generate at 768×768 or 768×1024 → upscale with 4× UltraSharp/4× NMKD-Siax. [10]
- 2MP (e.g., 1024×2048) only if logo/text needs it; else 1MP faster. [2]

**Text Encoder Offload:**
- `--lowvram` (with `--disable-dynamic-vram`) moves CLIP/T5 to CPU. [10][11]
- Or use `ModelLoader` with `device="cpu"` for text encoder in workflow.

**TeaCache / Step Distill:**
- FLUX.2 Klein 4B/9B are already step-distilled (4 steps). [2][6]
- MiniMax H3 Turbo LoRA (4-6 steps). [1]
- No separate TeaCache node needed for distilled models.

**Free Cloud Alternatives (if local fails):**
- **Modal**: $30/mo free credit, T4-H100, card required. [4]
- **RunPod**: RTX 4090 $0.34-0.69/hr, per-second billing, templates. [4][8]
- **Lightning AI**: 30 credits once (phone verify), T4+. [4]
- **Comfy Cloud Free**: 5 free runs on RTX 6000 Pro (96GB). [3]
- ❌ Google Colab Free: **Forbidden** for Web UI (ComfyUI) per ToS. [3][4]

---

## 6. Automated Quality Checks

**Embedding Similarity (Fidelity to Source):**
- **DINOv2 (ViT-B/14 or ViT-G/14)**: Best for texture/fine-grained appearance. Cosine similarity 0-1. [3][5][6]
  - Crop garment region (SAM2 + Grounding DINO "garment") → DINOv2 embed → cosine vs source crop.
  - Threshold: >0.85 good, >0.92 excellent. [5]
- **CLIP (ViT-B/16 or bigG/14)**: Semantic/content + layout. [3][5][6]
  - Use FashionCLIP for fashion-domain adaptation. [9]
  - Threshold: >0.30 (CLIP), >0.25 (SigLIP 2) per [9] but higher for fidelity.
- **SigLIP 2**: Better uncertainty calibration than CLIP/DINO. [7]

**Structural Metrics:**
- **MS-SSIM**: Structural fidelity, detects distortions. [6]
- **DISTS**: Perceptual similarity (structure + texture), aligns with human judgment. TryOffDiff uses as primary metric. [1][2]
- **LPIPS**: Perceptual, lower better. [1][2]

**Text/Print Verification (OCR Pipeline):**
1. Detect text regions: YOLO (classes 0,5,7,8,11) or PPOCRv3. [3][10]
2. OCR: EasyOCR / PPOCRv3 / Tesseract. [3][10]
3. Compare: Exact match → Levenshtein distance → Term frequency cosine. [10]
4. Metrics: Precision/Recall/F1 per character; Edit similarity; Term similarity. [10]
5. Gate: Fail if critical text (brand, size, care) wrong/missing. [2]

**Color Accuracy:**
- **CIEDE2000 (ΔE)**: Lab space color difference. ΔE < 2 imperceptible, < 5 acceptable. [1]
- Extract garment mask → mean Lab → ΔE vs source.

**Geometry/Count Checks:**
- Open-vocabulary part counting (buttons, pockets, zippers) via VLM or detection. [1]
- DINOv2 + SAM2 for button detection. [1]

**Automated Retry Pipeline:**
```
Generate → SAM2 crop garment → DINOv2 sim > 0.9? → CLIP sim > 0.3? → OCR exact match? → ΔE < 5?
    ↓ No                                                        ↓ Yes
Retry (new seed / lower guidance / add preservation)  →  Pass to Human QC
```
- Run 3-5 seeds, pick best by composite score. [2][6]
- VLM-as-judge (Gemini 2.5 Flash / GPT-4o) for holistic garment consistency correlates r=0.43-0.61 with human. [9]

---

## Рекомендуемый пайплайн (10 строк)

1. **SegFormer-clothes** (mattmdjaga/segformer_b2_clothes) → маска одежды (upper_clothes/dress/pants).
2. **SAM 2.1 + Grounding DINO** ("garment") → уточнение границ маски до волос/пуговиц.
3. **Qwen-Image-Edit-2511 + QIE-2511-Extract-Outfit LoRA** (Apache 2.0) → `Extract the clothing and create a flat mockup.` → flat-lay на белом.
4. **FLUX.2 Klein 4B (FP8/GGUF Q4_K_M) + fal/virtual-tryoff-lora** → 2-pass ghost mannequin: (а) `put exact garment on front-facing mannequin` → (б) `remove mannequin, keep hollow ghost-mannequin shape`.
5. Повторить шаг 4 с `back-facing` + реальная фото спинки → точный back view.
6. **TileVAE** (tile=512) + `--disable-dynamic-vram --lowvram --use-split-cross-attention --cache-classic --fp16-vae` → влезает в GTX 1070 8GB.
7. **QC авто**: SAM2 кроп → DINOv2 cos > 0.9 + CLIP > 0.35 + OCR exact match (PPOCRv3) + ΔE < 3.
8. При фейле — ретрай: новый сид, guidance 2.0→2.5, добавить "preserve exact print/logo/buttons/stitching".
9. Лучший из 4 сидов → апскейл 2× (4× UltraSharp) → сохранение PNG.
10. Фоллбек в облако: Modal ($30/мес) или RunPod RTX 4090 ($0.34/ч) если локально OOM/медленно.