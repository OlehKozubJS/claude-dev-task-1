# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками покемонів.
Дані бери з PokeAPI.
Документація API: https://pokeapi.co/v2
Стек: Vite + React і Tailwind CSS.
Готово, коли на сторінці є 20 карток. На кожній картці є картинка, назва і рік. Поки дані завантажуються, видно індикатор. Якщо запит не вдався, з'являється повідомлення про помилку.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Pokémon catalog page (Feature 1)

##### Context

The repo holds only `NOTES.md`. The user wants a catalog page with 20 Pokémon cards built with Vite + React + Tailwind CSS, with data from PokeAPI. Each card shows an image, a name and a year. The page shows a loading indicator while data loads and an error message if a request fails.

Answers from the user:

- Year: show both the generation (from the API) and its debut year (from a fixed table in the code, because PokeAPI has no year field).
- Location: repo root.
- UI text: Ukrainian.
- Tests: yes, with Vitest.

Note: the docs link in the prompt (`https://pokeapi.co/v2`) does not match the real docs. The docs are at `https://pokeapi.co/docs/v2`, and the API base is `https://pokeapi.co/api/v2`.

##### Steps

###### 1. NOTES.md

Add a `## Feature 1` section with `### Prompt` (prompt verbatim), `### Plan changes` (in Ukrainian, or `None`), `### Plan` (this plan verbatim, every heading three levels lower: `#` → `####`, `##` → `#####`, `###` → `######`).

###### 2. Scaffold

- Run `npm create vite@latest` with the `react` template (JavaScript) in the scratchpad. The repo root is not empty, so the tool would prompt. Copy the generated files to the repo root. Do not overwrite `NOTES.md`. Do not copy the template's `README.md`.
- Remove the template demo content (counter, logos, `App.css`).
- Install Tailwind CSS v4: `tailwindcss` + `@tailwindcss/vite`. Add the plugin in `vite.config.js`. Put `@import "tailwindcss";` in `src/index.css`. Check the installed version and its docs before use.
- Dev dependencies for tests: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`. Add script `"test": "vitest run"` and `test: { environment: 'jsdom', setupFiles }` in `vite.config.js`.

###### 3. Data layer — `src/api/pokemon.js`

`fetchPokemonList(limit = 20)`:

1. `GET /pokemon?limit=20` → 20 names and URLs.
2. For each, in parallel (`Promise.all`): `GET /pokemon/{name}` → `id`, `name`, image `sprites.other["official-artwork"].front_default` (fallback `sprites.front_default`), `species.url`.
3. For each: `GET` species URL → `generation.name`.
4. Return `{ id, name, image, generation, year }`.

- Any non-`ok` response or network error throws. The whole load fails, so the page shows the error.

`src/data/generations.js`: map `generation-i..ix` → label (`I`..`IX`) and year (1996, 1999, 2002, 2006, 2010, 2013, 2016, 2019, 2022).

###### 4. UI

- `src/App.jsx`: state `loading | error | data`. Load in `useEffect` (with an abort flag for StrictMode double-run). Title «Покедекс».
  - Loading: spinner + text «Завантаження…» (`role="status"`).
  - Error: «Не вдалося завантажити покемонів. Спробуйте пізніше.» (`role="alert"`).
  - Success: responsive grid (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5`).
- `src/components/PokemonCard.jsx`: image (`alt` = name, `loading="lazy"`), capitalized name, «Покоління I · 1996».
- `index.html`: `lang="uk"`, title «Покедекс».

###### 5. Tests — `src/App.test.jsx`, `src/data/generations.test.js`

Mock `fetch`:

- Shows the loading indicator first.
- Renders 20 cards; each has an image, a name and a year.
- Shows the error message when a request fails (non-`ok` and rejected fetch).
- Generation map returns the right label and year.

##### Verification

