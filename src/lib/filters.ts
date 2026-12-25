import type { Board, Card } from './types'
import { dueState } from './date'

export interface Filters {
  query: string
  labels: string[]
  assignees: string[]
  due: 'any' | 'overdue' | 'week'
}

export const emptyFilters: Filters = { query: '', labels: [], assignees: [], due: 'any' }

export function filtersActive(filters: Filters): boolean {
  return filters.query.trim() !== '' || filters.labels.length > 0 || filters.assignees.length > 0 || filters.due !== 'any'
}

function matchesQuery(card: Card, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  const haystack = [card.title, card.code, card.client, card.notes, card.assignee ?? ''].join(' ').toLowerCase()
  return needle.split(/\s+/).every((term) => haystack.includes(term))
}

export function matchesFilters(card: Card, filters: Filters): boolean {
  if (!matchesQuery(card, filters.query)) return false
  if (filters.labels.length > 0 && !filters.labels.some((label) => card.labels.includes(label))) return false
  if (filters.assignees.length > 0 && (!card.assignee || !filters.assignees.includes(card.assignee))) return false
  if (filters.due !== 'any') {
    const state = dueState(card.due)
    if (filters.due === 'overdue' && state !== 'overdue') return false
    if (filters.due === 'week' && !(state === 'overdue' || state === 'today' || state === 'soon')) return false
  }
  return true
}

export function visibleCardIds(board: Board, filters: Filters): Set<string> {
  const visible = new Set<string>()
  for (const card of Object.values(board.cards)) {
    if (matchesFilters(card, filters)) visible.add(card.id)
  }
  return visible
}

export function countMatches(board: Board, filters: Filters): number {
  if (!filtersActive(filters)) return Object.keys(board.cards).length
  return Object.values(board.cards).filter((card) => matchesFilters(card, filters)).length
}
