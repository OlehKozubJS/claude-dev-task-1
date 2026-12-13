import { useState } from 'react'
import { applyTheme, getInitialTheme, saveTheme } from '../theme.js'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme)

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-500 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-200 dark:border-slate-500 dark:bg-transparent dark:text-sky-100 dark:shadow-none dark:hover:bg-white/5"
    >
      {theme === 'dark' ? 'Світла тема' : 'Темна тема'}
    </button>
  )
}