1. `npm run test` — all pass.
2. `npm run build` — no errors. `npm run lint` (template ESLint) — no errors.
3. `npm run dev`, open the page in a new Chrome tab (Claude in Chrome):
   - Screenshot; count cards with a script (expect 20); check each has an `img` with a loaded image, a name and a year.
   - Read console messages; report every error and warning.
   - Try to catch the loading indicator with an early screenshot after reload.
   - The error state cannot be forced in the browser without changing code; it is covered by tests. Report it as not checked in the browser.
4. Report: what was checked, what was seen, what was not checked, console errors.

No commit unless the user asks.

### Code review

None

### After review

None

### Browser check

- Відкрив `http://localhost:5173/` у новій вкладці Chrome і зробив скриншот — побачив заголовок «Покедекс» і картки з назвами та текстом «Покоління I · 1996»; картинки ще не завантажилися.
- Запустив скрипт, який рахує картки і чекає завантаження картинок — 20 карток (bulbasaur–raticate), усі 20 картинок завантажилися, на кожній картці текст «Покоління I · 1996».
- Зробив другий скриншот — перші 10 карток показані з картинками, назвами і роком.
- Прочитав консоль — помилок і попереджень немає; є лише `[vite] connecting...`, `[vite] connected.` і підказка про React DevTools.
- Перезавантажив сторінку і одразу зробив скриншот — індикатора завантаження не побачив, лише готові картки.
- Стан помилки в браузері не перевіряв.

## Feature 2

### Prompt

Додай над каталогом поле пошуку за ім’ям.
Якщо пошук іде через API, використай наявну функцію запиту з claude-dev-task-1/src/api/pokemon.js.
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли над каталогом є поле пошуку. Після введення запиту лишаються тільки картки, які йому відповідають. Коли нічого не знайдено, з'являється повідомлення про це.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Search by name (Feature 2)

##### Context

The catalog (Feature 1) shows the first 20 Pokémon. The user wants a search field above the catalog. After typing, only matching cards stay. When nothing matches, the page shows a message.

Answers from the user:

- Scope: all Pokémon via PokeAPI, not only the 20 loaded.
- Match: name contains the text, any case; spaces at the ends are ignored.
- Trigger: as you type, no button.

PokeAPI has no name-search endpoint. So the app loads the full name index once (`GET /pokemon?limit=100000`, about 1350 names), filters it in the browser, and fetches details only for matches.

##### Steps

###### 1. NOTES.md

Add a `## Feature 2` section after Feature 1 with `### Prompt` (prompt verbatim), `### Plan changes` (in Ukrainian, or `None`), `### Plan` (this plan verbatim, every heading three levels lower).

###### 2. Data layer — `src/api/pokemon.js`

Reuse the existing `getJson` and `fetchPokemonDetails`. `fetchPokemonList` keeps its signature and result.

- Extract `fetchPokemonDetailsList(items, signal)` = `Promise.all(items.map(fetchPokemonDetails))`. `fetchPokemonList` calls it.
- Add `fetchPokemonIndex(signal)`: `getJson(\`${API_BASE}/pokemon?limit=100000\`)`→`results`. Cache the promise in the module, so the index loads once per page. If it fails, clear the cache so the next search retries.
- Add `searchPokemon(query, signal, max = 20)`:
  1. `q = query.trim().toLowerCase()`.
  2. Filter the index: `name.includes(q)`.
  3. Return `{ total, items }`: `total` = number of matches, `items` = details of the first `max` matches (via `fetchPokemonDetailsList`).
- Cap: a short query (for example "a") matches hundreds of names. Each match costs 2 requests, so details load only for the first 20 matches.

###### 3. UI

- `src/components/SearchInput.jsx`: `<input type="search">` with a visible label «Пошук за ім'ям», placeholder «Наприклад, pikachu».
- `src/App.jsx`:
  - Field sits between the title and the catalog. It is shown in all states.
  - `query` state; `debouncedQuery` updates 300 ms after the last keystroke.
  - Empty query → show the 20 cards from the first load (no new requests).
  - Non-empty query → `searchPokemon` with an `AbortController`; abort the previous search when the query changes.
  - Search states reuse the existing views: spinner «Завантаження…» (`role="status"`), error «Не вдалося завантажити покемонів. Спробуйте пізніше.» (`role="alert"`).
  - No matches → «Нічого не знайдено за запитом «…».» (`role="status"`, so screen readers hear it).
  - More than 20 matches → line «Показано 20 з N. Уточніть запит.» above the grid.
