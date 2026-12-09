# Шмотки: прототип — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA для iPhone: фото вещей → шкаф → образы по погоде и поводу с объяснением, «с чем носить», проверка покупки, «чего не хватает» со ссылками на магазины. Всё бесплатно и на устройстве.

**Architecture:** Статический сайт без сервера. Чистая доменная логика (цвет, движок образов, вкус, пробелы) в `src/domain`, покрыта тестами Vitest. ML (вырезание фона + CLIP) в Web Worker через transformers.js. Данные в IndexedDB через Dexie. UI на React.

**Tech Stack:** Vite, React 18, TypeScript, Vitest, Dexie + dexie-react-hooks, @huggingface/transformers, vite-plugin-pwa, @fontsource (Onest, Cormorant), fake-indexeddb (тесты).

**Spec:** `docs/superpowers/specs/2026-12-09-shmotki-design.md`

## Global Constraints

- Весь интерфейс на русском, обращение на «ты», без эмодзи в заголовках, без фиолетовых градиентов. Тексты без указания рода пользователя.
- Никаких платных API и ключей. Сеть нужна только для: загрузки моделей с Hugging Face, Open-Meteo (погода и геокодинг), ссылок на магазины.
- Фото пользователя не покидают устройство.
- Целевой экран 390×844 (iPhone), Safari iOS 17+. Десктоп просто не должен ломаться.
- Модели: вырезание фона `briaai/RMBG-1.4` (квантованная; лицензия некоммерческая, для прототипа допустимо, перед коммерческим запуском заменить), CLIP `Xenova/clip-vit-base-patch32` (квантованная). Обе грузятся в воркере лениво, один раз.
- Картинки вещей хранятся как WebP ≤ 800 px по длинной стороне.
- Магазины: Wildberries, Ozon, Lamoda.
- `vite.config.ts`: `base: '/shmotki/'` (GitHub Pages).

## Review Focus

1. **Пустой или неполный шкаф** (0 вещей, нет обуви): «Сегодня» не падает, а говорит, чего не хватает. Тест в Task 4: `generateOutfits` без обуви возвращает `{ outfits: [], missing: ['shoes'] }`.
2. **Плохое вырезание** (модель почти всё сделала прозрачным): сохраняем исходное фото, `cutoutOk=false`. Тесты: Task 3, `extractPalette` на полностью прозрачной картинке возвращает `[]`; Task 7, `isCutoutUsable` для пустой маски → false.
3. **Погода недоступна** (офлайн, город не найден): движок берёт сезон по месяцу. Тест в Task 4: `weatherNeeds(null, 0)` (январь) требует тёплую верхнюю одежду.
4. **Огромные фото с iPhone** (4032×3024): уменьшаются до 1024 перед моделью и до 800 при сохранении. Тест в Task 7: `fitSize(4032, 3024, 1024)` → `{ w: 1024, h: 768 }`.
5. **Потеря данных** при очистке Safari: экспорт и импорт одним файлом. Тест в Task 6: экспорт → очистка → импорт возвращает те же вещи с картинками.

---

### Task 1: Каркас проекта

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `.gitignore`, `public/icon-192.png`, `public/icon-512.png`
- Test: `src/smoke.test.ts`

**Interfaces:**
- Produces: `npm run dev`, `npm test` (vitest run), `npm run build`.

- [ ] **Step 1:** `git init`, `npm create vite@latest . -- --template react-ts`, поставить зависимости из Tech Stack.
- [ ] **Step 2:** `vite.config.ts`: `base: '/shmotki/'`, vite-plugin-pwa (`registerType: 'autoUpdate'`, manifest: name «Шмотки», `display: 'standalone'`, `theme_color` = фон из токенов), `worker: { format: 'es' }`, `test: { environment: 'node' }`.
- [ ] **Step 3:** Тест `smoke.test.ts`: `expect(1 + 1).toBe(2)`. `npm test` → PASS. `npm run build` → без ошибок.
- [ ] **Step 4:** Commit `chore: scaffold vite react pwa`.

### Task 2: Типы и каталог вещей

**Files:**
- Create: `src/domain/types.ts`, `src/domain/catalog.ts`
- Test: `src/domain/catalog.test.ts`

