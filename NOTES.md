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
- Add `fetchPokemonIndex(signal)`: `getJson(\`${API_BASE}/pokemon?limit=100000\`)` → `results`. Cache the promise in the module, so the index loads once per page. If it fails, clear the cache so the next search retries.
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