- `src/components/PokemonCard.jsx`: some forms (for example mega forms) may have no image. If `image` is null, show a grey box with «Немає зображення» instead of a broken `<img>`.

###### 4. Tests

- `src/api/pokemon.test.js` (new), mocked `fetch`:
  - matches by substring, any case, trims spaces;
  - returns `total` and at most 20 `items`;
  - loads the index once for two searches;
  - retries the index after a failure.
- `src/App.test.jsx`: extend `mockPokeApi` with the index URL. Add:
  - search field is shown;
  - typing «SAUR» leaves only matching cards;
  - typing a query with no match shows the «Нічого не знайдено» message;
  - clearing the field shows the 20 cards again;
  - a failed search shows the error message.
    The existing Feature 1 tests stay unchanged.

##### Verification

1. `npm run test`, `npm run lint`, `npm run build` — no errors.
2. `npm run dev`, new Chrome tab at `http://localhost:5173/`:
   - Field is above the catalog (screenshot).
   - Type `saur` → only names with "saur" (expected: bulbasaur, ivysaur, venusaur and venusaur forms).
   - Type `CHAR` → charmander, charmeleon, charizard and their forms.
   - Type `pikachu` → Pikachu (#25, outside the first 20) and its forms; checks the API search.
   - Type `zzzz` → «Нічого не знайдено» message, no cards.
   - Type `a` → the «Показано 20 з N» line.
   - Clear the field → 20 first cards again.
   - Read console; report errors and warnings.
   - Report what was not checked (search error state and the spinner, if they are too fast to see).
3. Report: checked, seen, not checked, console errors.

No commit unless the user asks.

### Code review

None

### After review

None

### Browser check

- Відкрив `http://localhost:5173/` у новій вкладці Chrome і зробив скриншот — поле «Пошук за ім'ям» стоїть між заголовком і картками.
- Клікнув у поле і ввів `saur` — лишилося 5 карток: bulbasaur, ivysaur, venusaur, venusaur-mega, venusaur-gmax.
- Виділив текст у полі і ввів `CHAR` — лишилося 10 карток: charmander, charmeleon, charizard, chimchar, charjabug, charcadet, pecharunt, charizard-mega-x, charizard-mega-y, charizard-gmax.
- Виділив текст у полі і ввів `pikachu` — лишилося 17 карток (pikachu і 16 форм), на всіх є картинка і «Покоління I · 1996».
- Виділив текст у полі і ввів `zzzz` — карток немає, видно «Нічого не знайдено за запитом «zzzz».».
- Виділив текст у полі і ввів `a` — 20 карток і рядок «Показано 20 з 875. Уточніть запит.».
- Виділив текст у полі і натиснув Delete — поле порожнє, повернулися 20 перших карток (bulbasaur–raticate).
- Прочитав консоль — помилок і попереджень немає; є лише `[vite] connecting...`, `[vite] connected.` і підказка про React DevTools.
- Індикатор завантаження під час пошуку, стан помилки пошуку і картку без картинки в браузері не перевіряв.

## Feature 3

### Prompt

Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Постав мені 10 запитань з 3 варіантами відповіді щодо того, як має виглядати кожна тема.
Готово, коли вигляд світлої та темної тем відповідатиме повністю моїм відповідям на твої запитання.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Light / dark theme toggle (Feature 3)

##### Context

The catalog has one light look. The user wants a toggle between a light and a dark theme. The chosen theme must survive a page reload. The look of each theme must match the user's answers to 10 questions.

Answers from the user:

| #   | Question                       | Answer                                                                         |
| --- | ------------------------------ | ------------------------------------------------------------------------------ |
| 1   | Light: page background         | Light grey, `slate-100` (current)                                              |
| 2   | Light: card                    | White, small shadow + thin `slate-200` border, shadow grows on hover (current) |
| 3   | Dark: page background          | Deep navy `#0b1a33`                                                            |
| 4   | Dark: card                     | Outline only: page colour, `slate-700` border                                  |
| 5   | Dark: text                     | Title and names `sky-100`; secondary text `sky-300/70`                         |
| 6   | Accent (spinner, search focus) | Red in both themes                                                             |
| 7   | Dark: search field             | Transparent, light text, `slate-500` border                                    |
| 8   | Dark: error message            | `red-950` background, `red-200` text, `red-800` border                         |
| 9   | Toggle                         | Text button «Темна тема» / «Світла тема», top right                            |
| 10  | Theme change                   | Smooth colour fade, 500 ms                                                     |
| —   | First visit                    | Follow the system setting (`prefers-color-scheme`); a saved choice wins        |

##### Steps

###### 1. NOTES.md

Add a `## Feature 3` section after Feature 2 with `### Prompt` (prompt verbatim), `### Plan changes` (in Ukrainian, or `None`), `### Plan` (this plan verbatim, every heading three levels lower).

###### 2. Theme mechanism

- `src/index.css`: add `@custom-variant dark (&:where(.dark, .dark *));` (Tailwind v4 class-based dark mode; the installed `tailwindcss` 4.3.5 supports `@custom-variant`).
- `index.html`: small inline script in `<head>`. It reads `localStorage.theme`; if empty, it uses `matchMedia('(prefers-color-scheme: dark)')`. It sets class `dark` on `<html>` before React renders, so the page does not flash the wrong theme. Wrapped in `try` (storage may be blocked).
- `src/theme.js`: `STORAGE_KEY = 'theme'`, `getInitialTheme()` (same rule as the script), `applyTheme(theme)` (toggles `dark` on `<html>` and sets `color-scheme`, so native controls such as the search clear button match), `saveTheme(theme)`.
- `src/components/ThemeToggle.jsx`: text button in the top-right corner. Text names the theme it switches to: «Темна тема» in the light theme, «Світла тема» in the dark theme. Click → `applyTheme` + `saveTheme`.
- The theme is saved only after a click. Without a saved choice, the system setting is read once at page load.

###### 3. Colours (Tailwind `dark:` classes)

- Page `main`: `bg-slate-100 dark:bg-[#0b1a33]`.
- Card: light unchanged; dark `dark:bg-transparent dark:shadow-none dark:ring-slate-700`, hover `dark:hover:ring-slate-500`.
- Primary text (title, names, search label, toggle text): `dark:text-sky-100`.
- Secondary text (generation/year, «Завантаження…», «Нічого не знайдено…», «Показано 20 з N…», «Немає зображення»): `dark:text-sky-300/70`.
- Search field: `dark:bg-transparent dark:border-slate-500 dark:text-sky-100 dark:placeholder:text-sky-300/50`; focus stays red in both themes.
- Spinner: red top in both themes; track `dark:border-slate-700`.
- Error box: `dark:bg-red-950 dark:text-red-200 dark:ring-red-800`.
- «Немає зображення» box: `dark:bg-white/5`.
- Toggle button: light white with `slate-300` border; dark transparent with `slate-500` border.
- Transition: `transition-colors duration-500` on the page, field, button and messages. Cards: `transition duration-500`, so the hover shadow also takes 500 ms.

Files: `src/App.jsx`, `src/components/PokemonCard.jsx`, `src/components/SearchInput.jsx`, new `src/components/ThemeToggle.jsx`, `src/theme.js`, `src/index.css`, `index.html`.

###### 4. Tests

- `src/theme.test.js`: saved theme wins; without one, system dark → `dark`, system light → `light`; `applyTheme` sets/removes the class; `saveTheme` writes `localStorage`.
- `src/App.test.jsx`: toggle shows «Темна тема» in the light theme; click → `<html>` gets `dark`, `localStorage.theme === 'dark'`, text becomes «Світла тема»; second click returns to light. jsdom has no `matchMedia`, so tests stub it.

##### Verification

1. `npm run test`, `npm run lint`, `npm run build` — no errors.
2. Chrome, `http://localhost:5173/`, new tab:
   - Screenshot in the light theme; read computed colours (page, card, text, border) and compare with answers 1–2.
   - Click the toggle → screenshot; compare computed colours with answers 3–5, 7; check the toggle text.
   - Focus the search field in both themes → ring is red (answer 6).
   - Read `transition-duration` on the page → `0.5s` (answer 10).
   - Reload → theme stays dark, `localStorage.theme` is `dark`. Click back to light, reload → stays light.
   - Read the console; report errors and warnings.
3. Not checked in the browser (report): first visit with system dark theme (needs an OS setting change); dark error box (needs offline mode) — covered by tests and class review only.

No commit unless the user asks.

### Code review

None

### After review

None

### Browser check

- Відкрив `http://localhost:5173/` у новій вкладці Chrome і зробив скриншот — сторінка вже в темній темі, бо в `localStorage.theme` було `dark` до моїх кліків; фон `rgb(11, 26, 51)`, картки прозорі з рамкою slate-700, заголовок і назви sky-100, рік sky-300 з прозорістю 0.7, кнопка «Світла тема» вгорі праворуч.
- Прочитав стилі поля пошуку в темній темі — фон прозорий, рамка slate-500, текст і підпис sky-100, `color-scheme: dark`, `transition-duration` сторінки і картки `0.5s`.
- Клікнув у поле пошуку в темній темі — поле у фокусі, кільце red-200; на збільшеному скриншоті видно червону рамку.
- Клікнув «Світла тема» — фон сторінки slate-100, картка біла з рамкою slate-200 і тінню, поле біле, кнопка «Темна тема», `localStorage.theme` = `light`.
- Клікнув у поле пошуку у світлій темі і зачекав 1 с — рамка red-400, кільце red-200.
- Перезавантажив сторінку — тема лишилася світлою, кнопка «Темна тема», `localStorage.theme` = `light`.
- Клікнув «Темна тема» скриптом і заміряв фон — через 150 мс проміжний колір, через 850 мс `rgb(11, 26, 51)`; `localStorage.theme` = `dark`.
- Клікнув у поле пошуку в темній темі і зачекав 1 с — рамка red-400, кільце red-200.
- Перезавантажив сторінку і зробив скриншот — тема лишилася темною, кнопка «Світла тема» з рамкою slate-500.
- Прочитав консоль — помилок і попереджень немає; є лише `[vite] connecting...`, `[vite] connected.` і підказка про React DevTools.
- Темний блок помилки, перший візит із темною темою системи, «Нічого не знайдено» і «Показано 20 з N» у темній темі, спінер, заглушку «Немає зображення» і ефекти наведення в браузері не перевіряв.

## Feature 4

### Prompt

Додай модальне вікно, яке містить детальну інформацію про покемона.
Дані бери з PokeAPI.
Готово, коли:
• Клік на картку відкриває модальне вікно з докладнішими даними про покемона.
• Вікно містить таку інформацію про покемона: 1. Фото 2. Назва 3. Номер 4. Покоління 5. Рік 6. Тип 7. Зріст 8. Вага 9. Базові характеристики – цифри та графічні діаграми: 1) Здоров'я 2) Атака 3) Захист 4) Спец. атака 5) Спец. захист 6) Швидкість 10. Еволюція: 1) Імена 2) Зображення 3) Зв’язок між «ланками» (стрілки)
• Назви покемонів написані англійською мовою, усі інші написи – українською.
• У вікні немає undefined, null і порожніх полів.
• Вікно закривається кнопкою, клавішею Esc і кліком поза ним.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Pokémon details modal (Feature 4)

