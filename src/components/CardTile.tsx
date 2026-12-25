import { dueState, formatDue } from '../lib/date'
import { ASSIGNEES } from '../lib/seed'
import type { Card, Label } from '../lib/types'
import { CalendarIcon, GripIcon } from './Icons'

interface CardTileProps {
  card: Card
  labels: Label[]
  dragging?: boolean
  onOpen: (cardId: string) => void
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>, cardId: string) => void
  onPointerDown: (event: React.PointerEvent<HTMLElement>, cardId: string, element: HTMLElement, touch: boolean) => void
  onGripPointerDown: (event: React.PointerEvent<HTMLElement>, cardId: string, element: HTMLElement) => void
}

export function CardTile({ card, labels, dragging, onOpen, onKeyDown, onPointerDown, onGripPointerDown }: CardTileProps) {
  const cardLabels = labels.filter((label) => card.labels.includes(label.id))
  const person = ASSIGNEES.find((candidate) => candidate.id === card.assignee)
  const due = dueState(card.due)

  return (
    <article
      className={`card ${dragging ? 'is-dragging-source' : ''}`}
      data-card-id={card.id}
      tabIndex={0}
      role="button"
      aria-label={`${card.code ? `${card.code}, ` : ''}${card.title}${card.client ? ` for ${card.client}` : ''}`}
      onPointerDown={(event) => onPointerDown(event, card.id, event.currentTarget, event.pointerType !== 'mouse')}
      onKeyDown={(event) => onKeyDown(event, card.id)}
      onClick={(event) => {
        if (event.detail === 0) return
        onOpen(card.id)
      }}
    >
      <div className="card__head">
        <span className="card__code">{card.code || '—'}</span>
        {card.qty !== null && <span className="card__qty">{card.qty} pcs</span>}
        <button
          type="button"
          className="card__grip"
          aria-label={`Move ${card.code || 'card'}`}
          title="Drag to move (touch: drag from here)"
          onPointerDown={(event) => {
            event.stopPropagation()
            onGripPointerDown(event, card.id, event.currentTarget.closest('[data-card-id]') as HTMLElement)
          }}
          onClick={(event) => event.stopPropagation()}
        >
          <GripIcon size={14} />
        </button>
      </div>

      <h3 className="card__title">{card.title}</h3>
      <p className="card__client">{card.client}</p>

      {cardLabels.length > 0 && (
        <ul className="card__labels">
          {cardLabels.map((label) => (
            <li key={label.id} className={`chip chip--${label.tone} chip--static`}>
              {label.name}
            </li>
          ))}
        </ul>
      )}

      <div className="card__footer">
        {card.due ? (
          <span className={`card__due card__due--${due}`}>
            <CalendarIcon size={12} />
            {formatDue(card.due)}
          </span>
        ) : (
          <span className="card__due card__due--none">No date</span>
        )}
        {person && (
          <span className="avatar" title={person.name}>
            {person.initials}
          </span>
        )}
      </div>
    </article>
  )
}
