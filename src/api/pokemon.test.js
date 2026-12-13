import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  API_BASE,
  INDEX_URL,
  clearPokemonIndexCache,
  fetchPokemonFullDetails,
  flattenEvolutionChain,
  searchPokemon,
} from './pokemon.js'
import {
  BULBASAUR_CHAIN,
  EEVEE_CHAIN,
  TAUROS_CHAIN,
  mockDetailsApi,
} from '../test/pokeApiFixtures.js'

function jsonResponse(body) {
  return Promise.resolve({ ok: true, json: () => Promise.resolve(body) })
}

function mockFetch(names, { indexFailures = 0 } = {}) {
  let failuresLeft = indexFailures
  return vi.fn((url) => {
    if (url === INDEX_URL) {
      if (failuresLeft > 0) {
        failuresLeft -= 1
        return Promise.resolve({ ok: false, status: 500 })
      }
      return jsonResponse({
        results: names.map((name, i) => ({
          name,
          url: `${API_BASE}/pokemon/${i + 1}/`,
        })),
      })
    }
    const match = url.match(/\/pokemon\/(\d+)\/$/)
    if (match) {
      const id = Number(match[1])
      return jsonResponse({
        id,
        name: names[id - 1],
        species: { url: `${API_BASE}/pokemon-species/${id}/` },
        sprites: { front_default: `https://img/${id}.png`, other: {} },
      })
    }
    if (url.includes('/pokemon-species/')) {
      return jsonResponse({ generation: { name: 'generation-i' } })
    }
    return Promise.reject(new Error(`Unexpected URL ${url}`))
  })
}

function indexCalls(fetchMock) {
  return fetchMock.mock.calls.filter(([url]) => url === INDEX_URL).length
}

describe('searchPokemon', () => {
  afterEach(() => {
    clearPokemonIndexCache()
    vi.unstubAllGlobals()
  })

  it('matches names that contain the query, in any case, ignoring outer spaces', async () => {
    vi.stubGlobal('fetch', mockFetch(['bulbasaur', 'charmander', 'venusaur']))

    const result = await searchPokemon('  SAUR ')

    expect(result.total).toBe(2)
    expect(result.items.map((p) => p.name)).toEqual(['bulbasaur', 'venusaur'])
    expect(result.items[0]).toMatchObject({ image: 'https://img/1.png', year: 1996 })
  })

  it('returns the total and details for at most `max` matches', async () => {
    const names = Array.from({ length: 30 }, (_, i) => `mon${i + 1}`)
    vi.stubGlobal('fetch', mockFetch(names))

    const result = await searchPokemon('mon', undefined, 20)

    expect(result.total).toBe(30)
    expect(result.items).toHaveLength(20)
  })

  it('loads the name index once for several searches', async () => {
    const fetchMock = mockFetch(['bulbasaur', 'pikachu'])
    vi.stubGlobal('fetch', fetchMock)

    await searchPokemon('bulba')
    await searchPokemon('pika')

    expect(indexCalls(fetchMock)).toBe(1)
  })

  it('retries the name index after a failed request', async () => {
    const fetchMock = mockFetch(['pikachu'], { indexFailures: 1 })
    vi.stubGlobal('fetch', fetchMock)

    await expect(searchPokemon('pika')).rejects.toThrow('Request failed: 500')
    const result = await searchPokemon('pika')

    expect(result.total).toBe(1)
    expect(indexCalls(fetchMock)).toBe(2)
  })
})

describe('flattenEvolutionChain', () => {
  it('turns a straight chain into one member per stage', () => {
    expect(flattenEvolutionChain(BULBASAUR_CHAIN.chain)).toEqual([
      [{ name: 'bulbasaur', speciesId: 1 }],
      [{ name: 'ivysaur', speciesId: 2 }],
      [{ name: 'venusaur', speciesId: 3 }],
    ])
  })

  it('keeps branches in the same stage', () => {
    expect(flattenEvolutionChain(EEVEE_CHAIN.chain)).toEqual([
      [{ name: 'eevee', speciesId: 133 }],
      [
        { name: 'vaporeon', speciesId: 134 },
        { name: 'jolteon', speciesId: 135 },
      ],
    ])
  })

  it('returns one stage for a Pokémon that does not evolve', () => {
    expect(flattenEvolutionChain(TAUROS_CHAIN.chain)).toEqual([
      [{ name: 'tauros', speciesId: 128 }],
    ])
  })
})

describe('fetchPokemonFullDetails', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('maps details, converts units and loads chain images', async () => {
    vi.stubGlobal('fetch', mockDetailsApi())

    const details = await fetchPokemonFullDetails(1)

    expect(details).toMatchObject({
      id: 1,
      name: 'bulbasaur',
      speciesName: 'bulbasaur',
      image: 'https://img/1.png',
      generation: 'I',
      year: 1996,
      types: ['grass', 'poison'],
      height: 0.7,
      weight: 6.9,
    })
    expect(details.stats).toHaveLength(6)
    expect(details.stats[0]).toEqual({ name: 'hp', value: 45 })
    expect(details.evolution.map((stage) => stage.map((m) => m.image))).toEqual([
      ['https://img/1.png'],
      ['https://img/2.png'],
      ['https://img/3.png'],
    ])
  })

  it('returns null for missing values', async () => {
    vi.stubGlobal(
      'fetch',
      mockDetailsApi({ pokemon: { 1: { height: 0, weight: null, types: [], stats: [] } } }),
    )

    const details = await fetchPokemonFullDetails(1)

    expect(details).toMatchObject({ height: null, weight: null, types: null, stats: null })
  })

  it('throws when a request fails', async () => {
    vi.stubGlobal('fetch', mockDetailsApi({ failOn: '/pokemon-species/' }))
    await expect(fetchPokemonFullDetails(1)).rejects.toThrow('Request failed: 500')
  })
})
