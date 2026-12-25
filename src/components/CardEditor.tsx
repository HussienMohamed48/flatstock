import { useEffect, useRef, useState } from 'react'
import { ASSIGNEES } from '../lib/seed'
import type { Card, Label } from '../lib/types'
import { CloseIcon } from './Icons'

interface CardEditorProps {
  card: Card
  labels: Label[]
  isNew: boolean
  columns: { id: string; title: string }[]
  onSave: (patch: Partial<Omit<Card, 'id' | 'columnId'>>) => void
  onDelete: () => void
  onClose: () => void
}

export function CardEditor({ card, labels, columns, isNew, onSave, onDelete, onClose }: CardEditorProps) {
  const [draft, setDraft] = useState({
    title: card.title,
    code: card.code,
    client: card.client,
    qty: card.qty === null ? '' : String(card.qty),
    due: card.due ?? '',
    assignee: card.assignee ?? '',
    notes: card.notes,
    labels: card.labels,
  })
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
    titleRef.current?.select()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) save()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const save = () => {
    const qty = draft.qty.trim() === '' ? null : Number(draft.qty)
    onSave({
      title: draft.title.trim() || 'Untitled job',
      code: draft.code.trim(),
      client: draft.client.trim(),
      qty: qty !== null && Number.isFinite(qty) ? Math.max(0, Math.round(qty)) : null,
      due: draft.due || null,
      assignee: draft.assignee || null,
      notes: draft.notes.trim(),
      labels: draft.labels,
    })
    onClose()
  }

  return (
    <div className="overlay" role="presentation" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="card-editor-title" ref={dialogRef}>
        <header className="dialog__head">
          <div>
            <p className="dialog__eyebrow">{columns.find((column) => column.id === card.columnId)?.title ?? 'Job'}</p>
            <h2 id="card-editor-title" className="dialog__title">
              {isNew ? 'New job' : card.code || 'Job'}
            </h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close editor">
            <CloseIcon />
          </button>
        </header>

        <div className="dialog__body">
          <label className="field">
            <span className="field__label">Job</span>
            <input
              ref={titleRef}
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder="What is being printed"
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Job number</span>
              <input
                value={draft.code}
                onChange={(event) => setDraft({ ...draft, code: event.target.value })}
                placeholder="NL-2431"
              />
            </label>
            <label className="field">
              <span className="field__label">Client</span>
              <input
                value={draft.client}
                onChange={(event) => setDraft({ ...draft, client: event.target.value })}
                placeholder="Client name"
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Quantity</span>
              <input
                inputMode="numeric"
                value={draft.qty}
                onChange={(event) => setDraft({ ...draft, qty: event.target.value.replace(/[^0-9]/g, '') })}
                placeholder="0"
              />
            </label>
            <label className="field">
              <span className="field__label">Due date</span>
              <input
                type="date"
                value={draft.due}
                onChange={(event) => setDraft({ ...draft, due: event.target.value })}
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Owner</span>
            <select value={draft.assignee} onChange={(event) => setDraft({ ...draft, assignee: event.target.value })}>
              <option value="">Unassigned</option>
              {ASSIGNEES.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="field field--labels">
            <legend className="field__label">Labels</legend>
            <div className="label-picker">
              {labels.map((label) => {
                const active = draft.labels.includes(label.id)
                return (
                  <button
                    key={label.id}
                    type="button"
                    className={`chip chip--${label.tone} ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        labels: active ? draft.labels.filter((id) => id !== label.id) : [...draft.labels, label.id],
                      })
                    }
                  >
                    {label.name}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="field">
            <span className="field__label">Notes</span>
            <textarea
              rows={4}
              value={draft.notes}
              onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
              placeholder="Press notes, ink match, placement"
            />
          </label>
        </div>

        <footer className="dialog__foot">
          {isNew ? (
            <span className="dialog__hint">Saved to {columns.find((column) => column.id === card.columnId)?.title ?? 'this stage'}</span>
          ) : (
            <button type="button" className="button button--ghost button--danger" onClick={onDelete}>
              Delete job
            </button>
          )}
          <div className="dialog__foot-right">
            <button type="button" className="button button--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="button button--primary" onClick={save}>
              {isNew ? 'Add job' : 'Save changes'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
