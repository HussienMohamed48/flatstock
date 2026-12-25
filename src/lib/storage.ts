import type { Board } from './types'

/**
 * Persistence is IndexedDB, not localStorage: the board is a document people keep
 * open for a whole shift, and IndexedDB gives us structured data plus room to grow.
 * Only one record is stored, keyed by the board id.
 */

const DB_NAME = 'flatstock'
const DB_VERSION = 1
const STORE = 'boards'
const KEY = 'current'

let dbPromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open the local database'))
    request.onblocked = () => reject(new Error('The local database is blocked by another tab'))
  })
  return dbPromise
}

function runTransaction<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode)
        const request = work(transaction.objectStore(STORE))
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error ?? new Error('Local storage request failed'))
        transaction.onabort = () => reject(transaction.error ?? new Error('Local storage transaction aborted'))
      }),
  )
}

export async function loadBoard(): Promise<Board | null> {
  const stored = await runTransaction<Board | undefined>('readonly', (store) => store.get(KEY))
  return stored ?? null
}

export async function saveBoard(board: Board): Promise<void> {
  await runTransaction('readwrite', (store) => store.put(board, KEY))
}

export async function clearBoard(): Promise<void> {
  await runTransaction('readwrite', (store) => store.delete(KEY))
}
