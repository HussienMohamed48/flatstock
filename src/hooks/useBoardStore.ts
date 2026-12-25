import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { applyAction, type BoardAction } from '../lib/board'
import { createSeedBoard } from '../lib/seed'
import { loadBoard, saveBoard } from '../lib/storage'
import type { Board } from '../lib/types'

const HISTORY_LIMIT = 60

interface HistoryEntry {
  board: Board
  label: string
}

interface StoreState {
  status: 'loading' | 'ready'
  board: Board
  past: HistoryEntry[]
  future: HistoryEntry[]
  /** Set when the board could not be read or written locally. The UI tells the truth instead of pretending. */
  storageError: string | null
  lastChange: string | null
}

type StoreAction =
  | { type: 'loaded'; board: Board; error?: string }
  | { type: 'change'; action: BoardAction }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'storage-error'; message: string }
  | { type: 'storage-ok' }
  | { type: 'reset'; board: Board }

function reducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case 'loaded':
      return { ...state, status: 'ready', board: action.board, storageError: action.error ?? null }

    case 'change': {
      const change = applyAction(state.board, action.action)
      if (change.board === state.board) return state
      return {
        ...state,
        board: change.board,
        past: [...state.past, { board: state.board, label: change.label }].slice(-HISTORY_LIMIT),
        future: [],
        lastChange: change.label,
      }
    }

    case 'undo': {
      const previous = state.past.at(-1)
      if (!previous) return state
      return {
        ...state,
        board: previous.board,
        past: state.past.slice(0, -1),
        future: [{ board: state.board, label: previous.label }, ...state.future].slice(0, HISTORY_LIMIT),
        lastChange: `Undid: ${previous.label}`,
      }
    }

    case 'redo': {
      const next = state.future[0]
      if (!next) return state
      return {
        ...state,
        board: next.board,
        past: [...state.past, { board: state.board, label: next.label }].slice(-HISTORY_LIMIT),
        future: state.future.slice(1),
        lastChange: `Redid: ${next.label}`,
      }
    }

    case 'storage-error':
      return state.storageError === action.message ? state : { ...state, storageError: action.message }

    case 'storage-ok':
      return state.storageError === null ? state : { ...state, storageError: null }

    case 'reset':
      return {
        ...state,
        board: action.board,
        past: [...state.past, { board: state.board, label: 'Reset board' }].slice(-HISTORY_LIMIT),
        future: [],
        lastChange: 'Reset board',
      }

    default:
      return state
  }
}

export function useBoardStore() {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    status: 'loading' as const,
    board: createSeedBoard(),
    past: [],
    future: [],
    storageError: null,
    lastChange: null,
  }))
  const hydrated = useRef(false)

  useEffect(() => {
    let cancelled = false
    loadBoard()
      .then((stored) => {
        if (cancelled) return
        hydrated.current = true
        dispatch({ type: 'loaded', board: stored ?? createSeedBoard() })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        hydrated.current = true
        dispatch({
          type: 'loaded',
          board: createSeedBoard(),
          error: error instanceof Error ? error.message : 'Local storage is unavailable',
        })
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Debounced write: a drag across three columns should not hit IndexedDB three times.
  useEffect(() => {
    if (!hydrated.current) return
    const timer = setTimeout(() => {
      saveBoard(state.board)
        .then(() => dispatch({ type: 'storage-ok' }))
        .catch((error: unknown) =>
          dispatch({ type: 'storage-error', message: error instanceof Error ? error.message : 'Could not save' }),
        )
    }, 250)
    return () => clearTimeout(timer)
  }, [state.board])

  const run = useCallback((action: BoardAction) => dispatch({ type: 'change', action }), [])
  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])
  const reset = useCallback((board: Board) => dispatch({ type: 'reset', board }), [])

  const undoLabel = state.past.at(-1)?.label ?? null
  const redoLabel = state.future[0]?.label ?? null

  return useMemo(
    () => ({
      board: state.board,
      loading: state.status === 'loading',
      storageError: state.storageError,
      lastChange: state.lastChange,
      run,
      undo,
      redo,
      reset,
      undoLabel,
      redoLabel,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    }),
    [state, run, undo, redo, reset, undoLabel, redoLabel],
  )
}

export type BoardStore = ReturnType<typeof useBoardStore>
