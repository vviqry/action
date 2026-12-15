import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import originalJson from '../data/products.json'
import { deleteDraftRecord, getDraftRecord, putDraftRecord } from './draftDb.js'
import { validateDraft, validateProducts } from './validate.js'

const LEGACY_STORAGE_KEY = 'gudangkue:draft:v1'

export const ORIGINAL_PRODUCTS = validateProducts(originalJson) ?? []

function removeLegacyLocalDraft() {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

function readLegacyLocalDraft() {
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return null
    if (raw.length > 5_500_000) throw new Error('draft terlalu besar')
    const parsed = validateDraft(JSON.parse(raw))
    if (!parsed) throw new Error('draft rusak')
    return parsed
  } catch {
    removeLegacyLocalDraft()
    return null
  }
}

/** Buang foto draft yang sudah tidak dipakai produk mana pun. */
function pruneImages(products, images) {
  const used = new Set(products.flatMap((p) => p.images ?? []).filter(Boolean))
  return Object.fromEntries(Object.entries(images).filter(([path]) => used.has(path)))
}

/**
 * Sumber data katalog: products.json asli, atau draft di IndexedDB browser ini
 * (otomatis memigrasikan draft lama dari localStorage bila ada).
 */
export function useCatalog() {
  const [draft, setDraft] = useState(readLegacyLocalDraft)
  const draftRef = useRef(draft)
  draftRef.current = draft

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const record = await getDraftRecord()
        if (!active) return
        if (record) {
          const parsed = validateDraft(record)
          if (parsed) {
            setDraft(parsed)
            removeLegacyLocalDraft()
            return
          }
          await deleteDraftRecord().catch(() => {})
        }
        // Migrasi otomatis draft lama dari localStorage ke IndexedDB agar foto tidak hilang.
        const legacy = draftRef.current
        if (legacy) {
          await putDraftRecord({
            v: 1,
            products: legacy.products,
            images: legacy.images,
            updatedAt: Date.now(),
          })
          removeLegacyLocalDraft()
        }
      } catch {
        /* Tetap gunakan state lokal bila IndexedDB tidak tersedia. */
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const products = draft?.products ?? ORIGINAL_PRODUCTS
  const images = useMemo(() => draft?.images ?? {}, [draft])

  /** Simpan draft baru. Mengembalikan pesan error (string) atau null bila berhasil. */
  const saveDraft = useCallback(async (nextProducts, nextImages = draftRef.current?.images ?? {}) => {
    const clean = validateProducts(nextProducts) ?? []
    const value = { v: 1, products: clean, images: pruneImages(clean, nextImages), updatedAt: Date.now() }
    try {
      await putDraftRecord(value)
      removeLegacyLocalDraft()
    } catch (err) {
      if (err?.name === 'QuotaExceededError') {
        return 'Penyimpanan browser penuh. Hapus beberapa foto atau Export lalu Reset.'
      }
      // Fallback ke localStorage bila IndexedDB diblokir (mis. mode privat ketat).
      try {
        window.localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(value))
      } catch {
        return 'Penyimpanan browser penuh atau diblokir. Coba Export lalu Reset.'
      }
    }
    const nextDraft = { products: value.products, images: value.images }
    draftRef.current = nextDraft
    setDraft(nextDraft)
    return null
  }, [])

  const resetDraft = useCallback(async () => {
    removeLegacyLocalDraft()
    try {
      await deleteDraftRecord()
    } catch {
      /* ignore */
    }
    draftRef.current = null
    setDraft(null)
  }, [])

  const resolveImage = useCallback((path) => (path ? images[path] ?? path : ''), [images])

  return { products, images, isDraft: draft !== null, saveDraft, resetDraft, resolveImage }
}

/**
 * Ctrl+X membuka/menutup mode edit — kecuali saat fokus di input/textarea/select/
 * contenteditable, supaya fungsi "cut" tetap berjalan normal.
 */
export function isEditableTarget(el) {
  if (!el || typeof el !== 'object') return false
  const tag = (el.tagName || '').toLowerCase()
  if (tag === 'textarea' || tag === 'select') return true
  if (tag === 'input') {
    const type = (el.type || 'text').toLowerCase()
    return !['button', 'checkbox', 'radio', 'submit', 'reset', 'file', 'color', 'range', 'image'].includes(type)
  }
  return Boolean(el.isContentEditable)
}

export function useCtrlX(onToggle) {
  const ref = useRef(onToggle)
  ref.current = onToggle
  useEffect(() => {
    function onKey(e) {
      if (!e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return
      if ((e.key || '').toLowerCase() !== 'x' && e.code !== 'KeyX') return
      if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) return
      e.preventDefault()
      ref.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/** Hitung tap beruntun (mis. 5x dalam 2 detik) untuk membuka mode edit di HP. */
export function useMultiTap(count, windowMs, onTrigger) {
  const taps = useRef([])
  return useCallback(() => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < windowMs), now]
    if (taps.current.length >= count) {
      taps.current = []
      onTrigger()
    }
  }, [count, windowMs, onTrigger])
}

/** Kunci scroll body saat modal terbuka & tutup dengan Escape. */
export function useModal(open, onClose) {
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && ref.current()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])
}