##### Context

Cards show only an image, a name, a generation and a year. The user wants a click on a card to open a modal with more data from PokeAPI. The modal closes with a button, with Esc and with a click outside it. The modal must never show `undefined`, `null` or an empty field.

Answers from the user:

- Details: types, height, weight, base stats (besides the large image, name, number, generation and year).
- Evolution chain: yes, names + images.
- Type and stat names: Ukrainian via a fixed table; unknown names fall back to the API name.

##### Steps

###### 1. NOTES.md

Add a `## Feature 4` section after Feature 3 with `### Prompt` (prompt verbatim), `### Plan changes` (in Ukrainian, or `None`), `### Plan` (this plan verbatim, every heading three levels lower).

###### 2. Data layer — `src/api/pokemon.js`

Reuse `getJson`, `API_BASE`, `getGeneration`.

- `fetchPokemonFullDetails(id, signal)`:
  1. `GET /pokemon/{id}` → image (same rule as the card), name, id, `types[].type.name`, `height` (dm → m), `weight` (hg → kg), `stats[]` (`stat.name`, `base_stat`).
  2. `GET` species URL → generation/year, `evolution_chain.url`.
  3. `GET` evolution chain → stages: array of stages, each stage an array of species (handles branches such as eevee).
  4. For each species in the chain, in parallel: `GET /pokemon/{speciesId}` (the default form has the species id; the id is taken from the species URL in the chain) → image.
  - Returns only filled fields: `{ id, name, image, generation, year, types, height, weight, stats, evolution }`. A field with no value is `null` and the UI hides it.
