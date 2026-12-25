import { useEffect, useRef, useState } from 'react'
import type { ThemeMode } from '../lib/types'
import { KeyboardIcon, MoonIcon, MoreIcon, RedoIcon, SearchIcon, SunIcon, UndoIcon } from './Icons'

interface TopBarProps {
  boardName: string
  onRenameBoard: (name: string) => void
  query: string
  onQueryChange: (query: string) => void
  canUndo: boolean
  canRedo: boolean
  undoLabel: string | null
  redoLabel: string | null
  onUndo: () => void
  onRedo: () => void
  theme: ThemeMode
  onToggleTheme: () => void
  onExport: () => void
  onImport: () => void
  onReset: () => void
  onShowShortcuts: () => void
}

const mod = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'

export function TopBar({
  boardName,
  onRenameBoard,
  query,
  onQueryChange,
  canUndo,
  canRedo,
  undoLabel,
  redoLabel,
  onUndo,
  onRedo,
  theme,
  onToggleTheme,
  onExport,
  onImport,
  onReset,
  onShowShortcuts,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [draftName, setDraftName] = useState(boardName)
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  useEffect(() => {
    const focusSearch = () => searchRef.current?.focus()
    window.addEventListener('flatstock:focus-search', focusSearch)
    return () => window.removeEventListener('flatstock:focus-search', focusSearch)
  }, [])

  const commitName = () => {
    setEditingName(false)
    onRenameBoard(draftName)
  }

  return (
    <header className="topbar">
      <div className="topbar__identity">
        <span className="mark" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
        <div className="topbar__names">
          <span className="wordmark">Flatstock</span>
          {editingName ? (
            <input
              className="board-name board-name--input"
              value={draftName}
              autoFocus
              aria-label="Board name"
              onChange={(event) => setDraftName(event.target.value)}
              onBlur={commitName}
              onKeyDown={(event) => {
                if (event.key === 'Enter') commitName()
                if (event.key === 'Escape') {
                  setDraftName(boardName)
                  setEditingName(false)
                }
              }}
            />
          ) : (
            <button
              type="button"
              className="board-name"
              onClick={() => {
                setDraftName(boardName)
                setEditingName(true)
              }}
              title="Rename board"
            >
              {boardName}
            </button>
          )}
        </div>
      </div>

      <div className="topbar__search">
        <SearchIcon size={14} className="topbar__search-icon" />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search jobs, clients, codes"
          aria-label="Search the board"
          className="search-input"
        />
        <kbd className="search-hint">/</kbd>
      </div>

      <div className="topbar__actions">
        <div className="button-group" role="group" aria-label="History">
          <button
            type="button"
            className="icon-button"
            onClick={onUndo}
            disabled={!canUndo}
            title={undoLabel ? `Undo: ${undoLabel} (${mod}Z)` : 'Nothing to undo'}
            aria-label={undoLabel ? `Undo ${undoLabel}` : 'Undo'}
          >
            <UndoIcon />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onRedo}
            disabled={!canRedo}
            title={redoLabel ? `Redo: ${redoLabel} (${mod}⇧Z)` : 'Nothing to redo'}
            aria-label={redoLabel ? `Redo ${redoLabel}` : 'Redo'}
          >
            <RedoIcon />
          </button>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>

        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className="icon-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Board menu"
            title="Board menu"
          >
            <MoreIcon />
          </button>
          {menuOpen && (
            <div className="menu__panel" role="menu">
              <button
                type="button"
                role="menuitem"
                className="menu__item"
                onClick={() => {
                  setMenuOpen(false)
                  onExport()
                }}
              >
                Export board as JSON
              </button>
              <button
                type="button"
                role="menuitem"
                className="menu__item"
                onClick={() => {
                  setMenuOpen(false)
                  onImport()
                }}
              >
                Import board from JSON
              </button>
              <button
                type="button"
                role="menuitem"
                className="menu__item"
                onClick={() => {
                  setMenuOpen(false)
                  onShowShortcuts()
                }}
              >
                <KeyboardIcon size={14} /> Keyboard shortcuts
              </button>
              <div className="menu__separator" role="separator" />
              <button
                type="button"
                role="menuitem"
                className="menu__item menu__item--danger"
                onClick={() => {
                  setMenuOpen(false)
                  onReset()
                }}
              >
                Start a new board
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
