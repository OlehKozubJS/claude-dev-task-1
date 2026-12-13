import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { API_BASE, INDEX_URL, clearPokemonIndexCache } from './api/pokemon.js'

const COUNT = 20
// The first 20 names are the catalog; the rest are reachable only by search.
const NAMES = [
  ...Array.from({ length: COUNT }, (_, i) => `poke${i + 1}`),
  'bulbasaur',
  'ivysaur',
  'venusaur',
  'pikachu',
]

function jsonResponse(body) {
  return Promise.resolve({ ok: true, json: () => Promise.resolve(body) })
}

function indexItems(names) {
  return names.map((name, i) => ({ name, url: `${API_BASE}/pokemon/${i + 1}/` }))
}

function mockPokeApi({ indexFails = false } = {}) {
  return vi.fn((url) => {
    if (url === `${API_BASE}/pokemon?limit=${COUNT}`) {
      return jsonResponse({ results: indexItems(NAMES.slice(0, COUNT)) })
    }
    if (url === INDEX_URL) {
      if (indexFails) return Promise.resolve({ ok: false, status: 500 })
      return jsonResponse({ results: indexItems(NAMES) })
    }
    const pokemonMatch = url.match(/\/pokemon\/(\d+)\/$/)
    if (pokemonMatch) {
      const id = Number(pokemonMatch[1])
      return jsonResponse({
        id,
        name: NAMES[id - 1],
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
    clearPokemonIndexCache()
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

describe('App search', () => {
  afterEach(() => {
    clearPokemonIndexCache()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  async function renderLoaded(options) {
    vi.stubGlobal('fetch', mockPokeApi(options))
    render(<App />)
    await screen.findAllByTestId('pokemon-card')
    return screen.getByLabelText("Пошук за ім'ям")
  }

  function cardNames() {
    return screen
      .getAllByTestId('pokemon-card')
      .map((card) => within(card).getByRole('heading').textContent)
  }

  it('shows the search field', async () => {
    const input = await renderLoaded()
    expect(input).toHaveAttribute('type', 'search')
  })

  it('leaves only cards that match the query, in any case', async () => {
    const input = await renderLoaded()
    fireEvent.change(input, { target: { value: '  SAUR ' } })

    await screen.findByRole('heading', { name: 'ivysaur' })
    expect(cardNames()).toEqual(['bulbasaur', 'ivysaur', 'venusaur'])
  })

  it('finds a Pokémon outside the first 20', async () => {
    const input = await renderLoaded()
    fireEvent.change(input, { target: { value: 'pika' } })

    await screen.findByRole('heading', { name: 'pikachu' })
    expect(cardNames()).toEqual(['pikachu'])
  })

  it('shows a message when nothing is found', async () => {
    const input = await renderLoaded()
    fireEvent.change(input, { target: { value: 'zzzz' } })

    expect(
      await screen.findByText('Нічого не знайдено за запитом «zzzz».'),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('pokemon-card')).not.toBeInTheDocument()
  })

  it('shows the first 20 cards again when the field is cleared', async () => {
    const input = await renderLoaded()
    fireEvent.change(input, { target: { value: 'pika' } })
    await screen.findByRole('heading', { name: 'pikachu' })

    fireEvent.change(input, { target: { value: '' } })
    await screen.findByRole('heading', { name: 'poke1' })
    expect(screen.getAllByTestId('pokemon-card')).toHaveLength(COUNT)
  })

  it('shows an error message when the search request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const input = await renderLoaded({ indexFails: true })
    fireEvent.change(input, { target: { value: 'pika' } })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося завантажити покемонів',
    )
  })
})

describe('App theme toggle', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.style.colorScheme = ''
    vi.unstubAllGlobals()
  })

  it('switches between light and dark and saves the choice', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })))
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)

    const toggle = screen.getByRole('button', { name: 'Темна тема' })
    expect(document.documentElement).not.toHaveClass('dark')

    fireEvent.click(toggle)
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(toggle).toHaveTextContent('Світла тема')

    fireEvent.click(toggle)
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')
    expect(toggle).toHaveTextContent('Темна тема')
  })

  it('starts with the saved theme', () => {
    localStorage.setItem('theme', 'dark')
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)

    expect(screen.getByRole('button', { name: 'Світла тема' })).toBeInTheDocument()
  })
})

describe('App details modal', () => {
  afterEach(() => {
    clearPokemonIndexCache()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('opens the modal on a card click and returns focus to the card on close', async () => {
    vi.stubGlobal('fetch', mockPokeApi())
    render(<App />)
    const cards = await screen.findAllByTestId('pokemon-card')
    const cardButton = within(cards[2]).getByRole('button')

    fireEvent.click(cardButton)
    expect(screen.getByRole('dialog', { name: 'poke3' })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(cardButton).toHaveFocus()
  })
})