- Any failed request throws; the modal shows an error.

`src/data/labels.js`: Ukrainian names for 18 types (`grass` → «Трав'яний», `poison` → «Отруйний», …) and 6 stats (`hp` → «Здоров'я», `attack` → «Атака», `defense` → «Захист», `special-attack` → «Спец. атака», `special-defense` → «Спец. захист», `speed` → «Швидкість»). `typeLabel(name)`, `statLabel(name)` fall back to the API name.

###### 3. UI

- `src/components/PokemonCard.jsx`: card content becomes a `<button>` (keyboard and screen readers), `onSelect(pokemon)` on click. Look unchanged; focus ring red.
- `src/App.jsx`: `selected` state; render `<PokemonModal>` when a card is selected. Works for the catalog and for search results.
- `src/components/PokemonModal.jsx` (custom, not `<dialog>`, so the behaviour is the same in browsers and jsdom):
  - Fixed overlay `bg-black/50` (`dark:bg-black/70`); panel `role="dialog"`, `aria-modal="true"`, `aria-labelledby` = name.
  - Closes with: button «Закрити» (top right, `aria-label`), Esc (`keydown` on `document`), click on the overlay (only when the click target is the overlay itself, not the panel).
  - On open: focus the close button, lock page scroll. On close: return focus to the card.
  - Loads details with `fetchPokemonFullDetails` + `AbortController`. Shows the spinner «Завантаження…» and the error «Не вдалося завантажити дані покемона. Спробуйте пізніше.». Name, number and image from the card show at once.
  - Sections: large image; name and `#001`; «Покоління I · 1996»; type badges; «Зріст 0.7 м», «Вага 6.9 кг»; base stats: label, number, bar (width = value / 255); «Еволюція»: stages left to right with arrows, branches stacked, each item = small image + name; current Pokémon highlighted. A chain with one member shows «Не еволюціонує».
  - Rule: a row renders only if its value is present; no image → the grey «Немає зображення» box (as on cards).
  - Colours follow Feature 3: light — white panel, slate text; dark — `#0b1a33` panel, `slate-700` border, `sky-100` / `sky-300/70` text, red accent, `transition-colors duration-500`.

