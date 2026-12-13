import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { API_BASE } from './api/pokemon.js'

const COUNT = 20

function jsonResponse(body) {
  return Promise.resolve({ ok: true, json: () => Promise.resolve(body) })
}

function mockPokeApi() {
  return vi.fn((url) => {
    if (url === `${API_BASE}/pokemon?limit=${COUNT}`) {
      return jsonResponse({
        results: Array.from({ length: COUNT }, (_, i) => ({
          name: `poke${i + 1}`,
          url: `${API_BASE}/pokemon/${i + 1}/`,
        })),
      })
    }
    const pokemonMatch = url.match(/\/pokemon\/(\d+)\/$/)
    if (pokemonMatch) {
      const id = Number(pokemonMatch[1])
      return jsonResponse({
        id,
        name: `poke${id}`,
        species: { url: `${API_BASE}/pokemon-species/${id}/` },
        sprites: {
          front_default: null,
          other: { 'official-artwork': { front_default: `https://img/${id}.png` } },
        },
      })
    }
    if (url.includes('/pokemon-species/')) {
      return jsonResponse({ generation: { name: 'generation-i' } })
    }
    return Promise.reject(new Error(`Unexpected URL ${url}`))
  })
}

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows a loading indicator while data loads', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
  })

  it('renders 20 cards with an image, a name and a year', async () => {
    vi.stubGlobal('fetch', mockPokeApi())
    render(<App />)

    const cards = await screen.findAllByTestId('pokemon-card')
    expect(cards).toHaveLength(COUNT)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    cards.forEach((card, i) => {
      const img = within(card).getByRole('img')
      expect(img).toHaveAttribute('src', `https://img/${i + 1}.png`)
      expect(within(card).getByRole('heading')).toHaveTextContent(`poke${i + 1}`)
      expect(card).toHaveTextContent('Покоління I · 1996')
    })
  })

  it('shows an error message when a response is not ok', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: false, status: 500, json: () => ({}) })),
    )
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося завантажити покемонів',
    )
    expect(screen.queryByTestId('pokemon-card')).not.toBeInTheDocument()
  })

  it('shows an error message when the network request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    render(<App />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
