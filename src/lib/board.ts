import type { Board, Card, Column } from './types'

export type BoardAction =
  | { type: 'card/add'; columnId: string; card: Card; index?: number }
  | { type: 'card/update'; id: string; patch: Partial<Omit<Card, 'id' | 'columnId'>> }
  | { type: 'card/delete'; id: string }
  | { type: 'card/move'; id: string; toColumnId: string; toIndex: number }
  | { type: 'column/add'; column: Column; index?: number }
  | { type: 'column/rename'; id: string; title: string }
  | { type: 'column/delete'; id: string }
  | { type: 'column/move'; id: string; toIndex: number }
  | { type: 'board/rename'; name: string }
  | { type: 'board/replace'; board: Board }

export interface Change {
  board: Board
  /** Human-readable description of what changed, used by undo/redo and the toolbar tooltip. */
  label: string
}

const now = () => new Date().toISOString()

function touch(board: Board, changes: Partial<Board>): Board {
  return { ...board, ...changes, updatedAt: now() }
}

export function applyAction(board: Board, action: BoardAction): Change {
  switch (action.type) {
    case 'card/add': {
      const target = board.columns.find((column) => column.id === action.columnId)
      if (!target) return { board, label: 'Nothing changed' }
      const cardIds = [...target.cardIds]
      const index = clamp(action.index ?? cardIds.length, 0, cardIds.length)
      cardIds.splice(index, 0, action.card.id)
      return {
        board: touch(board, {
          cards: { ...board.cards, [action.card.id]: { ...action.card, columnId: target.id } },
          columns: board.columns.map((column) => (column.id === target.id ? { ...column, cardIds } : column)),
        }),
        label: `Added ${action.card.code || 'card'}`,
      }
    }

    case 'card/update': {
      const card = board.cards[action.id]
      if (!card) return { board, label: 'Nothing changed' }
      const next: Card = { ...card, ...action.patch, updatedAt: now() }
      return {
        board: touch(board, { cards: { ...board.cards, [action.id]: next } }),
        label: `Edited ${card.code || 'card'}`,
      }
    }

    case 'card/delete': {
      const card = board.cards[action.id]
      if (!card) return { board, label: 'Nothing changed' }
      const cards = { ...board.cards }
      delete cards[action.id]
      return {
        board: touch(board, {
          cards,
          columns: board.columns.map((column) =>
            column.cardIds.includes(action.id)
              ? { ...column, cardIds: column.cardIds.filter((id) => id !== action.id) }
              : column,
          ),
        }),
        label: `Deleted ${card.code || 'card'}`,
      }
    }

    case 'card/move': {
      const card = board.cards[action.id]
      if (!card) return { board, label: 'Nothing changed' }
      const from = board.columns.find((column) => column.id === card.columnId)
      const to = board.columns.find((column) => column.id === action.toColumnId)
      if (!from || !to) return { board, label: 'Nothing changed' }

      const columns = board.columns.map((column) => ({ ...column, cardIds: [...column.cardIds] }))
      const source = columns.find((column) => column.id === from.id)!
      const target = columns.find((column) => column.id === to.id)!
      const fromIndex = source.cardIds.indexOf(card.id)
      if (fromIndex === -1) return { board, label: 'Nothing changed' }
      source.cardIds.splice(fromIndex, 1)

      let index = action.toIndex
      if (from.id === to.id && fromIndex < index) index -= 1
      index = clamp(index, 0, target.cardIds.length)
      target.cardIds.splice(index, 0, card.id)

      if (from.id === to.id && fromIndex === index) return { board, label: 'Nothing changed' }

      return {
        board: touch(board, {
          columns,
          cards: { ...board.cards, [card.id]: { ...card, columnId: to.id, updatedAt: now() } },
        }),
        label: from.id === to.id ? `Moved ${card.code || 'card'} within ${to.title}` : `Moved ${card.code || 'card'} to ${to.title}`,
      }
    }

    case 'column/add': {
      const columns = [...board.columns]
      const index = clamp(action.index ?? columns.length, 0, columns.length)
      columns.splice(index, 0, action.column)
      return { board: touch(board, { columns }), label: `Added column ${action.column.title}` }
    }

    case 'column/rename': {
      const title = action.title.trim()
      const column = board.columns.find((candidate) => candidate.id === action.id)
      if (!column || !title || title === column.title) return { board, label: 'Nothing changed' }
      return {
        board: touch(board, {
          columns: board.columns.map((candidate) => (candidate.id === action.id ? { ...candidate, title } : candidate)),
        }),
        label: `Renamed ${column.title} to ${title}`,
      }
    }

    case 'column/delete': {
      const column = board.columns.find((candidate) => candidate.id === action.id)
      if (!column) return { board, label: 'Nothing changed' }
      const cards = { ...board.cards }
      column.cardIds.forEach((id) => delete cards[id])
      return {
        board: touch(board, { cards, columns: board.columns.filter((candidate) => candidate.id !== action.id) }),
        label: `Deleted column ${column.title}`,
      }
    }

    case 'column/move': {
      const fromIndex = board.columns.findIndex((column) => column.id === action.id)
      if (fromIndex === -1) return { board, label: 'Nothing changed' }
      const columns = [...board.columns]
      const [column] = columns.splice(fromIndex, 1)
      const index = clamp(action.toIndex, 0, columns.length)
      columns.splice(index, 0, column)
      if (index === fromIndex) return { board, label: 'Nothing changed' }
      return { board: touch(board, { columns }), label: `Moved column ${column.title}` }
    }

    case 'board/rename': {
      const name = action.name.trim()
      if (!name || name === board.name) return { board, label: 'Nothing changed' }
      return { board: touch(board, { name }), label: `Renamed board to ${name}` }
    }

    case 'board/replace':
      return { board: { ...action.board, updatedAt: now() }, label: 'Replaced board' }

    default:
      return { board, label: 'Nothing changed' }
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function cardCount(board: Board): number {
  return Object.keys(board.cards).length
}

export function cardsInColumn(board: Board, column: Column): Card[] {
  return column.cardIds.map((id) => board.cards[id]).filter(Boolean)
}
