import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PokemonModal from './PokemonModal.jsx'
import { TAUROS_CHAIN, mockDetailsApi } from '../test/pokeApiFixtures.js'

const BULBASAUR = {
  id: 1,
  name: 'bulbasaur',
  image: 'https://img/1.png',
  generation: 'I',
  year: 1996,
}

function renderModal(apiOptions, pokemon = BULBASAUR) {
  vi.stubGlobal('fetch', mockDetailsApi(apiOptions))
  const onClose = vi.fn()
  render(<PokemonModal pokemon={pokemon} onClose={onClose} />)
  return onClose
}

describe('PokemonModal', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows the details from PokeAPI', async () => {
    renderModal()
    const dialog = screen.getByRole('dialog', { name: 'bulbasaur' })

    expect(within(dialog).getByRole('status')).toHaveTextContent('Завантаження…')
    await within(dialog).findByText("Трав'яний")

    expect(dialog).toHaveTextContent('#001 · Покоління I · 1996')
    expect(within(dialog).getByText('Отруйний')).toBeInTheDocument()
    expect(within(dialog).getByText('0.7 м')).toBeInTheDocument()
    expect(within(dialog).getByText('6.9 кг')).toBeInTheDocument()
    for (const label of ["Здоров'я", 'Атака', 'Захист', 'Спец. атака', 'Спец. захист', 'Швидкість']) {
      expect(within(dialog).getByText(label)).toBeInTheDocument()
    }
    expect(within(dialog).getByText('Еволюція')).toBeInTheDocument()
    expect(within(dialog).getByRole('img', { name: 'venusaur' })).toHaveAttribute(
      'src',
      'https://img/3.png',
    )
    expect(dialog.textContent).not.toMatch(/undefined|null|NaN/)
  })

  it('hides rows without data and shows no undefined or null', async () => {
    renderModal({ pokemon: { 1: { height: null, weight: 0, types: [] } } })
    const dialog = screen.getByRole('dialog')
    await within(dialog).findByText('Атака')

    expect(within(dialog).queryByText('Зріст')).not.toBeInTheDocument()
    expect(within(dialog).queryByText('Вага')).not.toBeInTheDocument()
    expect(within(dialog).queryByText("Трав'яний")).not.toBeInTheDocument()
    expect(dialog.textContent).not.toMatch(/undefined|null|NaN/)
  })

  it('says the Pokémon does not evolve when the chain has one member', async () => {
    renderModal({ chain: TAUROS_CHAIN }, { ...BULBASAUR, id: 128, name: 'tauros' })
    expect(await screen.findByText('Не еволюціонує')).toBeInTheDocument()
  })

  it('closes with the close button', () => {
    const onClose = renderModal()
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes with Esc', () => {
    const onClose = renderModal()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes on a click outside the panel, not inside it', () => {
    const onClose = renderModal()
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('modal-overlay'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('focuses the close button when it opens', () => {
    renderModal()
    expect(screen.getByRole('button', { name: 'Закрити' })).toHaveFocus()
  })

  it('shows an error when a request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderModal({ failOn: '/evolution-chain/' })
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося завантажити дані покемона',
    )
  })
})
