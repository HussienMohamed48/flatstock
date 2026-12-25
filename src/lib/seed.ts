import { addDays, toISODate } from './date'
import { makeId } from './ids'
import type { Assignee, Board, Card, Label } from './types'

/**
 * First-run board. It is a real week at a screen-printing shop, because an empty
 * grid teaches nobody what the app does. Dates are relative to the day the board
 * is created so the demo never looks stale.
 */

export const LABELS: Label[] = [
  { id: 'rush', name: 'Rush', tone: 'amber' },
  { id: 'repeat', name: 'Repeat', tone: 'slate' },
  { id: 'sample', name: 'Sample', tone: 'grey' },
  { id: 'oversize', name: 'Oversize', tone: 'red' },
  { id: 'approved', name: 'Approved', tone: 'green' },
]

export const ASSIGNEES: Assignee[] = [
  { id: 'mariam', name: 'Mariam Fouad', initials: 'MF' },
  { id: 'youssef', name: 'Youssef Adel', initials: 'YA' },
  { id: 'hala', name: 'Hala Sabry', initials: 'HS' },
  { id: 'tarek', name: 'Tarek Nabil', initials: 'TN' },
  { id: 'nour', name: 'Nour El Din', initials: 'NE' },
]

type SeedCard = {
  code: string
  title: string
  client: string
  qty: number | null
  dueIn: number
  assignee: string | null
  labels: string[]
  notes: string
}

