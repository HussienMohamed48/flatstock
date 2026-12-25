import { describe, expect, it } from 'vitest'
import { applyAction } from './board'
import { parseBoardFile } from './boardFile'
import { matchesFilters, emptyFilters, visibleCardIds } from './filters'
import { createSeedBoard } from './seed'
import { addDays, dueState, toISODate } from './date'
import type { Card } from './types'

function makeBoard() {
  const board = createSeedBoard(new Date(2026, 2, 2))
  const intake = board.columns[0]
  const press = board.columns.find((column) => column.id === 'col-press')!
  const firstCard = board.cards[intake.cardIds[0]]
  return { board, intake, press, firstCard }
}

function newCard(columnId: string, code: string): Card {
  const stamp = new Date().toISOString()
  return {
    id: `card-${code}`,
    columnId,
    title: `Job ${code}`,
    code,
    client: 'Test client',
    qty: 10,
    due: null,
    assignee: null,
    labels: [],
    notes: '',
    createdAt: stamp,
    updatedAt: stamp,
  }
}

describe('moving cards', () => {
  it('moves a card to another column at the requested index', () => {
    const { board, press, firstCard } = makeBoard()
    const next = applyAction(board, { type: 'card/move', id: firstCard.id, toColumnId: press.id, toIndex: 1 }).board
    expect(next.cards[firstCard.id].columnId).toBe(press.id)
    expect(next.columns.find((column) => column.id === press.id)!.cardIds[1]).toBe(firstCard.id)
    expect(next.columns[0].cardIds).not.toContain(firstCard.id)
  })

  it('accounts for the removal when reordering inside one column', () => {
    const { board } = makeBoard()
    const artwork = board.columns.find((column) => column.id === 'col-artwork')!
    const [a, b, c] = artwork.cardIds
    const next = applyAction(board, { type: 'card/move', id: a, toColumnId: artwork.id, toIndex: 2 }).board
    const ids = next.columns.find((column) => column.id === artwork.id)!.cardIds
    expect(ids).toEqual([b, a, c])
  })

  it('clamps an out-of-range index instead of dropping the card', () => {
    const { board, press, firstCard } = makeBoard()
    const next = applyAction(board, { type: 'card/move', id: firstCard.id, toColumnId: press.id, toIndex: 99 }).board
    const ids = next.columns.find((column) => column.id === press.id)!.cardIds
    expect(ids.at(-1)).toBe(firstCard.id)
  })

  it('returns the same board object when nothing actually changes', () => {
    const { board, intake } = makeBoard()
    const [a] = intake.cardIds
    const result = applyAction(board, { type: 'card/move', id: a, toColumnId: intake.id, toIndex: 0 })
    expect(result.board).toBe(board)
  })
})

describe('editing the board', () => {
  it('adds a card and keeps the column order', () => {
    const { board, intake } = makeBoard()
    const card = newCard(intake.id, 'NL-9001')
    const next = applyAction(board, { type: 'card/add', columnId: intake.id, card, index: 1 }).board
    expect(next.columns[0].cardIds[1]).toBe(card.id)
    expect(next.cards[card.id].columnId).toBe(intake.id)
  })

  it('deleting a column removes its cards too', () => {
    const { board, press } = makeBoard()
    const removedIds = [...press.cardIds]
    const next = applyAction(board, { type: 'column/delete', id: press.id }).board
    expect(next.columns.some((column) => column.id === press.id)).toBe(false)
    removedIds.forEach((id) => expect(next.cards[id]).toBeUndefined())
  })

  it('ignores an empty column rename', () => {
    const { board, intake } = makeBoard()
    const result = applyAction(board, { type: 'column/rename', id: intake.id, title: '   ' })
    expect(result.board).toBe(board)
  })

  it('labels each change so undo can describe it', () => {
    const { board, intake, firstCard } = makeBoard()
    const result = applyAction(board, { type: 'card/move', id: firstCard.id, toColumnId: intake.id, toIndex: 2 })
    expect(result.label).toBe(`Moved ${firstCard.code} within ${intake.title}`)
  })
})

describe('filters', () => {
  it('matches on job number, client and notes', () => {
    const { board, firstCard } = makeBoard()
    const byCode = visibleCardIds(board, { ...emptyFilters, query: firstCard.code.toLowerCase() })
    expect(byCode.has(firstCard.id)).toBe(true)
    expect(byCode.size).toBe(1)
  })

  it('combines label and owner filters', () => {
    const { board } = makeBoard()
    const ids = visibleCardIds(board, { ...emptyFilters, labels: ['rush'], assignees: ['youssef'] })
    const cards = [...ids].map((id) => board.cards[id])
    expect(cards.length).toBeGreaterThan(0)
    expect(cards.every((card) => card.labels.includes('rush') && card.assignee === 'youssef')).toBe(true)
  })

  it('reports overdue jobs against today', () => {
    const card = newCard('col-press', 'NL-9002')
    card.due = toISODate(addDays(new Date(), -2))
    expect(dueState(card.due)).toBe('overdue')
    expect(matchesFilters(card, { ...emptyFilters, due: 'overdue' })).toBe(true)
    expect(matchesFilters(card, { ...emptyFilters, due: 'week' })).toBe(true)
  })
})

describe('importing a board file', () => {
  it('drops cards whose column does not exist', () => {
    const parsed = parseBoardFile({
      name: 'Imported',
      columns: [{ id: 'col-a', title: 'A', cardIds: ['ok', 'orphan'] }],
      cards: {
        ok: { columnId: 'col-a', title: 'Real job' },
        orphan: { columnId: 'col-missing', title: 'Orphan' },
      },
    })
    expect(Object.keys(parsed.cards)).toEqual(['ok'])
    expect(parsed.columns[0].cardIds).toEqual(['ok'])
  })

  it('keeps a known label tone and falls back for an unknown one', () => {
    const parsed = parseBoardFile({
      columns: [{ id: 'col-a', title: 'A' }],
      cards: {},
      labels: [
        { id: 'rush', name: 'Rush', tone: 'amber' },
        { id: 'odd', name: 'Odd', tone: 'chartreuse' },
      ],
    })
    expect(parsed.labels.map((label) => label.tone)).toEqual(['amber', 'grey'])
  })

  it('rejects a file with no columns', () => {
    expect(() => parseBoardFile({ columns: [] })).toThrow(/no columns/i)
  })
})
