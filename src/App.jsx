import { useEffect, useState } from 'react'
import { fetchPokemonList } from './api/pokemon.js'
import PokemonCard from './components/PokemonCard.jsx'

const POKEMON_COUNT = 20

export default function App() {
  const [status, setStatus] = useState('loading')
  const [pokemon, setPokemon] = useState([])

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

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-center text-3xl font-bold text-slate-900">
          Покедекс
        </h1>

        {status === 'loading' && (
          <div
            role="status"
            className="flex flex-col items-center gap-3 py-16 text-slate-600"
          >
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-red-500" />
            <span>Завантаження…</span>
          </div>
        )}

        {status === 'error' && (
          <p
            role="alert"
            className="mx-auto max-w-md rounded-lg bg-red-50 p-4 text-center text-red-700 ring-1 ring-red-200"
          >
            Не вдалося завантажити покемонів. Спробуйте пізніше.
          </p>
        )}

        {status === 'success' && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pokemon.map((item) => (
              <PokemonCard key={item.id} pokemon={item} />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
