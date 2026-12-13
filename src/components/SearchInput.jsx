export default function SearchInput({ value, onChange }) {
  return (
    <div className="mx-auto mb-8 max-w-md">
      <label
        htmlFor="pokemon-search"
        className="mb-1 block text-sm font-medium text-slate-700"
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
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 shadow-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-200"
      />
    </div>
  )
}