**Interfaces:**
- Produces:
```ts
type Slot = 'top' | 'bottom' | 'onepiece' | 'shoes' | 'outer' | 'accessory';
type Gender = 'men' | 'women' | 'all';
type Occasion = 'daily' | 'work' | 'date' | 'evening' | 'sport';
type Season = 'summer' | 'demi' | 'winter';
type Lch = [number, number, number];
interface Swatch { rgb: [number, number, number]; lch: Lch; share: number; name: string }
interface CategoryDef { id: string; label: string; slot: Slot; gender: Gender; clipPrompt: string; formality: number; warmth: number; seasons: Season[] }
interface Item { id: string; createdAt: number; categoryId: string; slot: Slot; colors: Swatch[]; formality: number; warmth: number; seasons: Season[]; image: Blob; original?: Blob; cutoutOk: boolean; embedding: number[]; wornAt: number[] }
interface Outfit { itemIds: string[]; score: number; reason: string; key: string }   // key = отсортированные id через '|'
interface Prefs { pair: Record<string, number>; color: Record<string, number>; item: Record<string, number> }
interface Settings { city: string; lat: number | null; lon: number | null; gender: Gender; maxPrice: number | null; lastExportAt: number | null }
const CATEGORIES: CategoryDef[]; function categoryById(id: string): CategoryDef; function categoriesFor(g: Gender): CategoryDef[]
```

- [ ] **Step 1:** Тест: у каждой категории непустые `label` и `clipPrompt`, `formality` и `warmth` в 1..5; `categoriesFor('men')` не содержит категорий с `gender: 'women'`; для `'women'` есть все слоты, для `'men'` все, кроме `onepiece`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Каталог: футболка, рубашка, лонгслив, свитер, худи, топ (w), блузка (w), платье (w), джинсы, брюки, шорты, юбка (w), кеды/кроссовки, ботинки, туфли/лоферы, туфли на каблуке (w), лёгкая куртка, пиджак, пальто, пуховик, сумка, шапка, шарф, ремень, очки, украшения (w), часы. `clipPrompt` на английском («a photo of a hoodie»).
- [ ] **Step 4:** Run → PASS. Commit `feat: domain types and clothing catalog`.

### Task 3: Цвет и палитра

**Files:**
- Create: `src/domain/color.ts`, `src/domain/palette.ts`
- Test: `src/domain/color.test.ts`, `src/domain/palette.test.ts`

**Interfaces:**
- Produces:
```ts
function rgbToLch(rgb: [number, number, number]): Lch   // через Lab D65
function colorName(lch: Lch): string   // «чёрный», «белый», «серый», «бежевый», «деним», «тёмно-синий», «хаки», «коричневый», «красный», «бордовый», «оранжевый», «жёлтый», «зелёный», «оливковый», «голубой», «синий», «фиолетовый», «розовый»
function isNeutral(lch: Lch): boolean
function hueDistance(a: number, b: number): number   // 0..180
function deltaE(a: Lch, b: Lch): number              // CIE76 по Lab
type HarmonyKind = 'neutral' | 'single-accent' | 'tone-on-tone' | 'analogous' | 'contrast' | 'clash'
function harmony(colors: Swatch[]): { kind: HarmonyKind; score: number; reason: string }
function extractPalette(rgba: Uint8ClampedArray, w: number, h: number, k?: number): Swatch[]  // k=3
```

`isNeutral`: C < 12; или бежевый/кэмел (h 50..95, C < 35, L > 55); или деним (h 230..275, 15 ≤ C ≤ 40, 20 ≤ L ≤ 60); или хаки/олива (h 85..115, C < 30).

`harmony` (вход: главные цвета вещей образа), акценты = не нейтральные:
- 0 акцентов → `neutral`, 0.8, «Спокойная нейтральная база: {цвета} сочетаются без усилий».
- 1 акцент → `single-accent`, 0.9, «{акцент} — единственный яркий цвет, остальное его не перебивает».
- ≥ 2 акцента, все попарно hueDistance < 25 → `tone-on-tone` 0.85; < 50 → `analogous` 0.8 («соседние цвета на круге»).
- ровно 2 акцента, 150 ≤ distance ≤ 180 → `contrast` 0.7 («контрастная пара, нейтральные вещи её уравновешивают»).
- иначе `clash`, 0.
`reason` всегда называет конкретные цвета через `colorName`.

