import { useCallback, useMemo, useRef } from 'react'
import { useDragAndDrop, type DropTarget } from '../hooks/useDragAndDrop'
import type { BoardAction } from '../lib/board'
import { visibleCardIds, type Filters } from '../lib/filters'
import type { Board as BoardModel } from '../lib/types'
import { Column } from './Column'

interface BoardProps {
  board: BoardModel
  filters: Filters
  run: (action: BoardAction) => void
  onOpenCard: (cardId: string) => void
  onAddCard: (columnId: string) => void
  onAnnounce: (message: string) => void
}

export function Board({ board, filters, run, onOpenCard, onAddCard, onAnnounce }: BoardProps) {
  const visible = useMemo(() => visibleCardIds(board, filters), [board, filters])
  const frameRef = useRef<HTMLDivElement>(null)

  const handleDrop = useCallback(
    (cardId: string, target: DropTarget) => {
      run({ type: 'card/move', id: cardId, toColumnId: target.columnId, toIndex: target.index })
      const column = board.columns.find((candidate) => candidate.id === target.columnId)
      const card = board.cards[cardId]
      onAnnounce(`${card?.code || 'Card'} moved to ${column?.title ?? 'column'}, position ${target.index + 1}.`)
    },
    [board.cards, board.columns, onAnnounce, run],
  )

  const { drag, begin, registerColumn, registerFrame } = useDragAndDrop({ board, onDrop: handleDrop })

  const focusCard = useCallback((cardId: string) => {
    requestAnimationFrame(() => {
      const element = frameRef.current?.querySelector<HTMLElement>(`[data-card-id="${cardId}"]`)
      element?.focus()
    })
  }, [])

  const onCardKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>, cardId: string) => {
      const card = board.cards[cardId]
      if (!card) return
      const columnIndex = board.columns.findIndex((candidate) => candidate.id === card.columnId)
      const column = board.columns[columnIndex]
      if (!column) return

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onOpenCard(cardId)
        return
      }

      if ((event.key === 'Delete' || event.key === 'Backspace') && !event.altKey) {
        event.preventDefault()
        run({ type: 'card/delete', id: cardId })
        onAnnounce(`${card.code || 'Card'} deleted. Undo with Ctrl Z.`)
        return
      }

      if (!event.altKey) return
      const index = column.cardIds.indexOf(cardId)

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const direction = event.key === 'ArrowRight' ? 1 : -1
        const targetColumn = board.columns[columnIndex + direction]
        if (!targetColumn) return
        event.preventDefault()
        run({ type: 'card/move', id: cardId, toColumnId: targetColumn.id, toIndex: Math.min(index, targetColumn.cardIds.length) })
        focusCard(cardId)
        onAnnounce(`${card.code || 'Card'} moved to ${targetColumn.title}.`)
        return
      }

      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        const toIndex = event.key === 'ArrowDown' ? index + 1 : index - 1
        if (toIndex < 0 || toIndex > column.cardIds.length - 1) return
        run({ type: 'card/move', id: cardId, toColumnId: column.id, toIndex: event.key === 'ArrowDown' ? toIndex + 1 : toIndex })
        focusCard(cardId)
        onAnnounce(`Moved ${card.code || 'card'} to position ${toIndex + 1} in ${column.title}.`)
      }
    },
    [board.cards, board.columns, focusCard, onAnnounce, onOpenCard, run],
  )

  const onCardPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>, cardId: string, element: HTMLElement, touch: boolean) => {
      if (touch) return
      begin(event, cardId, element, false)
    },
    [begin],
  )

  const onCardGripPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>, cardId: string, element: HTMLElement) => {
      begin(event, cardId, element, true)
    },
    [begin],
  )

  const draggedCard = drag ? board.cards[drag.cardId] : null

  return (
    <div
      className={`board ${drag ? 'is-dragging' : ''}`}
      ref={(element) => {
        frameRef.current = element
        registerFrame(element)
      }}
    >
      {board.columns.map((column) => {
        const cards = column.cardIds.map((id) => board.cards[id]).filter(Boolean)
        const visibleCards = cards.filter((card) => visible.has(card.id))
        return (
          <Column
            key={column.id}
            column={column}
            cards={visibleCards}
            labels={board.labels}
            hiddenCount={cards.length - visibleCards.length}
            dragCardId={drag?.cardId ?? null}
            dropTarget={drag?.target ?? null}
            registerColumn={registerColumn}
            onAddCard={onAddCard}
            onOpenCard={onOpenCard}
            onRenameColumn={(id, title) => run({ type: 'column/rename', id, title })}
            onDeleteColumn={(id) => {
              run({ type: 'column/delete', id })
              onAnnounce('Column deleted. Undo with Ctrl Z.')
            }}
            onMoveColumn={(id, direction) => {
              const index = board.columns.findIndex((candidate) => candidate.id === id)
              run({ type: 'column/move', id, toIndex: index + direction })
            }}
            onCardPointerDown={onCardPointerDown}
            onCardGripPointerDown={onCardGripPointerDown}
            onCardKeyDown={onCardKeyDown}
          />
        )
      })}

      <button
        type="button"
        className="column column--add"
        onClick={() => run({ type: 'column/add', column: { id: `col-${Date.now().toString(36)}`, title: 'New stage', cardIds: [] } })}
      >
        Add a stage
      </button>

      {drag && draggedCard && (
        <div
          className="card card--ghost"
          style={{
            width: drag.width,
            height: drag.height,
            transform: `translate3d(${drag.x - drag.offsetX}px, ${drag.y - drag.offsetY}px, 0) scale(1.015)`,
          }}
          aria-hidden="true"
        >
          <CardTilePreview code={draggedCard.code} title={draggedCard.title} client={draggedCard.client} />
        </div>
      )}
    </div>
  )
}

function CardTilePreview({ code, title, client }: { code: string; title: string; client: string }) {
  return (
    <>
      <div className="card__head">
        <span className="card__code">{code || '—'}</span>
      </div>
      <h3 className="card__title">{title}</h3>
      <p className="card__client">{client}</p>
    </>
  )
}
