import { useEffect } from 'react'
import { CloseIcon } from './Icons'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const MOD = isMac ? '⌘' : 'Ctrl'

const GROUPS: { title: string; items: [string, string][] }[] = [
  {
    title: 'Moving jobs',
    items: [
      ['Drag a card', 'Move it to any stage'],
      ['Alt + ← / →', 'Move the focused card between stages'],
      ['Alt + ↑ / ↓', 'Reorder the focused card in its stage'],
      ['Drag from the grip', 'Move a card on touch screens'],
    ],
  },
  {
    title: 'Working',
    items: [
      ['Enter', 'Open the focused job'],
      ['N', 'New job in the focused stage'],
      ['E', 'Edit the focused job'],
      ['Delete', 'Delete the focused job'],
      [`${MOD} Z`, 'Undo'],
      [`${MOD} ⇧ Z`, 'Redo'],
      ['/', 'Jump to search'],
      ['Esc', 'Close a dialog or cancel a drag'],
      ['?', 'This list'],
    ],
  },
]

export function ShortcutsOverlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" role="presentation" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="dialog dialog--narrow" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title">
        <header className="dialog__head">
          <h2 id="shortcuts-title" className="dialog__title">
            Keyboard
          </h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close shortcuts">
            <CloseIcon />
          </button>
        </header>
        <div className="dialog__body dialog__body--shortcuts">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h3 className="shortcuts__heading">{group.title}</h3>
              <dl className="shortcuts">
                {group.items.map(([keys, description]) => (
                  <div key={keys} className="shortcuts__row">
                    <dt>
                      <kbd>{keys}</kbd>
                    </dt>
                    <dd>{description}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