###### 4. Tests

- `src/api/pokemon.test.js`: details mapping and unit conversion; chain flattening for a straight chain, a branched chain and a single member; failed request throws.
- `src/data/labels.test.js`: known names translate; unknown fall back.
- `src/components/PokemonModal.test.jsx` (or `App.test.jsx`): click on a card opens the dialog with details; closes by the button, by Esc, by an overlay click; a click inside the panel does not close it; dialog text never contains `undefined` or `null`; error state.

##### Verification

1. `npm run test`, `npm run lint`, `npm run build` — no errors.
2. Chrome, `http://localhost:5173/`, new tab:
   - Click the bulbasaur card → screenshot; check types, height, weight, 6 stats, chain bulbasaur → ivysaur → venusaur with images; script: dialog text has no `undefined` / `null`, no empty rows.
   - Close with the button, reopen, close with Esc, reopen, click outside → closed each time; click inside → stays open.
   - Search `eevee` → open → branched chain; search `tauros` → «Не еволюціонує»; search `venusaur-mega` → form opens without errors.
   - Dark theme: open the modal, screenshot, check panel colours.
   - Read the console; report errors and warnings.
3. Report what was not checked (for example the modal error state, if it needs offline mode).

No commit unless the user asks.

### Code review

None

### After review

None

