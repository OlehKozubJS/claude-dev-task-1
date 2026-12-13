import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPokemonList, searchPokemon } from './api/pokemon.js'
import PokemonCard from './components/PokemonCard.jsx'
import PokemonModal from './components/PokemonModal.jsx'
import SearchInput from './components/SearchInput.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'

const POKEMON_COUNT = 20
const SEARCH_DELAY_MS = 300

function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

function Loading() {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 py-16 text-slate-600 transition-colors duration-500 dark:text-sky-300/70"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-red-500 dark:border-slate-700 dark:border-t-red-500" />
      <span>Завантаження…</span>
    </div>
  )
}

function LoadError() {
  return (
    <p
      role="alert"
      className="mx-auto max-w-md rounded-lg bg-red-50 p-4 text-center text-red-700 ring-1 ring-red-200 transition-colors duration-500 dark:bg-red-950 dark:text-red-200 dark:ring-red-800"
    >
      Не вдалося завантажити покемонів. Спробуйте пізніше.
    </p>
  )
}

function PokemonGrid({ pokemon, onSelect }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {pokemon.map((item) => (
        <PokemonCard key={item.id} pokemon={item} onSelect={onSelect} />
      ))}
    </ul>
  )
}

export default function App() {
  const [status, setStatus] = useState('loading')
  const [pokemon, setPokemon] = useState([])
  const [query, setQuery] = useState('')
  const searchQuery = useDebouncedValue(query.trim(), SEARCH_DELAY_MS)
  // Result of the last finished search, tagged with its query.
  const [search, setSearch] = useState({ query: '', status: 'idle' })
  const [selected, setSelected] = useState(null)
  const triggerRef = useRef(null)

  const openDetails = useCallback((item, trigger) => {
    triggerRef.current = trigger
    setSelected(item)
  }, [])

  const closeDetails = useCallback(() => {
    setSelected(null)
    triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonList(POKEMON_COUNT, controller.signal)
      .then((data) => {
        setPokemon(data)
        setStatus('success')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error(error)
        setStatus('error')
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!searchQuery) return
    const controller = new AbortController()

    searchPokemon(searchQuery, controller.signal, POKEMON_COUNT)
      .then(({ total, items }) => {
        setSearch({ query: searchQuery, status: 'success', total, items })
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error(error)
        setSearch({ query: searchQuery, status: 'error' })
      })

    return () => controller.abort()
  }, [searchQuery])

  function renderCatalog() {
    if (!searchQuery) {
      if (status === 'loading') return <Loading />
      if (status === 'error') return <LoadError />
      return <PokemonGrid pokemon={pokemon} onSelect={openDetails} />
    }

    if (search.query !== searchQuery) return <Loading />
    if (search.status === 'error') return <LoadError />

    if (search.total === 0) {
      return (
        <p
          role="status"
          className="py-16 text-center text-slate-600 transition-colors duration-500 dark:text-sky-300/70"
        >
          Нічого не знайдено за запитом «{searchQuery}».
        </p>
      )
    }

    return (
      <>
        {search.total > search.items.length && (
          <p className="mb-4 text-center text-sm text-slate-600 transition-colors duration-500 dark:text-sky-300/70">
            Показано {search.items.length} з {search.total}. Уточніть запит.
          </p>
        )}
        <PokemonGrid pokemon={search.items} onSelect={openDetails} />
      </>
    )
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 transition-colors duration-500 dark:bg-[#0b1a33]">
      <div className="mx-auto max-w-6xl">
        <div className="mb-2 flex justify-end">
          <ThemeToggle />
        </div>

        <h1 className="mb-6 text-center text-3xl font-bold text-slate-900 transition-colors duration-500 dark:text-sky-100">
          Покедекс
        </h1>

        <SearchInput value={query} onChange={setQuery} />

        {renderCatalog()}
      </div>

      {selected && (
        <PokemonModal pokemon={selected} onClose={closeDetails} />
      )}
    </main>
  )
}
