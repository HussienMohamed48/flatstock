import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from './components/Board'
import { CardEditor } from './components/CardEditor'
import { FilterBar } from './components/FilterBar'
import { ShortcutsOverlay } from './components/ShortcutsOverlay'
import { BoardSkeleton } from './components/Skeleton'
import { Toast } from './components/Toast'
import { TopBar } from './components/TopBar'
import { useBoardStore } from './hooks/useBoardStore'
import { useTheme } from './hooks/useTheme'
import { BoardFileError, downloadBoardFile, parseBoardFile } from './lib/boardFile'
import { countMatches, emptyFilters, filtersActive, type Filters } from './lib/filters'
import { makeId } from './lib/ids'
import { createEmptyBoard, createSeedBoard } from './lib/seed'
import type { Card } from './lib/types'

type EditorState = { mode: 'create'; columnId: string } | { mode: 'edit'; cardId: string } | null

function blankCard(columnId: string): Card {
  const stamp = new Date().toISOString()
  return {
    id: makeId('card'),
    columnId,
    title: '',
    code: '',
    client: '',
    qty: null,
    due: null,
    assignee: null,
    labels: [],
    notes: '',
    createdAt: stamp,
    updatedAt: stamp,
  }
}

export default function App() {
  const store = useBoardStore()
  const theme = useTheme()
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [editor, setEditor] = useState<EditorState>(null)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [toast, setToast] = useState<{ message: string } | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const { board, run, reset } = store

  useEffect(() => {
    if (!store.lastChange) return
    if (store.lastChange.startsWith('Undid:') || store.lastChange.startsWith('Redid:')) return
    setToast({ message: store.lastChange })
  }, [store.lastChange])

  const editingCard = useMemo(() => {
    if (!editor) return null
    if (editor.mode === 'edit') return board.cards[editor.cardId] ?? null
    return blankCard(editor.columnId)
  }, [board.cards, editor])

  const addCard = useCallback(
    (columnId: string) => {
      setEditor({ mode: 'create', columnId })
    },
    [],
  )

  const saveCard = useCallback(
    (patch: Partial<Omit<Card, 'id' | 'columnId'>>) => {
      if (!editor || !editingCard) return
      if (editor.mode === 'create') {
        run({ type: 'card/add', columnId: editor.columnId, card: { ...editingCard, ...patch } })
        setAnnouncement(`${patch.code || patch.title || 'Job'} added.`)
      } else {
        run({ type: 'card/update', id: editingCard.id, patch })
      }
    },
    [editingCard, editor, run],
  )

  const deleteCard = useCallback(() => {
    if (!editingCard) return
    run({ type: 'card/delete', id: editingCard.id })
    setEditor(null)
    setAnnouncement('Job deleted.')
  }, [editingCard, run])

  const exportBoard = useCallback(() => {
    const name = downloadBoardFile(board)
    setToast({ message: `Exported ${name}` })
  }, [board])

  const importBoard = useCallback(
    async (file: File) => {
      setImportError(null)
      try {
        const text = await file.text()
        const next = parseBoardFile(JSON.parse(text))
        reset(next)
        setAnnouncement(`Imported ${next.name}.`)
      } catch (error) {
        setImportError(
          error instanceof BoardFileError
            ? error.message
            : error instanceof SyntaxError
              ? 'That file is not valid JSON.'
              : 'That file could not be read.',
        )
      }
    },
    [reset],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      const modifier = event.metaKey || event.ctrlKey

      if (modifier && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (typing) return

      if (event.key === '/') {
        event.preventDefault()
        window.dispatchEvent(new Event('flatstock:focus-search'))
        return
      }
      if (event.key === '?') {
        event.preventDefault()
        setShowShortcuts(true)
        return
      }
      if (event.key === 'Escape') {
        setEditor(null)
        setShowShortcuts(false)
        return
      }

      const focusedCard = target?.closest<HTMLElement>('[data-card-id]')
      if (event.key === 'e' && focusedCard) {
        setEditor({ mode: 'edit', cardId: focusedCard.dataset.cardId! })
      }
      if (event.key === 'n') {
        const columnId = focusedCard?.closest<HTMLElement>('[data-column-id]')?.dataset.columnId ?? board.columns[0]?.id
        if (columnId) setEditor({ mode: 'create', columnId })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [board.columns, store])

  const matchCount = countMatches(board, filters)
  const isEmptyBoard = board.columns.length === 0
  const nothingMatches = !isEmptyBoard && filtersActive(filters) && matchCount === 0

  return (
    <div className="app">
      <TopBar
        boardName={board.name}
        onRenameBoard={(name) => run({ type: 'board/rename', name })}
        query={filters.query}
        onQueryChange={(query) => setFilters({ ...filters, query })}
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        undoLabel={store.undoLabel}
        redoLabel={store.redoLabel}
        onUndo={store.undo}
        onRedo={store.redo}
        theme={theme.resolved}
        onToggleTheme={theme.toggle}
        onExport={exportBoard}
        onImport={() => fileInput.current?.click()}
        onReset={() => {
          reset(createEmptyBoard())
          setToast({ message: 'Started a new board' })
        }}
        onShowShortcuts={() => setShowShortcuts(true)}
      />

      {!store.loading && !isEmptyBoard && (
        <FilterBar
          filters={filters}
          labels={board.labels}
          onChange={setFilters}
          matchCount={matchCount}
          totalCount={Object.keys(board.cards).length}
        />
      )}

      {(store.storageError || importError) && (
        <div className="banner banner--warning" role="alert">
          <span>
            {importError ?? `Changes are not being saved in this browser (${store.storageError}). Export the board to keep a copy.`}
          </span>
          <button type="button" className="link-button" onClick={() => (importError ? setImportError(null) : exportBoard())}>
            {importError ? 'Dismiss' : 'Export now'}
          </button>
        </div>
      )}

      {store.loading ? (
        <BoardSkeleton />
      ) : isEmptyBoard ? (
        <div className="state">
          <h2 className="state__title">This board has no stages yet</h2>
          <p className="state__body">
            A stage is one step of the work: intake, artwork, press, finishing. Add the first one, or load the sample board
            and edit it.
          </p>
          <div className="state__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => run({ type: 'column/add', column: { id: makeId('col'), title: 'To do', cardIds: [] } })}
            >
              Add a stage
            </button>
            <button type="button" className="button button--ghost" onClick={() => reset(createSeedBoard())}>
              Load the sample board
            </button>
          </div>
        </div>
      ) : (
        <>
          {nothingMatches && (
            <div className="state state--inline">
              <h2 className="state__title">No jobs match those filters</h2>
              <p className="state__body">Try a shorter search, or clear the filters to see the whole floor again.</p>
              <div className="state__actions">
                <button type="button" className="button button--ghost" onClick={() => setFilters(emptyFilters)}>
                  Clear filters
                </button>
              </div>
            </div>
          )}
          <Board
            board={board}
            filters={filters}
            run={run}
            onOpenCard={(cardId) => setEditor({ mode: 'edit', cardId })}
            onAddCard={addCard}
            onAnnounce={setAnnouncement}
          />
        </>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {editor && editingCard && (
        <CardEditor
          card={editingCard}
          labels={board.labels}
          columns={board.columns.map((column) => ({ id: column.id, title: column.title }))}
          isNew={editor.mode === 'create'}
          onSave={saveCard}
          onDelete={deleteCard}
          onClose={() => setEditor(null)}
        />
      )}

      {showShortcuts && <ShortcutsOverlay onClose={() => setShowShortcuts(false)} />}

      {toast && (
        <Toast
          message={toast.message}
          actionLabel={store.canUndo ? 'Undo' : undefined}
          onAction={store.undo}
          onDismiss={() => setToast(null)}
        />
      )}

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void importBoard(file)
          event.target.value = ''
        }}
      />
    </div>
  )
}
