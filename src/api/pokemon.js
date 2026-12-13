import { getGeneration } from '../data/generations.js'

export const API_BASE = 'https://pokeapi.co/api/v2'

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

export async function fetchPokemonList(limit = 20, signal) {
  const list = await getJson(`${API_BASE}/pokemon?limit=${limit}`, signal)
  return Promise.all(
    list.results.map((item) => fetchPokemonDetails(item.url, signal)),
  )
}
