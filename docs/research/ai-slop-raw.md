# AI Slop: Recognizable Tells and Practitioner Counter-Practices

## 1. Text / Copy (Russian & English)

### Tells (15)

1. **Negative parallelism ("not X but Y" / "не X, а Y")** — defines by denying a claim nobody made; appears every other paragraph in AI text. [Source](https://ianq.ai/personal_notes/signs_of_ai_writing/)
2. **Forced triads / rule of three** — "fast, reliable, scalable"; three parallel examples; three bullets per section regardless of content. [Source](https://cdn.jsdelivr.net/npm/@ayagmar/no-slop@0.1.1/skills/no-slop/references/patterns.md)
3. **Em-dash overuse** — multiple per paragraph as universal connector; spaced hyphens (` -- `) used as dashes. [Source](https://github.com/mathews-tom/armory/blob/main/skills/humanize/references/detection-patterns.md)
4. **Inflated significance** — "stands as a testament", "pivotal role", "marks a milestone", "evolving landscape", "indelible mark", stock "Challenges and Legacy" sections. [Source](https://ianq.ai/personal_notes/signs_of_ai_writing/)
5. **Metronome rhythm** — every sentence 18–24 words, same subject-verb-object structure, paragraph after paragraph. [Source](https://www.pounce.so/signs-of-ai-writing)
6. **Hedging stacks** — "could potentially possibly", "might arguably", "в ряде случаев", "стоит отметить, что" uniformly across all claims, even trivial ones. [Source](https://github.com/mathews-tom/armory/blob/main/skills/humanize/references/detection-patterns.md)
7. **Stock reaction framing** — "What surprised me most", "I was fascinated to discover", "The most interesting part", section headers shaped "The \<Noun\>". [Source](https://cdn.jsdelivr.net/npm/@ayagmar/no-slop@0.1.1/skills/no-slop/references/patterns.md)
8. **Elegant-variation synonym cycling** — "the bridge" → "the structure" → "the span" → "the crossing"; abstract stand-ins ("the offering", "the solution", "the initiative"). [Source](https://ianq.ai/personal_notes/signs_of_ai_writing/)
9. **False ranges** — "from intimate gatherings to global movements" where no real spectrum exists. [Source](https://ianq.ai/personal_notes/signs_of_ai_writing/)
10. **Russian: канцелярит вместо глаголов** — "осуществляется приём заявок" вместо "мы принимаем заявки"; "является" через абзац. [Source](https://reymer.ai/news/kak-pobedit-ai-slop)
11. **Russian: кальки с английского** — "в конце дня" (at the end of the day), "в терминах" (in terms of), "погружаться" (delve), "многогранный" (multifaceted). [Source](https://pavelrostovtsev.ru/markery-neiroteksta)
12. **Russian: отглагольные существительные** — "для повышения эффективности взаимодействия" вместо "чтобы работать быстрее". [Source](https://reymer.ai/news/kak-pobedit-ai-slop)
13. **Russian: слова-паразиты машины** — "ключевой", "уникальный", "инновационный", "комплексный", "эффективный", "в эпоху цифровизации". [Source](https://reymer.ai/news/kak-pobedit-ai-slop)
14. **Russian: симметрия абзацев** — три предложения, три предложения, три предложения; живой текст дышит неровно. [Source](https://reymer.ai/news/kak-pobedit-ai-slop)
15. **Russian: дежурные связки-склейки** — "важное понимать", "стоит отметить", "таким образом", "кроме того", "в конечном итоге", "в современном мире" открывают каждый второй абзац. [Source](https://vc.ru/ai/3240687-kak-raspoznat-ii-tekst-markery-i-primery)

### Practices (10)

1. **Replace "not X but Y" with direct claim** — "The migration moves session state to Redis" instead of "It's not just a version bump, it's a fundamental rethinking". [Source](https://ianq.ai/personal_notes/signs_of_ai_writing/)
2. **Vary list lengths** — use 2, 4, or 5 items when content demands; merge weakest triad item into strongest. [Source](https://cdn.jsdelivr.net/npm/@ayagmar/no-slop@0.1.1/skills/no-slop/references/patterns.md)
3. **Cap em-dashes** — ≤1 per 300–500 words in body copy; zero in short copy; replace with period, comma, colon, or parentheses. [Source](https://hrih.si/articles/signs-of-ai-writing/)
4. **End on last concrete fact** — drop "future looks bright" send-offs; keep only verifiable specifics or real stated plans. [Source](https://ianq.ai/personal_notes/signs_of_ai_writing/)
5. **Break metronome rhythm** — give key fact a short sentence (4–8 words), let explanation run long (30+), merge two thin sentences. Measure sentence-length CV (std/mean) per paragraph. [Source](https://hrih.si/articles/signs-of-ai-writing/)
6. **Keep one qualifier evidence supports** — "The index should speed up lookups; range scans unaffected" instead of "could potentially improve in some cases". [Source](https://github.com/mathews-tom/armory/blob/main/skills/humanize/references/detection-patterns.md)
7. **Cut stock reaction frames** — lead with the concrete fact: "Slate blocks two hours for focus each morning" instead of "It's not just a calendar. It's a whole new way to own your time." [Source](https://hrih.si/articles/signs-of-ai-writing/)
8. **Russian: замените "является" на тире или глагол** — "Подход помогает команде работать быстрее" вместо "Данный подход является эффективным инструментом". [Source](https://insidepc.tech/ai/ai-reviews/ai-text/humanizer-skill-priznaki-ii-teksta)
9. **Russian: убрайте кальки и канцелярит** — "стоит" вместо "имеет смысл", "регулярно" вместо "на регулярной основе", "мы принимаем" вместо "осуществляется приём". [Source](https://reymer.ai/news/kak-pobedit-ai-slop)
10. **Portability test** — mentally move any sentence to a different company/product/country; if it fits without edits, cut or rewrite. [Source](https://reymer.ai/news/kak-pobedit-ai-slop)

---

## 2. UI & Web Design

### Tells (15)

1. **Purple-to-blue / indigo-to-violet gradient** on hero, buttons, decorative blobs — the single most recognized AI color tell. [Source](https://ahd.adastra.computer/taxonomy)
2. **Inter (or Roboto, Geist, system-ui) as the only typeface** — no display/body pairing, no optical tracking, no modular scale. [Source](https://ahd.adastra.computer/taxonomy)
3. **Three identical feature cards** — icon in rounded square, short heading, two lines of body text; always three, always equal. [Source](https://ahd.adastra.computer/taxonomy)
4. **Centered hero stack** — pill badge, 48–72px headline, subhead, two CTAs (filled + ghost), max-w-3xl, everything centered. [Source](https://ahd.adastra.computer/taxonomy)
5. **Glassmorphism everywhere** — `backdrop-blur-xl` on every card, frosted panels on gradient blobs, glow borders. [Source](https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md)
6. **Uniform border-radius** — `rounded-2xl` / `0.5rem` on buttons, cards, inputs, avatars, modals, images; no radius hierarchy. [Source](https://vibecodekit.dev/ai-slop-design)
7. **Generic diffuse shadow** — same soft `shadow-lg` / `rgba(0,0,0,.1)` on every card; no elevation system. [Source](https://ahd.adastra.computer/taxonomy)
8. **Emoji as icons** — 🚀 ⚡ ✨ 🎯 in headings, feature lists, navigation; renders differently across platforms. [Source](https://ahd.adastra.computer/taxonomy)
9. **ALL-CAPS eyebrow labels** — tiny uppercase tracked label ("FEATURES", "PRICING") above every section heading. [Source](https://www.mowgli.ai/blog/why-ai-built-apps-look-the-same)
10. **Bento grid of equal cells** — rounded-2xl cards with gradient borders, every cell wants to be hero. [Source](https://ahd.adastra.computer/taxonomy)
11. **Hero metric strip** — big number (48–72px), small label, supporting stats row, gradient accent; often decorative/fake. [Source](https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md)
12. **Lucide icon in tinted gradient tile** — Zap for speed, Shield for security, Sparkles for AI; always most obvious icon. [Source](https://ahd.adastra.computer/taxonomy)
13. **Colored left-border strips on cards** — 3–4px decorative border with no semantic meaning. [Source](https://www.developersdigest.tech/blog/ai-design-slop-and-how-to-spot-it)
14. **Fake stats/testimonials** — "10k+ users", "4.9 stars", "John D., CEO at Acme" with DiceBear avatars. [Source](https://badhtml.com/ai-slop-website-design/)
15. **Fade-in on every section** — identical scroll-reveal entrance animation across entire page. [Source](https://ahd.adastra.computer/taxonomy)

### Practices (10)

1. **Derive palette from product/domain** — one brand hue in OKLCH, semantic tokens (`--color-primary`, `--color-destructive`), no raw Tailwind shades. [Source](https://ahd.adastra.computer/taxonomy)
2. **Choose a real type pairing** — display face with character + readable body font; assign explicit roles; size jumps 3×+ not 1.5×. [Source](https://www.mowgli.ai/blog/why-ai-built-apps-look-the-same)
3. **Break the three-card reflex** — lead with strongest item (60% width + screenshot), vary layout, or cut filler section. [Source](https://rottoways.com/blog/ai-generated-website-looks-generic)
4. **Left-align hero; show the product** — open with characteristic object (rota, map, invoice) not generic headline. [Source](https://www.mowgli.ai/blog/why-ai-built-apps-look-the-same)
5. **Default cards to borderless** — separate by whitespace first, then 3–5% background shift, then soft elevation; add border only if all three fail. [Source](https://vibecodekit.dev/ai-slop-design)
6. **Assign radius by role** — pill for tags/toggles, small radius for inputs, sharp for primary actions; never one radius everywhere. [Source](https://cdn.jsdelivr.net/npm/command-code@1.93.6/dist/bundled/design/references/reflexes.md)
7. **Design focus states** — visible `:focus-visible` with hairlines; missing focus is a strong structural tell. [Source](https://ahd.adastra.computer/taxonomy)
8. **Use one curated icon set** — consistent stroke weight, size grid; delete emoji icons; icons only where they label actions. [Source](https://cdn.jsdelivr.net/npm/command-code@1.93.6/dist/bundled/design/references/reflexes.md)
9. **Write copy that names outcomes** — "Turns invoices into CSV in 10 seconds" not "Unlock seamless workflows". [Source](https://gounslop.com/unslop-ui)
10. **One deliberate motion moment** — motion on actions (open, expand, confirm); delete fade-up on every section. [Source](https://ayeeye.net/posts/claude-opus/anti-vibe-coded-ui)

---

## 3. Photos & Generated Images

### Tells (15)

1. **Plastic/waxy skin** — poreless, uniform sheen, no texture at 100–200% zoom; "candle wax" look from over-smoothed training data + upscaling. [Source](https://snapsuited.com/blog/ai-headshot-looks-fake-10-signs)
2. **Over-perfect symmetry** — mirror-matched eyebrows, identical ears, teeth identically sized/spaced, hair with no stray strands; flip horizontally → looks identical. [Source](https://snapsuited.com/blog/ai-headshot-looks-fake-10-signs)
3. **AI sheen / HDR glow** — globally lifted shadows, compressed contrast, everything slightly luminous, no true black point, odd artifacts when shadows raised. [Source](https://snapsuited.com/blog/ai-headshot-looks-fake-10-signs)
4. **Garbled/impossible text** — signs, labels, logos approximate letterforms but spell nonsense; letters melt, drift, repeat. [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
5. **Impossible lighting** — shadows fall in two directions; product lit from left, background from right; highlights don't match shadow direction. [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
6. **Missing contact shadow** — product floats millimeters above surface; no dark anchor at point of contact. [Source](https://reelwand.com/resources/how-to-make-ai-product-photos-look-real)
7. **Material homogenization** — leather, ceramic, plastic all render with same "moisturized" sheen; no grain, weave, tool marks, glaze pooling. [Source](https://mypromt.com/blog/ai-product-photography-without-a-studio-or-a-photographer)
8. **Inconsistent detail density** — razor-sharp collar next to soft ear on same focal plane; detail allocated by perceived importance not optical physics. [Source](https://snapsuited.com/blog/ai-headshot-looks-fake-10-signs)
9. **Dead eyes** — no moisture, missing/symmetrical catchlights, gaze points nowhere; "nobody home" look. [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
10. **Too clean / sterile** — no dust, wrinkles, scuffs, stray hairs; reality is cluttered. [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
11. **Geometry drift across set** — bottle cap elliptical only from above; mug handle with floating gap; watch strap passes through buckle. [Source](https://www.rewarx.com/blogs/audited-300-ai-product-images-what-looked-fake)
12. **Color drift across set** — same SKU shifts hue/white balance between angles; no locked reference swatch. [Source](https://kuramastudios.com/blog/ai-product-photo-tells-how-to-spot-fix)
13. **Reflections ignore environment** — glass bottle shows bright window that isn't in scene; chrome reflects three vertical strips from one light source. [Source](https://www.adject.ai/blog/why-ai-product-photos-look-fake-and-how-to-make-them-look-real)
14. **Fabric/knit rendered as flat color** — linen looks like printer paper with noise filter; no weave, folds, drape. [Source](https://www.kryotta.ai/blog/ai-product-shots-stability-luma-checklist)
15. **Floating 3D abstract blobs / isometric illustrations** — pastel gradient figures in impossible poses, undraw.co style; signals no real screenshot available. [Source](https://cdn.jsdelivr.net/npm/@hegemonart/get-design-done@1.60.4/reference/visual-tells.md)

### Practices (10)

1. **Prompt for texture explicitly** — "visible skin pores", "natural skin texture", "matte finish", "full-grain leather with visible pores", "matte ceramic with glaze pooling". [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
2. **Name one light source and stick to it** — "soft window light from left, natural shadow to right"; audit: highlights, shadows, reflections must agree on light direction. [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
3. **Add contact shadow by name** — "subtle contact shadow directly beneath product, softening away from base"; zoom to verify darkest point sits at contact. [Source](https://reelwand.com/resources/how-to-make-ai-product-photos-look-real)
4. **Keep text out of generation** — add real typography as overlay in post; if logo needed, generate scene then composite verified artwork. [Source](https://magicshot.ai/blog/why-your-ai-images-still-look-fake-12-tells-and-how-to-kill-them)
5. **Build a style anchor prompt** — fix lighting, background, camera, mood; reuse `--sref` code across SKU set for consistency. [Source](https://promptyze.com/how-to-build-a-product-photoshoot-in-midjourney-v7-the-batch-workflow-that-replaces-your-studio/)
6. **Use `--style raw` + low `--s` (50–150)** — strips painterly house look; keeps brand-faithful material rendering. [Source](https://www.midjourney-ai.uk/en/tutorials/midjourney-studio-product-photography-workflow/)
7. **Add controlled imperfections** — "subtle natural surface imperfections", "realistic fabric folds", "irregular water droplets", "slight film grain"; restraint is key. [Source](https://getimg.ai/blog/how-to-make-ai-product-photos-look-real)
8. **Run SKU fidelity gate** — side-by-side at 100% zoom: logo/label spelling, shape proportions, color/material match, component count, light physics, channel placement. [Source](https://rola-ip.co/blog/midjourney-product-photography/)
9. **Composite real product into generated scene** — photograph product accurately, mask background, generate backgrounds only, composite with matched shadows/reflections. [Source](https://rola-ip.co/blog/midjourney-product-photography/)
10. **"Would I believe this on eBay?" filter** — slight surface reflection, non-pure-white background, visible but soft shadow (~40% opacity); reject perfect symmetry. [Source](https://www.kryotta.ai/blog/ai-product-shots-stability-luma-checklist)

---

## 4. Product / UX Writing (Microcopy, Onboarding, Notifications)

### Tells (15)

1. **Hollow CTA verbs** — "Submit", "Continue", "Proceed", "Get Started", "Learn More" — user can't predict outcome. [Source](https://www.uxteam.com/ai-copy-fixes/)
2. **Buzzword stacks** — "seamlessly unlock powerful insights", "elevate your workflow", "supercharge", "empower", "transform", "streamline", "leverage", "robust". [Source](https://github.com/borghei/Claude-Skills/blob/HEAD/engineering/design-auditor/references/ai_slop_patterns.md)
3. **Hollow enthusiasm** — "Awesome! 🎉", "You're all set!", "Great job!", "Let's get started!" — feels insincere, adds noise. [Source](https://www.uxteam.com/ai-copy-fixes/)
4. **Cutesy errors** — "Oops!", "Uh oh!", "Whoops, something went wrong" — frustrating when repeated; blames user mood not problem. [Source](https://www.uxteam.com/ai-copy-fixes/)
5. **Vague generic errors** — "Invalid input", "Complete required fields", "Something went wrong" — doesn't say how to fix. [Source](https://www.uxteam.com/ai-copy-fixes/)
6. **Invented features/states** — "We'll notify you when ready" when no notification system exists — sets unfulfillable expectations. [Source](https://www.uxteam.com/ai-copy-fixes/)
7. **Em-dash & colon habits in UI strings** — "Your data — organized.", "Pro tip: …" — dead AI giveaway in short copy. [Source](https://www.uxteam.com/ai-copy-fixes/)
8. **Title Case everywhere** — "Save Your Changes Now" — harder to scan, usually off-guideline. [Source](https://www.uxteam.com/ai-copy-fixes/)
9. **Generic empty states** — "No data yet! Click + to add your first item 🚀" — zero help, doesn't explain what item IS or why. [Source](https://www.skillsdirectory.com/skills/d-oit-anti-ai-slop)
10. **Toast spam** — "Saved!", "Deleted!", "Updated!" for every action — users learn to ignore in 2 sessions. [Source](https://www.skillsdirectory.com/skills/d-oit-anti-ai-slop)
11. **Onboarding modal on first load** — "Welcome to [Product]! Let's get you set up 🎉" — interrupts before context; nobody reads. [Source](https://www.skillsdirectory.com/skills/d-oit-anti-ai-slop)
12. **5-step wizard with confetti** — progress bar, next/back, celebration at end — treats users as suspects to be processed. [Source](https://www.skillsdirectory.com/skills/d-oit-anti-ai-slop)
13. **Tooltip tours pointing at UI** — teaches wrong interface instead of fixing it. [Source](https://www.skillsdirectory.com/skills/d-oit-anti-ai-slop)
14. **"Are you sure?" confirm dialogs for every delete** — trust issues; use undo instead (5–10s window). [Source](https://www.skillsdirectory.com/skills/d-oit-anti-ai-slop)
15. **Russian: "Разблокируйте", "Повысьте", "Бесшовный", "Экосистема", "Ключевой", "Инновационный", "Настройте под себя", "Получите доступ", "Попробуйте бесплатно" — кальки маркетингового слопа на каждом экране. [Source](https://openl.io/ru/features)

### Practices (10)

1. **Buttons = verb + object** — "Place order", "Create project", "Save changes", "Delete account" (destructive names destruction). Never "Submit", "OK", "Continue". [Source](https://www.stealth.pm/skills/ux-copy)
2. **Errors = what happened + why (if helpful) + what to do** — "Couldn't save. Check connection and try again" not "Something went wrong". [Source](https://www.stealth.pm/skills/ux-copy)
3. **Empty states = why empty + what appears here + one action** — "No projects yet. Projects keep tasks together. [Create project]" not "It's quiet in here!". [Source](https://www.stealth.pm/skills/ux-copy)
4. **Success toasts = noun + verb, calm** — "Invoice sent to dana@acme.com" not "Awesome! You're all set! 🎉". Pair with undo when reversible. [Source](https://github.com/xzjh/product-content-strategist/blob/main/SKILL.md)
5. **Onboarding = value before friction** — "Create your first project to get started" not "Welcome! Let's take a tour". Skip is sacred. [Source](https://github.com/xzjh/product-content-strategist/blob/main/SKILL.md)
6. **Cut banned words** — seamless, unlock, elevate, supercharge, game-changer, delve, leverage, empower, revolutionize, robust, cutting-edge, next-level, effortless, magical. [Source](https://tryfounder2.com/packs/microcopy)
7. **Links describe destination** — "Read billing docs" not "Click here"; suffix each "Learn more": "Learn more about exports". [Source](https://www.stealth.pm/skills/ux-copy)
8. **Consistent vocabulary per flow** — one verb for advance ("Continue" or "Next"), one for finish ("Done"), one for create ("Create" or "New"). [Source](https://github.com/jakubkrehel/skills/blob/main/skills/better-writing/SKILL.md)
9. **Russian: замените кальки на живую речь** — "Откройте доступ" → "Получите доступ"; "Повысьте продуктивность" → "Сократите время на задачу в 2 раза"; "Бесшовная интеграция" → "Подключается к Slack за один клик". [Source](https://tryfounder2.com/packs/microcopy)
10. **Screenshot test** — cover logo; if string could be any SaaS, rewrite. [Source](https://tryfounder2.com/packs/microcopy)

---

## 5. 15-Line Checklist: Russian Fashion Wardrobe App (UI + Copy + Photos)

1. **No purple/indigo gradient** on hero, buttons, or decorative blobs — brand color derived from product (fabric swatch, seasonal palette) with semantic tokens. [Source](https://ahd.adastra.computer/taxonomy)
2. **Inter not the only font** — display face with character (e.g., editorial serif for fashion) paired with readable body; optical tracking on headlines; modular scale documented. [Source](https://ahd.adastra.computer/taxonomy)
3. **No three identical feature cards** — home screen leads with one dominant outfit recommendation (60% width), secondary features vary layout; cards only where content has independent identity (garment, collection). [Source](https://ahd.adastra.computer/taxonomy)
4. **Radius hierarchy exists** — pill for tags/filters, small radius for inputs, sharp for primary CTA; no `rounded-2xl` everywhere. [Source](https://cdn.jsdelivr.net/npm/command-code@1.93.6/dist/bundled/design/references/reflexes.md)
5. **No emoji as icons** — custom SVG icon set (wardrobe, hanger, palette, calendar) with consistent stroke/size; emoji only in user-generated content. [Source](https://ahd.adastra.computer/taxonomy)
6. **No ALL-CAPS eyebrow labels** — section heads stand alone; if sequence needed (onboarding steps), use numbered steps with real order. [Source](https://www.mowgli.ai/blog/why-ai-built-apps-look-the-same)
7. **No glassmorphism spray** — `backdrop-blur` only for real layers (bottom sheet over map, modal over content); solid surfaces elsewhere. [Source](https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md)
8. **Product photos pass SKU fidelity gate** — side-by-side 100% zoom: label text exact, stitching/weave visible, color matches physical swatch, contact shadow present, single light direction consistent across set. [Source](https://rola-ip.co/blog/midjourney-product-photography/)
9. **No plastic skin/sheens on model shots** — visible pores, fabric texture, natural asymmetry; `--style raw --s 75`; film grain added; reject over-smoothed variants. [Source](https://snapsuited.com/blog/ai-headshot-looks-fake-10-signs)
10. **Onboarding delivers value first** — user sees one outfit from 3 items before any photo upload/size entry; progressive, skippable; "AI stylist" not "personal stylist". [Source](https://adam-teller.com/work/somara)
11. **Empty states explain + act** — "No items yet. Add your first piece to start building outfits. [Scan tag]" — distinguishes first-use vs filtered vs cleared. [Source](https://www.stealth.pm/skills/ux-copy)
12. **CTAs name outcome** — "Create outfit", "Scan wardrobe", "Save combination" — never "Get started", "Continue", "Submit". [Source](https://www.stealth.pm/skills/ux-copy)
13. **Errors are specific + actionable** — "Photo too dark. Retake in daylight" not "Invalid image"; "Size required for fit" not "Complete fields". [Source](https://www.uxteam.com/ai-copy-fixes/)
14. **No buzzword copy** — zero "бесшовный", "разблокируйте", "повысьте", "экосистема", "инновационный"; every claim backed by number or specific feature ("Exports to CSV in 3 taps"). [Source](https://tryfounder2.com/packs/microcopy)
15. **Toast/notification restraint** — success auto-dismisses 4s ("Outfit saved. Undo"); errors persist with retry; no toast for auto-save; max 3 stacked; respects focus mode. [Source](https://github.com/xzjh/product-content-strategist/blob/main/SKILL.md)