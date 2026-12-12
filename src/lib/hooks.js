import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import originalJson from '../data/products.json'
import { validateDraft, validateProducts } from './validate.js'

const STORAGE_KEY = 'gudangkue:draft:v1'

export const ORIGINAL_PRODUCTS = validateProducts(originalJson) ?? []

function readDraft() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    if (raw.length > 4_500_000) throw new Error('draft terlalu besar')
    const parsed = validateDraft(JSON.parse(raw))
    if (!parsed) throw new Error('draft rusak')
    return parsed
  } catch {
    // Data rusak/tidak valid: abaikan & bersihkan supaya katalog tetap tampil normal.
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    return null
  }
}

/** Buang foto draft yang sudah tidak dipakai produk mana pun. */
function pruneImages(products, images) {
  const used = new Set(products.flatMap((p) => p.images ?? []).filter(Boolean))
  return Object.fromEntries(Object.entries(images).filter(([path]) => used.has(path)))
}

/** Sumber data katalog: products.json asli, atau draft di localStorage (hanya browser ini). */
export function useCatalog() {
  const [draft, setDraft] = useState(readDraft)

  const products = draft?.products ?? ORIGINAL_PRODUCTS
  const images = useMemo(() => draft?.images ?? {}, [draft])

  /** Simpan draft baru. Mengembalikan pesan error (string) atau null bila berhasil. */
  const saveDraft = useCallback((nextProducts, nextImages = images) => {
    const clean = validateProducts(nextProducts) ?? []
    const value = { v: 1, products: clean, images: pruneImages(clean, nextImages), updatedAt: Date.now() }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      return 'Penyimpanan browser penuh. Hapus beberapa foto atau Export lalu Reset.'
    }
    setDraft({ products: value.products, images: value.images })
    return null
  }, [images])

  const resetDraft = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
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
