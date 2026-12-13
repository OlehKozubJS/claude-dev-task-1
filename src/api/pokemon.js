import { getGeneration } from '../data/generations.js'

export const API_BASE = 'https://pokeapi.co/api/v2'
export const INDEX_URL = `${API_BASE}/pokemon?limit=100000`

async function getJson(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${url}`)
  }
  return response.json()
}

async function fetchPokemonDetails(url, signal) {
  const pokemon = await getJson(url, signal)
  const species = await getJson(pokemon.species.url, signal)
  const generation = getGeneration(species.generation.name)

  return {
    id: pokemon.id,
    name: pokemon.name,
    image:
      pokemon.sprites.other?.['official-artwork']?.front_default ??
      pokemon.sprites.front_default,
    generation: generation?.label ?? null,
    year: generation?.year ?? null,
  }
}

export function fetchPokemonDetailsList(items, signal) {
  return Promise.all(
    items.map((item) => fetchPokemonDetails(item.url, signal)),
  )
}

export async function fetchPokemonList(limit = 20, signal) {
  const list = await getJson(`${API_BASE}/pokemon?limit=${limit}`, signal)
  return fetchPokemonDetailsList(list.results, signal)
}

let indexPromise = null

// The full name index is shared by all searches, so it is not tied to
// the signal of one search: aborting a search must not abort the index.
export function fetchPokemonIndex() {
  if (!indexPromise) {
    indexPromise = getJson(INDEX_URL)
      .then((data) => data.results)
      .catch((error) => {
        indexPromise = null
        throw error
      })
  }
  return indexPromise
}

export function clearPokemonIndexCache() {
  indexPromise = null
}

export async function searchPokemon(query, signal, max = 20) {
  const q = query.trim().toLowerCase()
  const index = await fetchPokemonIndex()
  signal?.throwIfAborted()

  const matches = index.filter((item) => item.name.includes(q))
  const items = await fetchPokemonDetailsList(matches.slice(0, max), signal)
  return { total: matches.length, items }
}
