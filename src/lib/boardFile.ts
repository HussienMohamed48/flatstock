import type { Board, BoardFile, Card, Column, Label, LabelTone } from './types'

const TONES: LabelTone[] = ['amber', 'slate', 'green', 'grey', 'red']

export class BoardFileError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

/**
 * Import accepts either a full export envelope or a bare board, and rebuilds the
 * board field by field. Nothing from the file is trusted as-is: an unknown column
 * or a card pointing at a missing column would corrupt every later move.
 */
export function parseBoardFile(input: unknown): Board {
  const envelope = isRecord(input) && isRecord(input.board) ? input.board : input
  if (!isRecord(envelope)) throw new BoardFileError('That file does not contain a board.')

  const rawColumns = envelope.columns
  if (!Array.isArray(rawColumns) || rawColumns.length === 0) {
    throw new BoardFileError('The board has no columns.')
  }

  const columns: Column[] = []
  const seenColumns = new Set<string>()
  rawColumns.forEach((raw, index) => {
    if (!isRecord(raw)) return
    const id = readString(raw.id, `col-imported-${index}`)
    if (seenColumns.has(id)) return
    seenColumns.add(id)
    columns.push({
      id,
      title: readString(raw.title, `Column ${index + 1}`).trim() || `Column ${index + 1}`,
      cardIds: [],
    })
  })
  if (columns.length === 0) throw new BoardFileError('The board has no usable columns.')

  const rawCards = isRecord(envelope.cards) ? envelope.cards : {}
  const cards: Record<string, Card> = {}
  for (const [id, raw] of Object.entries(rawCards)) {
    if (!isRecord(raw)) continue
    const columnId = readString(raw.columnId)
    if (!seenColumns.has(columnId)) continue
    const column = columns.find((candidate) => candidate.id === columnId)!
    cards[id] = {
      id,
      columnId,
      title: readString(raw.title, 'Untitled job').trim() || 'Untitled job',
      code: readString(raw.code),
      client: readString(raw.client),
      qty: typeof raw.qty === 'number' && Number.isFinite(raw.qty) ? raw.qty : null,
      due: typeof raw.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.due) ? raw.due : null,
      assignee: typeof raw.assignee === 'string' ? raw.assignee : null,
      labels: Array.isArray(raw.labels) ? raw.labels.filter((label): label is string => typeof label === 'string') : [],
      notes: readString(raw.notes),
      createdAt: readString(raw.createdAt, new Date().toISOString()),
      updatedAt: readString(raw.updatedAt, new Date().toISOString()),
    }
    column.cardIds.push(id)
  }

  // Re-apply any explicit order the file carried, keeping unknown ids out.
  rawColumns.forEach((raw) => {
    if (!isRecord(raw)) return
    const column = columns.find((candidate) => candidate.id === readString(raw.id))
    if (!column || !Array.isArray(raw.cardIds)) return
    const ordered = raw.cardIds.filter((id): id is string => typeof id === 'string' && Boolean(cards[id]))
    const remaining = column.cardIds.filter((id) => !ordered.includes(id))
    column.cardIds = [...ordered, ...remaining]
  })

  const labels: Label[] = Array.isArray(envelope.labels)
    ? envelope.labels.flatMap((raw, index) => {
        if (!isRecord(raw)) return []
        const tone = readString(raw.tone) as LabelTone
        return [
          {
            id: readString(raw.id, `label-${index}`),
            name: readString(raw.name, 'Label'),
            tone: TONES.includes(tone) ? tone : 'grey',
          },
        ]
      })
    : []

  return {
    id: readString(envelope.id, `board-${Date.now().toString(36)}`),
    name: readString(envelope.name, 'Imported board').trim() || 'Imported board',
    columns,
    cards,
    labels,
    updatedAt: new Date().toISOString(),
  }
}

export function toBoardFile(board: Board): BoardFile {
  return { app: 'flatstock', version: 1, exportedAt: new Date().toISOString(), board }
}

export function downloadBoardFile(board: Board): string {
  const file = toBoardFile(board)
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)
  const slug = board.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'board'
  anchor.href = url
  anchor.download = `${slug}-${stamp}.json`
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return anchor.download
}
