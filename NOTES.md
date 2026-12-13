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