`extractPalette`: пиксели с alpha > 128, прореживание до ≤ 4000, k-means в Lab (k-means++ с фиксированным seed), кластеры с долей < 8% отбрасываются, сортировка по `share` убыванию.

- [ ] **Step 1:** Тесты `color.test.ts`: `colorName(rgbToLch([0,0,0]))` = «чёрный»; `[245,245,240]` → «белый»; `[30,50,120]` → «тёмно-синий»; `isNeutral(rgbToLch([70,100,150]))` = true (деним); `hueDistance(350, 10)` = 20; harmony [чёрный, белый, серый] → `neutral`; [бежевый, красный, белый] → `single-accent`, reason содержит «красный»; [красный, зелёный, синий] → `clash`.
- [ ] **Step 2:** Тесты `palette.test.ts`: картинка 10×10, левая половина красная, правая синяя → 2 цвета с share 0.5 ± 0.05; полностью прозрачная → `[]`; однотонная → длина 1.
- [ ] **Step 3:** Run → FAIL. Реализовать. Run → PASS.
- [ ] **Step 4:** Commit `feat: color science and palette extraction`.

### Task 4: Погода и движок образов

**Files:**
- Create: `src/domain/weather.ts`, `src/domain/engine.ts`
- Test: `src/domain/weather.test.ts`, `src/domain/engine.test.ts`

**Interfaces:**
- Consumes: Task 2 типы; Task 3 `harmony`.
- Produces:
```ts
interface Weather { temp: number; precip: boolean }
interface Needs { outerMinWarmth: number | null; outerRequired: boolean; seasons: Season[]; maxTopWarmth: number }
function weatherNeeds(w: Weather | null, month: number): Needs   // month 0..11
async function fetchWeather(lat: number, lon: number): Promise<Weather | null>   // api.open-meteo.com/v1/forecast, current=temperature_2m,precipitation
async function geocode(city: string): Promise<{ lat: number; lon: number; name: string } | null>  // geocoding-api.open-meteo.com/v1/search, language=ru, count=1
interface Context { occasion: Occasion; needs: Needs; weather: Weather | null; prefs: Prefs; recentKeys: Set<string>; dislikedKeys: Set<string>; anchorId?: string }
function enumerateOutfits(items: Item[], ctx: Context, cap?: number): Outfit[]   // все допустимые, cap=20000
function generateOutfits(items: Item[], ctx: Context, n?: number): { outfits: Outfit[]; missing: Slot[] }  // n=5
const OCCASION_FORMALITY: Record<Occasion, [number, number]>  // daily [1,3], work [3,5], date [2,4], evening [3,5], sport [1,1]
```

`weatherNeeds` (при `w = null` температура берётся типичная по месяцу для средней полосы: дек–фев −7, мар 0, апр 8, май 15, июн–авг 21, сен 13, окт 6, ноя 0):
- t < 0 → outerRequired, outerMinWarmth 4, seasons [winter], maxTopWarmth 5
- 0 ≤ t < 10 → outerRequired, 3, [demi, winter], 5
- 10 ≤ t < 17 → outer по желанию, 1, [demi], 4
- 17 ≤ t < 24 → outer null, [demi, summer], 3
- t ≥ 24 → outer null, [summer], 2

Допустимый образ: (top + bottom | onepiece) + shoes; outer, если `outerRequired` (warmth ≥ outerMinWarmth) или по желанию; ≤ 1 accessory. Каждая вещь пересекается сезонами с `needs.seasons`, warmth верха ≤ `maxTopWarmth`. Разброс formality ≤ 2, средняя в `OCCASION_FORMALITY[occasion]` с допуском ±0.5. `harmony(...).kind !== 'clash'`. При `anchorId` вещь обязательна. Ключи из `dislikedKeys` исключаются.

