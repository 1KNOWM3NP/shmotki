# Open Image Models Comparison (2026-12-10)

| Model | Params | Weight Size (GB) | Image Editing (ref img) | License (Commercial?) | ComfyUI | GGUF / Quant Repos | Rec. Steps | Min VRAM (GB) |
|-------|--------|------------------|-------------------------|-----------------------|---------|---------------------|------------|---------------|
| MiniMaxAI/MiniMax-H3-Image | 33.1B DiT + 32B TE | 68.7 (DiT BF16) + 66.7 (TE) ≈ 135 | Yes, up to 16 refs, unified T2I+edit | MiniMax-H3 Community (non-comm; comm needs auth) | Yes (templates) | Hearthscale, Abiray, unsloth, LSDJesus, AtomicChat, moonbox-dev, molbal (Q2–Q8) | 6 (distilled, no CFG) | 10–16 (Q4 GGUF + CPU offload) |
| Qwen/Qwen-Image-2.1 | 7B (32-layer DiT) | ~14 (BF16) | Yes, up to 10 refs, masking, RGBA | Qwen Research (non-commercial) | Yes | unsloth, molbal, leejet, off-grid-ai, Aero2026, realrebelai, pottokao (Q2–Q8) | 40 (CFG 6 T2I) | 5–6 (Q4_K_M GGUF) |
| black-forest-labs/flux-3-image-klein | 5.6B (DiT) + 4B TE | ~11 (BF16 distilled) | Yes, up to 10 refs, bbox layout | FLUX Kommunity (non-comm; comm <$5M revenue) | Yes | unsloth, AtomicChat, DogukanUrker, Abiray, leejet, akhaliq, moonbox-dev, molbal (Q2–Q8) | 16 (distilled, CFG 1) | 25–26 (FP8/NVFP4) |
| briaai/Fibo-2.0-dev | 8B | ~16 (BF16) | Yes, unified, masked, up to 4 refs | CC BY-NC 4.0 (non-comm; comm needs agreement) | Yes (Bria nodes) | vantagewithai, molbal, realrebelai, mflux-community (Q3–Q8, NF4) | 50 (CFG 5) | 6–8 (Q4_K_M GGUF) |
| tencent/HunyuanImage-3.0-Instruct | 80B total (13B active MoE) | ~150 (BF16), 43 (W4A8), 76 (int8) | Yes, instruction reasoning, multi-image fusion (3), T2I | Tencent Hunyuan Community (excl. EU/UK/KR) | Yes (PedroMarinhoDev nodes) | calcuis (v2.1), EricRollei (NF4 ~45 GB), PedroMarinhoDev (W4A8/int8/bf16) | 50 (full), 8 (distilled) | 48 (NF4 single GPU), 3×80 (full BF16 multi-GPU) |
| black-forest-labs/FLUX.2-klein-9B | 9B | ~18 (BF16) | Yes, multi-ref edit | FLUX Non-Commercial | Yes | unsloth, leejet, QuantStack (Q2–Q8) | 4 (CFG 1) | 13 (Q4_K_M GGUF) |
| black-forest-labs/FLUX.2-klein-4B | 4B | ~7.8 (BF16) | Yes, multi-ref edit | Apache 2.0 ✅ | Yes | unsloth, leejet, moonbox-dev, manishdashsharma (Q2–Q8) | 4 (CFG 1) | 6 (Q4_K_M GGUF) |

---

## Clothing Extraction / Flat Lay / Ghost Mannequin LoRAs

| LoRA Repo | Base Model | Task / Trigger | Notes |
|-----------|------------|----------------|-------|
| prithivMLmods/QIE-2511-Extract-Outfit | Qwen-Image-Edit-2511 | Extract clothing → flat mockup. Trigger: `Extract the clothing and create a flat mockup.` | Adapter LoRA, 236 MB |
| Sentinel7/qwen-image (CivitAI: kingroka/Outfit Extractor v1.0) | Qwen | Outfit → white BG. Trigger: `extract the outfit onto a white background` | LoRA strength 1.75–2.0 |
| prithivMLmods/Outfit-Cut-Specified | FLUX.1-Kontext-dev | Extract specified garment. Trigger: `[photo content], extract only the specified clothing item [full outfit, top wear, bottom wear, t-shirt, jacket, dress...]` | Adapter, 200 pairs, works best on top wear |
| ovi054/extract-clothes-kontext-dev-lora | FLUX.1-Kontext-dev | Extract clothes → product photo. Trigger: `extract only the clothes over a plain background, product photography style` | fal.ai trained |
| Manishsahu53/flux-kontext-fashion-extractor | FLUX.1-Kontext-dev | Extract skirts/outfit → white BG. Trigger: `Extract the skirts from the image over white background, in product photography style` | CFG 3.5 |
| Tagbliton/kontext_extract_clothes_lora | FLUX.1-Kontext-dev | Extract single garment. Trigger: `extract only the clothes over a white background, product photography style` | 42 synthetic pairs |
| mixiopro/flux-kontext-extract-clothes-lora | FLUX.1-Kontext-dev | Extract clothes | 172 MB |
| fal/virtual-tryoff-lora | FLUX.2-klein-base-9B | Virtual Try-Off → ghost mannequin. Trigger: `TRYOFF extract the [t-shirt/dress/pants/outfit] over a white background... NO HUMAN VISIBLE` | 10k steps, 300 pairs, Rank 256, ComfyUI weights avail |
| strangerzonehf/Flux-FlatLay-LoRA | FLUX.1-dev | Generate flat lay. Trigger: `flat lay` | 60 images, Rank 64 |
| fashiolabs/fashio-flatlay-to-model | FLUX.2-klein-base-9B | Flat-lay → on-model (reverse). Trigger: `fashio_onmodel:` | 40 synthetic pairs, 127 MB |
| strangerzonehf/FlatLay-Male-Model-LoRA-Demo | FLUX.1-dev | Male model flat lay. Trigger: `Flat-Lay Men Model` | 24 images |
| Amine-CV/JLSCOM_garment_LoRA_flux_schnell_v1 | FLUX.1-schnell | Garment flat lay. Trigger: `JLSCOM` | AI Toolkit trained |
| nhathoangfoto/FLUX.2-klein-ghost-mannequin | FLUX.2-klein-base-9B/4B | Ghost mannequin 3D. Trigger: `3Dghostmannequin` | 50 pairs, 6000 steps, Rank 256, 1.33 GB |
| SafnasKaldeen/FLUX.2-klein-ghost-mannequin | FLUX.2-klein | Ghost mannequin. Trigger: `3Dghostmannequin` | Mirror/fork of above |
| strangerzonehf/Flux-Ultimate-LoRA-Collection/Flat-Lay-Women.safetensors | FLUX | Women flat lay | 613 MB |