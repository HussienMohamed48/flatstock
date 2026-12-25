const COLUMNS = [
  { title: 'Intake', cards: 2 },
  { title: 'Artwork', cards: 3 },
  { title: 'Proofing', cards: 2 },
  { title: 'Press', cards: 3 },
]

/** Shown while the board is read from IndexedDB. Same geometry as the real board, so nothing jumps. */
export function BoardSkeleton() {
  return (
    <div className="board board--skeleton" aria-busy="true" aria-label="Loading the board">
      {COLUMNS.map((column) => (
        <section key={column.title} className="column">
          <header className="column__head">
            <h2 className="column__title skeleton-text" style={{ width: '42%' }}>
              &nbsp;
            </h2>
          </header>
          <div className="column__body">
            {Array.from({ length: column.cards }).map((_, index) => (
              <div key={index} className="card card--skeleton">
                <div className="skeleton-line" style={{ width: '28%' }} />
                <div className="skeleton-line" style={{ width: '82%', height: 14 }} />
                <div className="skeleton-line" style={{ width: '54%' }} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
