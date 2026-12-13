import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  API_BASE,
  INDEX_URL,
  clearPokemonIndexCache,
  searchPokemon,
} from './pokemon.js'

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
