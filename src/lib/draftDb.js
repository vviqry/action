// Penyimpanan draft di IndexedDB (kapasitas ratusan MB) agar ratusan foto produk
// tidak terkena batas ~5 MB milik localStorage.

const DB_NAME = 'gudangkue-draft'
const DB_VERSION = 1
const STORE_NAME = 'drafts'
const DRAFT_KEY = 'v1'

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak tersedia'))
      return
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB'))
    req.onblocked = () => reject(new Error('IndexedDB terblokir'))
  })
}

function runTx(mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode)
        const store = tx.objectStore(STORE_NAME)
        let result
        try {
          const req = fn(store)
          if (req) req.onsuccess = () => (result = req.result)
        } catch (err) {
          db.close()
          reject(err)
          return
        }
        tx.oncomplete = () => {
          db.close()
          resolve(result)
        }
        tx.onerror = () => {
          const err = tx.error ?? new Error('Transaksi IndexedDB gagal')
          db.close()
          reject(err)
        }
        tx.onabort = () => {
          const err = tx.error ?? new Error('Transaksi IndexedDB dibatalkan')
          db.close()
          reject(err)
        }
      }),
  )
}

export function getDraftRecord() {
  return runTx('readonly', (store) => store.get(DRAFT_KEY))
}

export function putDraftRecord(value) {
  return runTx('readwrite', (store) => store.put(value, DRAFT_KEY))
}

export function deleteDraftRecord() {
  return runTx('readwrite', (store) => store.delete(DRAFT_KEY))
}