Счёт: `score = 0.5*harmony.score + 0.2*formalityFit + 0.3*taste − 0.4*(key ∈ recentKeys)`, где `formalityFit` = 1 − |средняя − середина диапазона| / 2 (не ниже 0), `taste = 0.5 + 0.5*tanh(Σ prefs.pair[пары] + Σ prefs.color[имена цветов] + Σ prefs.item[ids])`. `generateOutfits` берёт топ-n с разнообразием: ни одна вещь не входит больше чем в 2 образа из n. `missing` = слоты, без которых нельзя собрать ни одного образа (обувь, низ/платье, верх/платье, тёплая верхняя одежда при `outerRequired`).

`reason` = `harmony.reason` + при наличии верхней одежды и погоды одна фраза («Сверху пальто: на улице −5»).

- [ ] **Step 1:** Тесты weather: `weatherNeeds({temp:-5,precip:false},0).outerMinWarmth` = 4; `weatherNeeds({temp:26,precip:false},6)` → outerMinWarmth null, seasons [summer]; `weatherNeeds(null, 0).outerRequired` = true; `weatherNeeds(null, 6).outerMinWarmth` = null.
- [ ] **Step 2:** Тесты engine (фабрика `makeItem(partial)` в тесте): шкаф без обуви → `missing` содержит `'shoes'`, outfits пуст; 2 верха × 2 низа × 1 обувь, всё нейтральное, +20 → `enumerateOutfits` даёт 4 образа; красный верх + зелёный низ не встречается; с `anchorId` каждый образ содержит якорь; `dislikedKeys` исключает образ; при n=5 ни одна вещь не встречается больше 2 раз (если вариантов хватает); при −5 и без верхней одежды `missing` содержит `'outer'`.
- [ ] **Step 3:** Run → FAIL. Реализовать. Run → PASS.
- [ ] **Step 4:** Commit `feat: weather needs and outfit engine`.

### Task 5: Вкус, пробелы, проверка покупки, ссылки

**Files:**
- Create: `src/domain/taste.ts`, `src/domain/gaps.ts`, `src/domain/purchase.ts`, `src/domain/shop.ts`
- Test: по `*.test.ts` на каждый

**Interfaces:**
- Consumes: Task 4 `enumerateOutfits`, `weatherNeeds`; Task 3 `deltaE`; Task 2 `categoriesFor`.
- Produces:
```ts
type Feedback = 'like' | 'dislike' | 'wear'
function applyFeedback(prefs: Prefs, outfit: Outfit, items: Item[], fb: Feedback): Prefs   // like +1, dislike −1, wear +0.5 к парам, именам цветов и вещам; не мутирует вход
interface Gap { categoryId: string; colorName: string; gain: number; query: string }
function findGaps(items: Item[], ctx: Context, gender: Gender, limit?: number): Gap[]   // limit=4
function cosine(a: number[], b: number[]): number
function checkPurchase(candidate: Item, items: Item[], ctx: Context): { gain: number; examples: Outfit[]; duplicates: Item[] }
function shopLinks(query: string, maxPrice?: number | null): { shop: 'Wildberries' | 'Ozon' | 'Lamoda'; url: string }[]
```

`findGaps`: базовые цвета [чёрный, белый, серый, бежевый, тёмно-синий, деним, хаки, коричневый] × категории слотов top/bottom/shoes/outer из `categoriesFor(gender)`. Виртуальная вещь получает formality/warmth/seasons из категории, пустой embedding. `gain` = `enumerateOutfits` с `anchorId` виртуальной вещи, occasion 'daily', `needs` из переданного ctx. Пропускать варианты, если в шкафу есть вещь той же категории с deltaE главного цвета < 12. Топ по `gain`, у каждого результата свой `categoryId`. `query` = «{цвет} {категория}» в нижнем регистре + « мужские» / « женские» по gender (для 'all' без суффикса).

`checkPurchase`: `gain` и 3 лучших примера = образы с `anchorId = candidate.id` по `items + candidate`; `duplicates` = вещи той же категории с deltaE главных цветов < 15 и `cosine(embedding) > 0.9`.

`shopLinks` (при пустом maxPrice ценовой параметр не добавляется):
- WB: `https://www.wildberries.ru/catalog/0/search.aspx?search={q}` + `&priceU=0;{max*100}`
- Ozon: `https://www.ozon.ru/search/?text={q}` + `&currency_price=0.000%3B{max}.000`
- Lamoda: `https://www.lamoda.ru/catalogsearch/result/?q={q}` (без цены)

