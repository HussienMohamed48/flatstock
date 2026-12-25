import type { Filters } from '../lib/filters'
import { filtersActive } from '../lib/filters'
import { ASSIGNEES } from '../lib/seed'
import type { Label } from '../lib/types'

interface FilterBarProps {
  filters: Filters
  labels: Label[]
  onChange: (filters: Filters) => void
  matchCount: number
  totalCount: number
}

export function FilterBar({ filters, labels, onChange, matchCount, totalCount }: FilterBarProps) {
  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

  return (
    <div className="filterbar">
      <div className="filterbar__scroll">
      <div className="filterbar__group" role="group" aria-label="Filter by label">
        {labels.map((label) => {
          const active = filters.labels.includes(label.id)
          return (
            <button
              key={label.id}
              type="button"
              className={`chip chip--${label.tone} ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => onChange({ ...filters, labels: toggle(filters.labels, label.id) })}
            >
              {label.name}
            </button>
          )
        })}
      </div>

      <div className="filterbar__group filterbar__group--people" role="group" aria-label="Filter by owner">
        {ASSIGNEES.map((person) => {
          const active = filters.assignees.includes(person.id)
          return (
            <button
              key={person.id}
              type="button"
              className={`avatar-filter ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              aria-label={`Only jobs owned by ${person.name}`}
              title={person.name}
              onClick={() => onChange({ ...filters, assignees: toggle(filters.assignees, person.id) })}
            >
              {person.initials}
            </button>
          )
        })}
      </div>

      <label className="filterbar__due">
        <span className="sr-only">Filter by due date</span>
        <select
          value={filters.due}
          onChange={(event) => onChange({ ...filters, due: event.target.value as Filters['due'] })}
        >
          <option value="any">Any date</option>
          <option value="week">Due in 3 days</option>
          <option value="overdue">Overdue</option>
        </select>
      </label>

      <div className="filterbar__meta">
        {filtersActive(filters) ? (
          <>
            <span className="filterbar__count">
              {matchCount} of {totalCount} jobs
            </span>
            <button
              type="button"
              className="link-button"
              onClick={() => onChange({ query: filters.query, labels: [], assignees: [], due: 'any' })}
            >
              Clear filters
            </button>
          </>
        ) : (
          <span className="filterbar__count">{totalCount} jobs on the floor</span>
        )}
        </div>
      </div>
    </div>
  )
}
