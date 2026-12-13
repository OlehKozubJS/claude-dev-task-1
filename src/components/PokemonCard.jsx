export default function PokemonCard({ pokemon }) {
  const { name, image, generation, year } = pokemon

  return (
    <li
      data-testid="pokemon-card"
      className="flex flex-col items-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md"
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
        <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-slate-100 text-center text-xs text-slate-400 sm:h-40 sm:w-40">
          Немає зображення
        </div>
      )}
      <h2 className="mt-3 text-lg font-semibold capitalize text-slate-800">
        {name}
      </h2>
      <p className="text-sm text-slate-500">
        {generation ? `Покоління ${generation} · ` : ''}
        {year ?? 'Рік невідомий'}
      </p>
    </li>
  )
}
