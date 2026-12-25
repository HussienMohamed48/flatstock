# Flatstock

A production board for a screen-printing shop. Jobs move through the stages of a real print run — intake, artwork, proofing, screens, press, finishing — with the details a shop actually tracks: job number, client, quantity, ink notes, due date, who owns it.

**[Live demo](https://flatstock-pi.vercel.app)** · React 19 · TypeScript · Vite · deployed on Vercel from `main`

![The board in light mode](docs/board-light.png)

## What it does

- **Drag and drop written from scratch.** No `dnd-kit`, no `react-beautiful-dnd`. One pointer-events implementation serves mouse and touch, shows a live insertion line, and cancels on `Escape`.
- **Keyboard first.** `Alt` + arrows move the focused job between stages or reorder it. `Enter` opens it, `N` adds one, `/` searches, `⌘/Ctrl Z` undoes. The full list is under `?`.
- **Undo and redo across every change.** Moves, edits, deletes, column changes, renames and imports all land on one history stack, each entry labelled so the toolbar can say *Undo: Moved NL-2418 to Press*.
- **Filters that compose.** Free-text search over job, client, code and notes, plus label, owner and due-date filters. Every column shows how many jobs the filters are hiding.
- **Local-first persistence.** The board is stored in IndexedDB and reloaded on open, so a refresh or a closed laptop loses nothing. Import and export the board as JSON.
- **Designed states.** A loading skeleton, per-column empty states, a filtered-to-nothing state, and an honest banner if local storage is unavailable — with an export button, because losing the board is worse than a warning.

## Screenshots

| Light | Dark |
| --- | --- |
| ![Light](docs/board-light.png) | ![Dark](docs/board-dark.png) |

| Dragging a job | 390px |
| --- | --- |
| ![Dragging](docs/dragging.png) | ![Mobile](docs/board-mobile.png) |

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm test         # 14 unit tests over the reducer, filters and import validation
```

## How it is put together

```
src/
  lib/          pure logic, no React
    board.ts      applyAction(board, action) -> { board, label }: every mutation
    filters.ts    search / label / owner / due matching
    boardFile.ts  JSON export, and an importer that rebuilds the board field by field
    storage.ts    IndexedDB read/write
    seed.ts       the sample board
  hooks/
    useBoardStore.ts   reducer + undo/redo stack + debounced persistence
    useDragAndDrop.ts  pointer capture, hit-testing, insertion index, auto-scroll
    useTheme.ts        light/dark/system, applied before paint
  components/   Board, Column, CardTile, CardEditor, TopBar, FilterBar, dialogs
```

**Data shape.** One board object. Cards live in a `Record<id, Card>` and each column keeps an ordered `cardIds` array, so a move is two array splices rather than a re-sort, and a card can never be in two columns at once.

**Undo.** The store keeps previous board snapshots (capped at 60) rather than inverse actions. The board is small, snapshots are cheap, and every mutation gets undo for free — including ones added later.

**Drag.** A pointer-down arms the card; moving past 4px starts the drag. Column rectangles are measured live, the insertion index comes from the midpoints of the cards already on screen, and the board auto-scrolls near its edges. On touch, the drag starts from the grip handle only, so the page still scrolls normally under a finger.

**Import.** `parseBoardFile` treats the file as untrusted: it rebuilds every column, card and label, drops cards whose column is missing, and falls back on unknown label tones. A bad file produces a readable message, not a broken board.

## Notes

The sample board is fictional: Northline Print Co., six stages, eighteen jobs with dates relative to the day you first open it. No backend, no accounts, no tracking.
