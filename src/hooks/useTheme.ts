import { useCallback, useEffect, useState } from 'react'
import type { ThemeMode } from '../lib/types'

const KEY = 'flatstock-theme'

function readStored(): ThemeMode {
  if (typeof localStorage === 'undefined') return 'system'
  const stored = localStorage.getItem(KEY)
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
}

function systemTheme(): 'light' | 'dark' {
  if (typeof matchMedia === 'undefined') return 'light'
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Applies the theme before paint through a data attribute on <html>, so there is no flash on reload. */
export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(readStored)
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => (readStored() === 'system' ? systemTheme() : (readStored() as 'light' | 'dark')))

  useEffect(() => {
    const next = mode === 'system' ? systemTheme() : mode
    setResolved(next)
    document.documentElement.dataset.theme = next
    localStorage.setItem(KEY, mode)
  }, [mode])

  useEffect(() => {
    if (mode !== 'system' || typeof matchMedia === 'undefined') return
    const media = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      const next = systemTheme()
      setResolved(next)
      document.documentElement.dataset.theme = next
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [mode])

  const toggle = useCallback(() => setMode((current) => (current === 'dark' ? 'light' : 'dark')), [])

  return { mode, resolved, setMode, toggle }
}
