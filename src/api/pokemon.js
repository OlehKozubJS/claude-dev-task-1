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

function pickImage(pokemon) {
  return (
    pokemon.sprites?.other?.['official-artwork']?.front_default ??
    pokemon.sprites?.front_default ??
    null
  )
}

async function fetchPokemonDetails(url, signal) {
  const pokemon = await getJson(url, signal)
  const species = await getJson(pokemon.species.url, signal)
  const generation = getGeneration(species.generation.name)

  return {
    id: pokemon.id,
    name: pokemon.name,
    image: pickImage(pokemon),
    generation: generation?.label ?? null,
    year: generation?.year ?? null,
  }
}

function speciesIdFromUrl(url) {
  const match = url.match(/\/pokemon-species\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

// Turns the evolution tree into stages: [[base], [stage 2...], [stage 3...]].
export function flattenEvolutionChain(chain) {
  const stages = []
  let level = [chain]
  while (level.length > 0) {
    stages.push(
      level.map((node) => ({
        name: node.species.name,
        speciesId: speciesIdFromUrl(node.species.url),
      })),
    )
    level = level.flatMap((node) => node.evolves_to ?? [])
  }
  return stages
}

function positiveOrNull(value, divisor) {
  return typeof value === 'number' && value > 0 ? value / divisor : null
}

function nonEmptyOrNull(list) {
  return list.length > 0 ? list : null
}

async function fetchEvolution(chainUrl, signal) {
  const data = await getJson(chainUrl, signal)
  const stages = flattenEvolutionChain(data.chain)
  return Promise.all(
    stages.map((stage) =>
      Promise.all(
        stage.map(async (member) => {
          if (member.speciesId == null) return { ...member, image: null }
          const pokemon = await getJson(
            `${API_BASE}/pokemon/${member.speciesId}/`,
            signal,
          )
          return { ...member, image: pickImage(pokemon) }
        }),
      ),
    ),
  )
}

export async function fetchPokemonFullDetails(id, signal) {
  const pokemon = await getJson(`${API_BASE}/pokemon/${id}/`, signal)
  const species = await getJson(pokemon.species.url, signal)
  const generation = getGeneration(species.generation?.name)
  const chainUrl = species.evolution_chain?.url
  const evolution = chainUrl ? await fetchEvolution(chainUrl, signal) : null

  return {
    id: pokemon.id,
    name: pokemon.name,
    speciesName: species.name,
    image: pickImage(pokemon),
    generation: generation?.label ?? null,
    year: generation?.year ?? null,
    types: nonEmptyOrNull(
      (pokemon.types ?? []).map((t) => t.type?.name).filter(Boolean),
    ),
    height: positiveOrNull(pokemon.height, 10),
    weight: positiveOrNull(pokemon.weight, 10),
    stats: nonEmptyOrNull(
      (pokemon.stats ?? [])
        .filter((s) => s.stat?.name && typeof s.base_stat === 'number')
        .map((s) => ({ name: s.stat.name, value: s.base_stat })),
    ),
    evolution: evolution && evolution.length > 0 ? evolution : null,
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