- [ ] **Step 1:** Тесты: `applyFeedback` с like поднимает `pair['a|b']` на 1 и не мутирует вход; два dislike → −2. `findGaps` для шкафа из 3 белых футболок и 1 кед возвращает первой вещь слота bottom, gain > 0. `checkPurchase` для копии существующей вещи (тот же цвет, тот же embedding) → `duplicates.length` = 1. `shopLinks('бежевые брюки', 3000)`: WB url содержит `search=%D0%B1` и `priceU=0;300000`; без цены WB url не содержит `priceU`.
- [ ] **Step 2:** Run → FAIL. Реализовать. Run → PASS.
- [ ] **Step 3:** Вручную открыть по ссылке каждого магазина в браузерной панели и проверить, что поиск и цена применились. Если ценовой параметр не сработал, убрать его у этого магазина и поправить тест.
- [ ] **Step 4:** Commit `feat: taste, gaps, purchase check, shop links`.

### Task 6: База и экспорт

**Files:**
- Create: `src/db/db.ts`, `src/db/backup.ts`
- Test: `src/db/backup.test.ts` (с `fake-indexeddb/auto`)

**Interfaces:**
- Produces:
```ts
class ShmotkiDB extends Dexie { items: Table<Item, string>; kv: Table<{ key: string; value: unknown }, string> }
const db: ShmotkiDB
// kv: 'settings' → Settings, 'prefs' → Prefs, 'recent' → string[] (последние 30 key), 'disliked' → string[]
async function exportAll(): Promise<Blob>   // JSON, картинки в base64
async function importAll(file: Blob): Promise<number>   // число вещей; заменяет всё
```

- [ ] **Step 1:** Тест: 2 вещи с Blob-картинками и settings → `exportAll` → очистить таблицы → `importAll` → 2 вещи, размеры картинок совпадают, settings совпадают.
- [ ] **Step 2:** Run → FAIL. Реализовать. Run → PASS. Commit `feat: indexeddb storage and backup`.

### Task 7: ML в воркере

**Files:**
- Create: `src/ml/worker.ts`, `src/ml/client.ts`, `src/ml/image.ts`
- Test: `src/ml/image.test.ts`

**Interfaces:**
- Consumes: Task 2 `CATEGORIES`; Task 3 `extractPalette`.
- Produces:
```ts
function fitSize(w: number, h: number, max: number): { w: number; h: number }
function isCutoutUsable(alpha: Uint8ClampedArray): boolean   // доля alpha > 128 в пределах 3%..98%
interface Analysis { cutout: Blob; cutoutOk: boolean; colors: Swatch[]; embedding: number[]; categoryScores: { id: string; score: number }[] }
function analyzeImage(file: Blob, onProgress?: (stage: 'loading-models' | 'cutout' | 'classify', pct?: number) => void): Promise<Analysis>
function warmUp(): void   // скачать модели заранее
```

Воркер при первом сообщении грузит `pipeline('background-removal', 'briaai/RMBG-1.4', { dtype: 'q8' })` и CLIP через `AutoProcessor`, `CLIPVisionModelWithProjection`, `CLIPTextModelWithProjection`, `AutoTokenizer` из `Xenova/clip-vit-base-patch32`. Текстовые эмбеддинги `clipPrompt` всех категорий считаются один раз и кешируются. На каждое фото: уменьшить до 1024 (`OffscreenCanvas`), вырезать фон; если `!isCutoutUsable` → работаем с исходником, `cutoutOk=false`; обрезать по рамке непрозрачных пикселей с отступом 4%; сохранить WebP ≤ 800. Один проход vision-модели даёт `embedding` (нормированный) и `categoryScores` (softmax от cosine×100). Прогресс загрузки моделей идёт через `progress_callback`. Палитра берётся из вырезки через `extractPalette`.