const COLUMNS: { id: string; title: string; cards: SeedCard[] }[] = [
  {
    id: 'col-intake',
    title: 'Intake',
    cards: [
      {
        code: 'NL-2431',
        title: 'Club jerseys, 2-colour front',
        client: 'Heliopolis Bikes',
        qty: 120,
        dueIn: 9,
        assignee: 'mariam',
        labels: [],
        notes: 'Brief from Rana. Sizes split 40 S / 40 M / 40 L. Artwork promised Thursday.',
      },
      {
        code: 'NL-2432',
        title: 'Tote bags for the new roast launch',
        client: 'Zamalek Coffee Co.',
        qty: 250,
        dueIn: 12,
        assignee: 'youssef',
        labels: ['sample'],
        notes: 'Natural canvas, 1-colour black both sides. Waiting on the vector logo, still a PNG.',
      },
    ],
  },
  {
    id: 'col-artwork',
    title: 'Artwork',
    cards: [
      {
        code: 'NL-2427',
        title: 'Sleeve print, 7-inch repress',
        client: 'Midan Records',
        qty: 500,
        dueIn: 5,
        assignee: 'hala',
        labels: ['repeat'],
        notes: 'Same films as the March run. Only the centre-label copy changed.',
      },
      {
        code: 'NL-2429',
        title: 'Race tees, 3-colour front',
        client: 'Maadi Run Club',
        qty: 300,
        dueIn: 7,
        assignee: 'tarek',
        labels: [],
        notes: 'Separations done. Back print goes on if the sponsor confirms before Sunday.',
      },
      {
        code: 'NL-2430',
        title: 'Aprons, 1-colour chest',
        client: 'Cedar & Salt',
        qty: 60,
        dueIn: 11,
        assignee: 'nour',
        labels: [],
        notes: 'Type reset in the client’s brand face. No bleed on the pocket side.',
      },
    ],
  },
  {
    id: 'col-proof',
    title: 'Proofing',
    cards: [
      {
        code: 'NL-2422',
        title: 'Club polos, crest + print',
        client: 'Nile Rowing Club',
        qty: 90,
        dueIn: 2,
        assignee: 'mariam',
        labels: ['rush'],
        notes: 'Proof v2 went out Tuesday. Approval needed by noon tomorrow to keep the Friday slot.',
      },
      {
        code: 'NL-2425',
        title: 'Hoodies, 2-colour back print',
        client: 'Third Floor Gym',
        qty: 150,
        dueIn: 4,
        assignee: 'youssef',
        labels: [],
        notes: 'Client wants the ink matched to PMS 186. Second proof is out, waiting on a yes.',
      },
      {
        code: 'NL-2426',
        title: 'Book bags, 1-colour',
        client: 'Tahrir Bookshop',
        qty: 200,
        dueIn: 6,
        assignee: 'hala',
        labels: ['repeat'],
        notes: 'Repeat of the spring order, same screen, same placement.',
      },
    ],
  },
  {
    id: 'col-screens',
    title: 'Screens',
    cards: [
      {
        code: 'NL-2418',
        title: 'Exhibition posters, 2-colour A2',
        client: 'Qasr el Nil Gallery',
        qty: 400,
        dueIn: 1,
        assignee: 'tarek',
        labels: ['rush', 'oversize'],
        notes: 'Burned Tuesday. 43T for the flat area, 90T for the type. Two screens in the rack.',
      },
      {
        code: 'NL-2420',
        title: 'Sample swatches, 4-colour',
        client: 'Aswan Textiles',
        qty: 40,
        dueIn: 3,
        assignee: 'nour',
        labels: ['sample'],
        notes: 'Registration checked on scrap before the run. Keep the off-contact notes with the screens.',
      },
      {
        code: 'NL-2421',
        title: 'Staff tees, 1-colour',
        client: 'Bakery 26',
        qty: 35,
        dueIn: 5,
        assignee: 'mariam',
        labels: ['repeat'],
        notes: 'Same left-chest placement as last time, 3 cm below the seam.',
      },
    ],
  },
  {
    id: 'col-press',
    title: 'Press',
    cards: [
      {
        code: 'NL-2414',
        title: 'Cafe tees, 2-colour',
        client: 'Zamalek Coffee Co.',
        qty: 180,
        dueIn: 0,
        assignee: 'youssef',
        labels: ['rush'],
        notes: 'On press now. 60 printed and in drying rack 2. Second screen still to register.',
      },
      {
        code: 'NL-2416',
        title: 'Workshop aprons',
        client: 'Heliopolis Bikes',
        qty: 45,
        dueIn: 2,
        assignee: 'tarek',
        labels: [],
        notes: 'Dark garment, so a white base under the red. Flash between colours.',
      },
      {
        code: 'NL-2417',
        title: 'Tour totes',
        client: 'Midan Records',
        qty: 120,
        dueIn: 3,
        assignee: 'hala',
        labels: ['repeat'],
        notes: 'Same artwork as the spring tour. Screens already in the rack.',
      },
    ],
  },
  {
    id: 'col-finishing',
    title: 'Finishing',
    cards: [
      {
        code: 'NL-2405',
        title: 'Market stall banner, 1-colour',
        client: 'Cedar & Salt',
        qty: 12,
        dueIn: -3,
        assignee: 'nour',
        labels: ['oversize'],
        notes: 'Held: client is changing the address block. Everything else is printed and cured.',
      },
      {
        code: 'NL-2409',
        title: 'Winter run tops, 1-colour',
        client: 'Maadi Run Club',
        qty: 220,
        dueIn: -1,
        assignee: 'nour',
        labels: [],
        notes: 'Cure check passed. Folding 80 of 220, boxed by size.',
      },
      {
        code: 'NL-2411',
        title: 'Gym bags, 1-colour',
        client: 'Third Floor Gym',
        qty: 75,
        dueIn: 0,
        assignee: 'mariam',
        labels: [],
        notes: 'Heat set and packed. Needs a collection call before 5 pm.',
      },
      {
        code: 'NL-2412',
        title: 'Reading series totes',
        client: 'Tahrir Bookshop',
        qty: 300,
        dueIn: 2,
        assignee: 'youssef',
        labels: ['approved'],
        notes: 'Approved by the client on Monday. Counted into bundles of 25.',
      },
    ],
  },
]

export function createSeedBoard(now = new Date()): Board {
  const created = now.toISOString()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const cards: Record<string, Card> = {}
  const columns = COLUMNS.map((column) => {
    const cardIds = column.cards.map((seed) => {
      const id = makeId('card')
      cards[id] = {
        id,
        columnId: column.id,
        title: seed.title,
        code: seed.code,
        client: seed.client,
        qty: seed.qty,
        due: toISODate(addDays(today, seed.dueIn)),
        assignee: seed.assignee,
        labels: seed.labels,
        notes: seed.notes,
        createdAt: created,
        updatedAt: created,
      }
      return id
    })
    return { id: column.id, title: column.title, cardIds }
  })

  return {
    id: 'board-northline',
    name: 'Northline Print Co.',
    columns,
    cards,
    labels: LABELS,
    updatedAt: created,
  }
}

export function createEmptyBoard(now = new Date()): Board {
  const created = now.toISOString()
  return {
    id: `board-${Date.now().toString(36)}`,
    name: 'Untitled board',
    columns: [
      { id: 'col-todo', title: 'To do', cardIds: [] },
      { id: 'col-doing', title: 'In progress', cardIds: [] },
      { id: 'col-done', title: 'Done', cardIds: [] },
    ],
    cards: {},
    labels: LABELS,
    updatedAt: created,
  }
}

