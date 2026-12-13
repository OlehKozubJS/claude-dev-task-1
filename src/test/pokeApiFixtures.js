import { vi } from 'vitest'
import { API_BASE } from '../api/pokemon.js'

export function jsonResponse(body) {
  return Promise.resolve({ ok: true, json: () => Promise.resolve(body) })
}

const speciesUrl = (id) => `${API_BASE}/pokemon-species/${id}/`

export const BULBASAUR_CHAIN = {
  chain: {
    species: { name: 'bulbasaur', url: speciesUrl(1) },
    evolves_to: [
      {
        species: { name: 'ivysaur', url: speciesUrl(2) },
        evolves_to: [
          { species: { name: 'venusaur', url: speciesUrl(3) }, evolves_to: [] },
        ],
      },
    ],
  },
}

export const EEVEE_CHAIN = {
  chain: {
    species: { name: 'eevee', url: speciesUrl(133) },
    evolves_to: [
      { species: { name: 'vaporeon', url: speciesUrl(134) }, evolves_to: [] },
      { species: { name: 'jolteon', url: speciesUrl(135) }, evolves_to: [] },
    ],
  },
}

export const TAUROS_CHAIN = {
  chain: { species: { name: 'tauros', url: speciesUrl(128) }, evolves_to: [] },
}

const NAMES = { 1: 'bulbasaur', 2: 'ivysaur', 3: 'venusaur', 128: 'tauros' }

export function pokemonBody(id, overrides = {}) {
  return {
    id,
    name: NAMES[id] ?? `poke${id}`,
    height: 7,
    weight: 69,
    species: { url: speciesUrl(id) },
    sprites: {
      front_default: null,
      other: { 'official-artwork': { front_default: `https://img/${id}.png` } },
    },
    types: [{ type: { name: 'grass' } }, { type: { name: 'poison' } }],
    stats: [
      { base_stat: 45, stat: { name: 'hp' } },
      { base_stat: 49, stat: { name: 'attack' } },
      { base_stat: 49, stat: { name: 'defense' } },
      { base_stat: 65, stat: { name: 'special-attack' } },
      { base_stat: 65, stat: { name: 'special-defense' } },
      { base_stat: 45, stat: { name: 'speed' } },
    ],
    ...overrides,
  }
}

// Mock fetch for the details of one Pokémon and its evolution chain.
export function mockDetailsApi({ chain = BULBASAUR_CHAIN, pokemon = {}, failOn } = {}) {
  return vi.fn((url) => {
    if (failOn && url.includes(failOn)) {
      return Promise.resolve({ ok: false, status: 500 })
    }
    const pokemonMatch = url.match(/\/pokemon\/(\d+)\/$/)
    if (pokemonMatch) {
      const id = Number(pokemonMatch[1])
      return jsonResponse(pokemonBody(id, pokemon[id]))
    }
    const speciesMatch = url.match(/\/pokemon-species\/(\d+)\/$/)
    if (speciesMatch) {
      return jsonResponse({
        name: NAMES[Number(speciesMatch[1])] ?? 'unknown',
        generation: { name: 'generation-i' },
        evolution_chain: { url: `${API_BASE}/evolution-chain/1/` },
      })
    }
    if (url.includes('/evolution-chain/')) return jsonResponse(chain)
    return Promise.reject(new Error(`Unexpected URL ${url}`))
  })
}
