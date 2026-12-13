export default function SearchInput({ value, onChange }) {
  return (
    <div className="mx-auto mb-8 max-w-md">
      <label
        htmlFor="pokemon-search"
        className="mb-1 block text-sm font-medium text-slate-700 transition-colors duration-500 dark:text-sky-100"
      >
        Пошук за ім'ям
      </label>
      <input
        id="pokemon-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Наприклад, pikachu"
        autoComplete="off"
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 shadow-sm outline-none transition-colors duration-500 focus:border-red-400 focus:ring-2 focus:ring-red-200 dark:border-slate-500 dark:bg-transparent dark:text-sky-100 dark:shadow-none dark:placeholder:text-sky-300/50 dark:focus:border-red-400"
      />
    </div>
  )
}