- [ ] **Step 1:** Тесты `image.test.ts`: `fitSize(4032,3024,1024)` → `{w:1024,h:768}`; `fitSize(500,400,1024)` → без изменений; `isCutoutUsable` для всех alpha=0 → false, для половины 255 → true, для всех 255 → false.
- [ ] **Step 2:** Run → FAIL. Реализовать `image.ts`, воркер и клиент. Run → PASS.
- [ ] **Step 3:** Ручная проверка: временная страница `?debug=ml` принимает фото, показывает вырезку, цвета и топ-3 категории. Ожидание на фото футболки: фон убран, футболка в топ-3. После проверки страницу убрать.
- [ ] **Step 4:** Commit `feat: on-device background removal and clip tagging`.

### Task 8: Оболочка, дизайн-система, первый запуск

**Files:**
- Create: `src/styles/tokens.css`, `src/ui/App.tsx`, `src/ui/TabBar.tsx`, `src/ui/screens/Onboarding.tsx`, `src/ui/screens/Settings.tsx`, `src/ui/hooks.ts`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: Task 6 `db`, `exportAll`, `importAll`; Task 4 `geocode`, `fetchWeather`; Task 7 `warmUp`.
- Produces: `useSettings(): [Settings | undefined, (s: Partial<Settings>) => Promise<void>]`, `useItems(): Item[]`, `useWeather(): Weather | null`, `usePrefs(): [Prefs, (p: Prefs) => Promise<void>]`, `useKeyList(key: 'recent' | 'disliked'): [string[], (k: string) => Promise<void>]`. Вкладки: «Сегодня», «Шкаф», «Купить». Настройки открываются иконкой в шапке «Сегодня».

- [ ] **Step 1:** Перед версткой прочитать скиллы `frontend-design` и `no-ai-design-slop`. Токены: тёплый «бумажный» фон около `#F3EFE8`, графитовый текст, один приглушённый акцент для активных состояний. Шрифты: Cormorant (заголовки, крупно), Onest (интерфейс). Отступы 4/8/12/16/24/32/48. Небольшие радиусы. Тени короткие, «бумажные».
- [ ] **Step 2:** Onboarding: город (с подтверждением найденного через `geocode`) и «Что показывать: мужское / женское / всё». Сохранить в settings и запустить фоновый `warmUp()`.
- [ ] **Step 3:** Settings: город, пол, экспорт и импорт, дата последнего экспорта. На «Сегодня» плашка «Сохрани копию шкафа», если вещей ≥ 5 и экспорта не было 14 дней.
- [ ] **Step 4:** Проверка в браузерной панели на 390×844: онбординг проходится, после перезагрузки сразу открывается «Сегодня». Commit `feat: app shell, design tokens, onboarding`.

### Task 9: Шкаф и добавление вещей

**Files:**
- Create: `src/ui/screens/Closet.tsx`, `src/ui/screens/AddItems.tsx`, `src/ui/components/ItemTile.tsx`, `src/ui/components/CategoryPicker.tsx`

**Interfaces:**
- Consumes: Task 7 `analyzeImage`; Task 2 `categoriesFor`, `categoryById`; Task 6 `db`; Task 8 хуки.

- [ ] **Step 1:** Шкаф: masonry в 2 колонки, вещи на фоне без рамок, чипсы-фильтры по слотам, счётчик вещей. Пустое состояние: одна фраза и крупная кнопка «Сфоткать вещи».
- [ ] **Step 2:** Добавление: `<input type="file" accept="image/*" multiple>` (на iPhone даёт камеру и галерею). Фото обрабатываются по одному, у каждой карточки свой статус. После анализа на карточке: вырезка, категория (топ-1, по тапу `CategoryPicker` с топ-3 сверху), цвета, формальность 1–5, сезоны (по умолчанию из категории). «Сохранить все» сохраняет готовые.
- [ ] **Step 3:** Тап по вещи в шкафу открывает экран вещи (Task 11).
- [ ] **Step 4:** Проверка в панели: добавить 3 фото, все сохраняются, видны в шкафу, фильтр работает, после перезагрузки на месте. Commit `feat: closet and batch add`.

### Task 10: «Сегодня» и коллаж образа

**Files:**
- Create: `src/ui/screens/Today.tsx`, `src/ui/components/OutfitCollage.tsx`, `src/ui/components/OutfitCard.tsx`