### Browser check

- Відкрив `http://localhost:5173/` у новій вкладці Chrome — тема світла, у `localStorage.theme` = `light`.
- Клікнув картку bulbasaur і зробив скриншот — вікно відкрилося, але воно вище за екран (780 px проти 695 px), і верх панелі з кнопкою «×» був обрізаний; після цього замінив `items-center` на `m-auto` у `PokemonModal.jsx`.
- Після оновлення сторінки через HMR прочитав розміри — верх панелі на 16 px, кнопка «×» на 28 px від верху, overlay прокручується.
- Прочитав текст вікна bulbasaur скриптом — «#001 · Покоління I · 1996», «Трав'яний», «Отруйний», «0.7 м», «6.9 кг», 6 характеристик, ланцюжок Bulbasaur → Ivysaur → Venusaur; `undefined`, `null`, `NaN` і порожніх полів немає; усі 4 картинки завантажилися; фокус на кнопці «Закрити»; прокрутка сторінки вимкнена.
- Прокрутив вікно вниз і зробив скриншот — видно ланцюжок еволюції з картинками, bulbasaur виділено червоною рамкою.
- Клікнув усередині вікна на області характеристик — вікно лишилося відкритим.
- Клікнув кнопку «×» — вікно закрилося, фокус повернувся на картку bulbasaur, прокрутка сторінки відновилася.
- Клікнув картку bulbasaur і натиснув Esc — вікно відкрилося, потім закрилося.
- Клікнув картку bulbasaur, потім клікнув по темному фону поза вікном — вікно відкрилося, потім закрилося.
- Ввів `eevee` у пошук, клікнув картку eevee, прокрутив вікно і зробив скриншот — ланцюжок має 2 етапи: Eevee і 8 гілок (Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon, Sylveon) одна під одною; тип «Нормальний», «0.3 м»; битих картинок, `undefined` і `null` немає; потім натиснув Esc.
- Ввів `tauros`, клікнув картку tauros — «#128 · Покоління I · 1996», «Нормальний», «1.4 м», «88.4 кг», 6 характеристик, «Не еволюціонує»; `undefined` і `null` немає; потім натиснув Esc.
- Ввів `venusaur-mega`, клікнув картку — «#10033 · Покоління I · 1996», «Трав'яний», «Отруйний», «2.4 м», «155.5 кг», 6 характеристик, ланцюжок Bulbasaur → Ivysaur → Venusaur з виділеним Venusaur; `undefined` і `null` немає; потім натиснув Esc.
- Клікнув «Темна тема», клікнув картку venusaur-mega і зробив скриншот — панель `rgb(11, 26, 51)` з рамкою slate-700, фон за вікном чорний з прозорістю 0.7, назва і типи sky-100, номер sky-300 з прозорістю 0.7, смужки червоні; потім натиснув Esc і клікнув «Світла тема».
- Прочитав консоль — помилок і попереджень немає; є лише `[vite] connecting...`, `[vite] connected.`, підказка про React DevTools і два `[vite] hot updated`.
- Спінер і помилку всередині вікна, заглушку «Немає зображення» у вікні і переміщення фокусу клавішею Tab у браузері не перевіряв.
