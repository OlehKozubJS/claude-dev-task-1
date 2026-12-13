import { useEffect, useId, useRef, useState } from 'react'
import { fetchPokemonFullDetails } from '../api/pokemon.js'
import { statLabel, typeLabel } from '../data/labels.js'
import PokemonImage from './PokemonImage.jsx'

const MAX_STAT = 255

function formatNumber(id) {
  return `#${String(id).padStart(3, '0')}`
}

function SectionTitle({ children }) {
  return (
    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 transition-colors duration-500 dark:text-sky-300/70">
      {children}
    </h3>
  )
}

function Types({ types }) {
  return (
    <ul className="flex flex-wrap justify-center gap-2">
      {types.map((type) => (
        <li
          key={type}
          className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 ring-1 ring-slate-200 transition-colors duration-500 dark:bg-transparent dark:text-sky-100 dark:ring-slate-600"
        >
          {typeLabel(type)}
        </li>
      ))}
    </ul>
  )
}

function Measures({ height, weight }) {
  if (height == null && weight == null) return null
  return (
    <dl className="flex justify-center gap-8 text-center">
      {height != null && (
        <div>
          <dt className="text-sm text-slate-500 dark:text-sky-300/70">Зріст</dt>
          <dd className="text-lg font-semibold text-slate-800 dark:text-sky-100">
            {height} м
          </dd>
        </div>
      )}
      {weight != null && (
        <div>
          <dt className="text-sm text-slate-500 dark:text-sky-300/70">Вага</dt>
          <dd className="text-lg font-semibold text-slate-800 dark:text-sky-100">
            {weight} кг
          </dd>
        </div>
      )}
    </dl>
  )
}

function Stats({ stats }) {
  return (
    <section>
      <SectionTitle>Базові характеристики</SectionTitle>
      <dl className="space-y-2">
        {stats.map((stat) => (
          <div key={stat.name} className="grid grid-cols-[8rem_2.5rem_1fr] items-center gap-2">
            <dt className="text-sm text-slate-600 dark:text-sky-300/70">
              {statLabel(stat.name)}
            </dt>
            <dd className="text-right text-sm font-semibold text-slate-800 dark:text-sky-100">
              {stat.value}
            </dd>
            <dd
              className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-red-500"
                style={{ width: `${Math.min(100, (stat.value / MAX_STAT) * 100)}%` }}
              />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Evolution({ stages, currentSpecies }) {
  const single = stages.length === 1 && stages[0].length === 1
  return (
    <section>
      <SectionTitle>Еволюція</SectionTitle>
      {single ? (
        <p className="text-center text-sm text-slate-600 dark:text-sky-300/70">
          Не еволюціонує
        </p>
      ) : (
        <ol className="flex flex-wrap items-center justify-center gap-2">
          {stages.map((stage, index) => (
            <li key={index} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-xl text-slate-400 dark:text-sky-300/70">
                  →
                </span>
              )}
              <ul className="flex flex-col gap-2">
                {stage.map((member) => {
                  const current = member.name === currentSpecies
                  return (
                    <li
                      key={member.name}
                      aria-current={current ? 'true' : undefined}
                      className={`flex flex-col items-center rounded-xl p-2 ring-1 transition-colors duration-500 ${
                        current
                          ? 'ring-red-400'
                          : 'ring-slate-200 dark:ring-slate-700'
                      }`}
                    >
                      <PokemonImage
                        src={member.image}
                        alt={member.name}
                        className="h-16 w-16"
                      />
                      <span className="text-xs capitalize text-slate-700 dark:text-sky-100">
                        {member.name}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export default function PokemonModal({ pokemon, onClose }) {
  const titleId = useId()
  const closeButtonRef = useRef(null)
  const [state, setState] = useState({ id: null, status: 'loading' })
  const details = state.id === pokemon.id ? state : { status: 'loading' }

  useEffect(() => {
    const controller = new AbortController()
    fetchPokemonFullDetails(pokemon.id, controller.signal)
      .then((data) => setState({ id: pokemon.id, status: 'success', data }))
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error(error)
        setState({ id: pokemon.id, status: 'error' })
      })
    return () => controller.abort()
  }, [pokemon.id])

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const data = details.status === 'success' ? details.data : null
  const image = data?.image ?? pokemon.image
  const generation = data ? data.generation : pokemon.generation
  const year = data ? data.year : pokemon.year

  return (
    <div
      data-testid="modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex overflow-y-auto bg-black/50 p-4 dark:bg-black/70"
    >
      {/* m-auto centres the panel but, unlike items-center, keeps its top reachable when it is taller than the screen. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative m-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200 transition-colors duration-500 dark:bg-[#0b1a33] dark:shadow-none dark:ring-slate-700"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-slate-500 transition-colors duration-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 dark:text-sky-100 dark:hover:bg-white/10"
        >
          ×
        </button>

        <div className="flex flex-col items-center gap-1 text-center">
          <PokemonImage
            src={image}
            alt={pokemon.name}
            loading="eager"
            className="h-48 w-48"
          />
          <h2
            id={titleId}
            className="text-2xl font-bold capitalize text-slate-900 transition-colors duration-500 dark:text-sky-100"
          >
            {pokemon.name}
          </h2>
          <p className="text-sm text-slate-500 transition-colors duration-500 dark:text-sky-300/70">
            {formatNumber(pokemon.id)}
            {generation ? ` · Покоління ${generation}` : ''}
            {year ? ` · ${year}` : ''}
          </p>
        </div>

        {details.status === 'loading' && (
          <div
            role="status"
            className="flex flex-col items-center gap-3 py-10 text-slate-600 dark:text-sky-300/70"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-red-500 dark:border-slate-700 dark:border-t-red-500" />
            <span>Завантаження…</span>
          </div>
        )}

        {details.status === 'error' && (
          <p
            role="alert"
            className="mt-6 rounded-lg bg-red-50 p-4 text-center text-red-700 ring-1 ring-red-200 transition-colors duration-500 dark:bg-red-950 dark:text-red-200 dark:ring-red-800"
          >
            Не вдалося завантажити дані покемона. Спробуйте пізніше.
          </p>
        )}

        {data && (
          <div className="mt-5 space-y-6">
            {data.types && <Types types={data.types} />}
            <Measures height={data.height} weight={data.weight} />
            {data.stats && <Stats stats={data.stats} />}
            {data.evolution && (
              <Evolution stages={data.evolution} currentSpecies={data.speciesName} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
