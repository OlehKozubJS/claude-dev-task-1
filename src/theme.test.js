import { afterEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY, applyTheme, getInitialTheme, saveTheme } from './theme.js'

function stubSystemDark(matches) {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches })))
}

describe('theme', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.style.colorScheme = ''
    vi.unstubAllGlobals()
  })

  it('uses the saved theme over the system setting', () => {
    stubSystemDark(true)
    localStorage.setItem(STORAGE_KEY, 'light')
    expect(getInitialTheme()).toBe('light')
  })

  it('follows the system setting when nothing is saved', () => {
    stubSystemDark(true)
    expect(getInitialTheme()).toBe('dark')
    stubSystemDark(false)
    expect(getInitialTheme()).toBe('light')
  })

  it('ignores an unknown saved value', () => {
    stubSystemDark(true)
    localStorage.setItem(STORAGE_KEY, 'blue')
    expect(getInitialTheme()).toBe('dark')
  })

  it('applyTheme sets and removes the dark class and color-scheme', () => {
    applyTheme('dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')

    applyTheme('light')
    expect(document.documentElement).not.toHaveClass('dark')
    expect(document.documentElement.style.colorScheme).toBe('light')
  })

  it('saveTheme writes the theme to localStorage', () => {
    saveTheme('dark')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark')
  })
})
