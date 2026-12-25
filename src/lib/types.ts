export type LabelTone = 'amber' | 'slate' | 'green' | 'grey' | 'red'

export interface Label {
  id: string
  name: string
  tone: LabelTone
}

export interface Card {
  id: string
  columnId: string
  title: string
  /** Shop job number, e.g. NL-2418. Kept separate from the title so it sorts and prints cleanly. */
  code: string
  client: string
  qty: number | null
  /** ISO calendar date (yyyy-mm-dd), no time component: due dates are whole days on the shop floor. */
  due: string | null
  assignee: string | null
  labels: string[]
  notes: string
  createdAt: string
  updatedAt: string
}

export interface Column {
  id: string
  title: string
  /** Card order lives here, so a column is a single ordered list rather than a sort field on every card. */
  cardIds: string[]
}

export interface Board {
  id: string
  name: string
  columns: Column[]
  cards: Record<string, Card>
  labels: Label[]
  updatedAt: string
}

export interface BoardFile {
  app: 'flatstock'
  version: 1
  exportedAt: string
  board: Board
}

export interface Assignee {
  id: string
  name: string
  initials: string
}

export type ThemeMode = 'light' | 'dark' | 'system'
