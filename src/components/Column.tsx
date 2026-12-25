import { useEffect, useRef, useState } from 'react'
import type { Card, Column as ColumnModel, Label } from '../lib/types'
import type { DropTarget } from '../hooks/useDragAndDrop'
import { CardTile } from './CardTile'
import { MoreIcon, PlusIcon } from './Icons'

interface ColumnProps {
  column: ColumnModel
  cards: Card[]
  labels: Label[]
  hiddenCount: number
  dragCardId: string | null
  dropTarget: DropTarget | null
  registerColumn: (id: string, element: HTMLElement | null) => void
  onAddCard: (columnId: string) => void
  onOpenCard: (cardId: string) => void
  onRenameColumn: (columnId: string, title: string) => void
  onDeleteColumn: (columnId: string) => void
  onMoveColumn: (columnId: string, direction: -1 | 1) => void
  onCardPointerDown: (event: React.PointerEvent<HTMLElement>, cardId: string, element: HTMLElement, touch: boolean) => void
  onCardGripPointerDown: (event: React.PointerEvent<HTMLElement>, cardId: string, element: HTMLElement) => void
  onCardKeyDown: (event: React.KeyboardEvent<HTMLElement>, cardId: string) => void
}

export function Column({
  column,
  cards,
  labels,
  hiddenCount,
  dragCardId,
  dropTarget,
  registerColumn,
  onAddCard,
  onOpenCard,
  onRenameColumn,
  onDeleteColumn,
  onMoveColumn,
  onCardPointerDown,
  onCardGripPointerDown,
  onCardKeyDown,
}: ColumnProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [draft, setDraft] = useState(column.title)
  const menuRef = useRef<HTMLDivElement>(null)
  const target = dropTarget?.columnId === column.id ? dropTarget.index : null

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [menuOpen])

  const visible = cards.filter((card) => !dragCardId || card.id !== dragCardId)

  return (
    <section
      className={`column ${target !== null ? 'is-drop-target' : ''}`}
      data-column-id={column.id}
      ref={(element) => registerColumn(column.id, element)}
      aria-label={`${column.title} column`}
    >
      <header className="column__head">
        {renaming ? (
          <input
            className="column__rename"
            value={draft}
            autoFocus
            aria-label="Column name"
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => {
              setRenaming(false)
              onRenameColumn(column.id, draft)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setRenaming(false)
                onRenameColumn(column.id, draft)
              }
              if (event.key === 'Escape') {
                setDraft(column.title)
                setRenaming(false)
              }
            }}
          />
        ) : (
          <h2 className="column__title">
            {column.title}
            <span className="column__count">{cards.length}</span>
          </h2>
        )}

        <div className="column__tools">
          <button
            type="button"
            className="icon-button icon-button--small"
            onClick={() => onAddCard(column.id)}
            aria-label={`Add a job to ${column.title}`}
            title="Add job (N)"
          >
            <PlusIcon size={14} />
          </button>
          <div className="menu" ref={menuRef}>
            <button
              type="button"
              className="icon-button icon-button--small"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`${column.title} column menu`}
            >
              <MoreIcon size={14} />
            </button>
            {menuOpen && (
              <div className="menu__panel menu__panel--right" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="menu__item"
                  onClick={() => {
                    setMenuOpen(false)
                    setDraft(column.title)
                    setRenaming(true)
                  }}
                >
                  Rename column
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="menu__item"
                  onClick={() => {
                    setMenuOpen(false)
                    onMoveColumn(column.id, -1)
                  }}
                >
                  Move left
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="menu__item"
                  onClick={() => {
                    setMenuOpen(false)
                    onMoveColumn(column.id, 1)
                  }}
                >
                  Move right
                </button>
                <div className="menu__separator" role="separator" />
                <button
                  type="button"
                  role="menuitem"
                  className="menu__item menu__item--danger"
                  onClick={() => {
                    setMenuOpen(false)
                    onDeleteColumn(column.id)
                  }}
                >
                  Delete column
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="column__body">
        {visible.map((card, index) => (
          <div key={card.id} className="card-slot">
            {target === index && <div className="drop-line" aria-hidden="true" />}
            <CardTile
              card={card}
              labels={labels}
              dragging={dragCardId === card.id}
              onOpen={onOpenCard}
              onKeyDown={onCardKeyDown}
              onPointerDown={onCardPointerDown}
              onGripPointerDown={onCardGripPointerDown}
            />
          </div>
        ))}

        {target === visible.length && <div className="drop-line" aria-hidden="true" />}

        {cards.length === 0 && (
          <div className="column__empty">
            <p>No jobs at this stage.</p>
            <button type="button" className="link-button" onClick={() => onAddCard(column.id)}>
              Add one
            </button>
          </div>
        )}

        {cards.length > 0 && visible.length === 0 && (
          <div className="column__empty column__empty--muted">
            <p>Every job here is hidden by the filters.</p>
          </div>
        )}

        {hiddenCount > 0 && visible.length > 0 && (
          <p className="column__hidden">{hiddenCount} hidden by filters</p>
        )}
      </div>
    </section>
  )
}