**Interfaces:**
- Consumes: Task 4 `generateOutfits`, `weatherNeeds`; Task 5 `applyFeedback`; Task 8 хуки.
- Produces: `<OutfitCollage items={Item[]} />`, `<OutfitCard outfit={Outfit} items={Item[]} onFeedback={(fb: Feedback) => void} />` (используются в Task 11).

- [ ] **Step 1:** Шапка: дата, погода одной строкой («−4, снег»), переключатель повода: «Каждый день», «Работа», «Свидание», «Вечер», «Спорт».
- [ ] **Step 2:** Коллаж с фиксированной композицией по слотам: верхняя одежда крупно слева сзади, верх по центру, низ ниже со смещением, обувь внизу справа, аксессуар сверху справа. Повороты ±3°, никакой сетки 2×2. Вещи с `cutoutOk=false` показываются в рамке-полароиде.
- [ ] **Step 3:** Карточка: коллаж, `reason`, действия «Нравится», «Не то», «Надену». «Надену» дописывает `Date.now()` в `wornAt` вещей и key в `recent`. «Не то» дописывает key в `disliked` и убирает карточку анимацией. Все три вызывают `applyFeedback`. Горизонтальная лента со snap.
- [ ] **Step 4:** Пустые состояния по `missing`, например «Добавь обувь, и я соберу первые образы».
- [ ] **Step 5:** Проверка в панели на тестовом шкафу из 8–10 вещей: образы есть, смена повода меняет набор, «Не то» убирает образ насовсем. Commit `feat: today screen with outfit collage`.

### Task 11: Вещь, проверка покупки, чего не хватает

**Files:**
- Create: `src/ui/screens/ItemDetail.tsx`, `src/ui/screens/Shop.tsx`, `src/ui/components/GapCard.tsx`, `src/ui/components/PriceFilter.tsx`

**Interfaces:**
- Consumes: Task 4 `generateOutfits` (с `anchorId`); Task 5 `checkPurchase`, `findGaps`, `shopLinks`; Task 7 `analyzeImage`; Task 10 `OutfitCard`.

- [ ] **Step 1:** Вещь: крупная вырезка, категория, цвета словами, строка «В образах: N раз, последний — {дата}» (без указания рода), блок «С чем носить» (до 6 образов с якорем), правка и удаление с подтверждением.
- [ ] **Step 2:** «Купить» → «Проверить вещь»: фото → `analyzeImage` → временный Item (не сохраняется) → «Даёт N новых образов» и 3 примера, либо «Похожая уже есть» с карточкой дубля. Кнопка «Беру, добавить в шкаф» сохраняет вещь.
- [ ] **Step 3:** «Купить» → «Чего не хватает»: `findGaps` → карточки «Бежевые брюки, +12 образов» с кнопками WB / Ozon / Lamoda (`target="_blank"`). Над списком `PriceFilter`: «до 2 000 / 5 000 / 10 000 / любая», значение в `settings.maxPrice`.
- [ ] **Step 4:** Проверка в панели: фото дубля показывает дубль, ссылки открывают поиск. Commit `feat: item detail, purchase check, gaps`.

### Task 12: Полировка и анти-слоп

**Files:**
- Modify: экраны и `tokens.css` по итогам проверки

- [ ] **Step 1:** Скилл `no-ai-design-slop` по скриншотам всех экранов 390×844; исправить найденное.
- [ ] **Step 2:** Скилл `humanizer` по всем текстам интерфейса; убрать казённое и шаблонное.
- [ ] **Step 3:** Анимации: появление карточек, лента, удаление «Не то». Учесть `prefers-reduced-motion`.
- [ ] **Step 4:** `npm test` → все PASS; `npm run build` → без ошибок. Commit `polish: copy and visual pass`.

### Task 13: Публикация на GitHub Pages

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1:** Workflow: push в `main` → `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` из `dist`, `actions/deploy-pages`.
- [ ] **Step 2:** **Спросить пользователя** перед созданием публичного репозитория `shmotki` и пушем. После согласия: `gh repo create shmotki --public --source . --push`, включить Pages с источником GitHub Actions.
- [ ] **Step 3:** Проверить, что `https://<user>.github.io/shmotki/` открывается. Передать ссылку и инструкцию «Поделиться → На экран „Домой“».
