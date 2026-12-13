export default function PokemonCard({ pokemon, onSelect }) {
  const { name, image, generation, year } = pokemon

  return (
    <li
      data-testid="pokemon-card"
      className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-500 hover:shadow-md dark:bg-transparent dark:shadow-none dark:ring-slate-700 dark:hover:shadow-none dark:hover:ring-slate-500"
    >
      <button
        type="button"
        onClick={(event) => onSelect?.(pokemon, event.currentTarget)}
        className="flex w-full cursor-pointer flex-col items-center rounded-2xl p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
      >
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            width="160"
            height="160"
            className="h-32 w-32 object-contain sm:h-40 sm:w-40"
          />
        ) : (
          <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-slate-100 text-center text-xs text-slate-400 transition-colors duration-500 sm:h-40 sm:w-40 dark:bg-white/5 dark:text-sky-300/70">
            Немає зображення
          </div>
        )}
        <h2 className="mt-3 text-lg font-semibold capitalize text-slate-800 transition-colors duration-500 dark:text-sky-100">
          {name}
        </h2>
        <p className="text-sm text-slate-500 transition-colors duration-500 dark:text-sky-300/70">
          {generation ? `Покоління ${generation} · ` : ''}
          {year ?? 'Рік невідомий'}
        </p>
      </button>
    </li>
  )
}
