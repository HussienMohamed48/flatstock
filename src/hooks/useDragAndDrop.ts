import { useCallback, useEffect, useRef, useState } from 'react'
import type { Board } from '../lib/types'

export interface DropTarget {
  columnId: string
  index: number
}

export interface DragState {
  cardId: string
  fromColumnId: string
  width: number
  height: number
  /** Pointer position, used to place the floating copy under the cursor. */
  x: number
  y: number
  offsetX: number
  offsetY: number
  target: DropTarget | null
}

interface Options {
  board: Board
  onDrop: (cardId: string, target: DropTarget) => void
}

const MOVE_THRESHOLD = 4

/**
 * Hand-written pointer drag. Pointer events cover mouse, pen and touch with one
 * code path; touch starts from the card's grip so the board still scrolls normally.
 * Nothing here needs a library: we track one pointer, measure column rects, and
 * compute an insertion index from the midpoints of the cards already on screen.
 */
export function useDragAndDrop({ board, onDrop }: Options) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const columns = useRef(new Map<string, HTMLElement>())
  const frame = useRef<HTMLElement | null>(null)
  const state = useRef<{
    pending: { cardId: string; pointerId: number; startX: number; startY: number; offsetX: number; offsetY: number; width: number; height: number } | null
    active: DragState | null
    raf: number
  }>({ pending: null, active: null, raf: 0 })

  const registerColumn = useCallback((id: string, element: HTMLElement | null) => {
    if (element) columns.current.set(id, element)
    else columns.current.delete(id)
  }, [])

  const registerFrame = useCallback((element: HTMLElement | null) => {
    frame.current = element
  }, [])

  const resolveTarget = useCallback(
    (x: number, y: number, draggedId: string): DropTarget | null => {
      const entries = [...columns.current.entries()]
      if (entries.length === 0) return null

      let best: { id: string; rect: DOMRect; distance: number } | null = null
      for (const [id, element] of entries) {
        const rect = element.getBoundingClientRect()
        const insideX = x >= rect.left && x <= rect.right
        const distance = insideX ? 0 : Math.min(Math.abs(x - rect.left), Math.abs(x - rect.right))
        if (!best || distance < best.distance) best = { id, rect, distance }
      }
      if (!best || best.distance > 160) return null

      const column = board.columns.find((candidate) => candidate.id === best!.id)
      if (!column) return null

      const cards = [...(columns.current.get(best.id)?.querySelectorAll<HTMLElement>('[data-card-id]') ?? [])]
      let index = 0
      for (const element of cards) {
        if (element.dataset.cardId === draggedId) continue
        const rect = element.getBoundingClientRect()
        if (y > rect.top + rect.height / 2) index += 1
      }
      return { columnId: best.id, index }
    },
    [board.columns],
  )

  const begin = useCallback(
    (event: PointerEvent | React.PointerEvent, cardId: string, element: HTMLElement, touch: boolean) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return
      const rect = element.getBoundingClientRect()
      state.current.pending = {
        cardId,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      }
      if (touch) {
        // A grip drag starts immediately: the handle opts out of touch scrolling.
        startNow(event.clientX, event.clientY)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const startNow = useCallback(
    (x: number, y: number) => {
      const pending = state.current.pending
      if (!pending) return
      const from = board.cards[pending.cardId]
      if (!from) return
      const next: DragState = {
        cardId: pending.cardId,
        fromColumnId: from.columnId,
        width: pending.width,
        height: pending.height,
        x,
        y,
        offsetX: pending.offsetX,
        offsetY: pending.offsetY,
        target: resolveTarget(x, y, pending.cardId),
      }
      state.current.active = next
      setDrag(next)
      document.body.classList.add('is-dragging')
    },
    [board.cards, resolveTarget],
  )

  const finish = useCallback(
    (commit: boolean) => {
      const active = state.current.active
      state.current.pending = null
      state.current.active = null
      setDrag(null)
      document.body.classList.remove('is-dragging')
      if (!active || !commit || !active.target) return
      onDrop(active.cardId, active.target)
    },
    [onDrop],
  )

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const pending = state.current.pending
      if (!pending || event.pointerId !== pending.pointerId) return
      if (!state.current.active) {
        const moved = Math.hypot(event.clientX - pending.startX, event.clientY - pending.startY)
        if (moved < MOVE_THRESHOLD) return
        startNow(event.clientX, event.clientY)
        return
      }
      const next = { ...state.current.active, x: event.clientX, y: event.clientY, target: resolveTarget(event.clientX, event.clientY, pending.cardId) }
      state.current.active = next
      setDrag(next)
      autoScroll(event.clientX, event.clientY)
    }

    const autoScroll = (x: number, y: number) => {
      const board = frame.current
      if (!board) return
      const rect = board.getBoundingClientRect()
      const edge = 64
      const step = 14
      if (x > rect.right - edge) board.scrollLeft += step
      else if (x < rect.left + edge) board.scrollLeft -= step
      if (y > rect.bottom - edge) window.scrollBy(0, step)
      else if (y < rect.top + edge) window.scrollBy(0, -step)
    }

    const onPointerUp = (event: PointerEvent) => {
      const pending = state.current.pending
      if (!pending || event.pointerId !== pending.pointerId) return
      finish(true)
    }

    const onPointerCancel = () => finish(false)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && state.current.active) {
        event.preventDefault()
        finish(false)
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [finish, resolveTarget, startNow])

  return { drag, begin, registerColumn, registerFrame }
}
