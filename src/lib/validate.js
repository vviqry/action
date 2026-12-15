// Validasi data produk & draft. Semua data dari penyimpanan browser / input dianggap TIDAK tepercaya.
import { PRODUCT_CATEGORY_IDS } from './shop.js'

export const LIMITS = {
  maxProducts: 200,
  maxImagesPerProduct: 3,
  minOrderMax: 1000,
  nameMax: 80,
  descMax: 300,
  priceMax: 100_000_000,
  idMax: 60,
  // Foto: file asli maks 10 MB, tipe gambar umum saja.
  inputImageMaxBytes: 10 * 1024 * 1024,
  inputImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  // Target kompresi foto baru (~120 KB) agar ringan & cepat saat 100+ foto.
  targetImageMaxBytes: 120 * 1024,
  // Batas maksimal validasi draft (menjaga kompatibilitas draft lama hingga 350 KB).
  outputImageMaxBytes: 350 * 1024,
  imageMaxDimension: 960,
}

const ID_RE = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/
export const IMAGE_PATH_RE = /^\/images\/products\/[a-z0-9][a-z0-9-]{0,80}\.(?:webp|jpe?g|png)$/
const DATA_URL_RE = /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/
// Karakter kontrol (kecuali \n untuk deskripsi) dibuang.
const CONTROL_RE = /[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g

export function cleanText(value, max, { multiline = false } = {}) {
  if (typeof value !== 'string') return ''
  let s = value.replace(CONTROL_RE, '')
  s = multiline ? s.replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ')
  return s.trim().slice(0, max)
}

/** "8", "" -> number (>= 1). Mengembalikan undefined jika tidak valid. */
export function parseMinOrderInput(input) {
  const s = String(input ?? '').trim()
  if (s === '') return 1
  if (!/^\d{1,4}$/.test(s)) return undefined
  const n = Number(s)
  if (n < 1 || n > LIMITS.minOrderMax) return undefined
  return n
}
export function parsePriceInput(input) {
  const s = String(input ?? '').replace(/rp/i, '').replace(/[\s.,]/g, '')
  if (s === '') return null
  if (!/^\d{1,9}$/.test(s)) return undefined
  const n = Number(s)
  if (n <= 0) return null
  if (n > LIMITS.priceMax) return undefined
  return n
}

export function slugify(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
    .replace(/-+$/g, '')
}

export function uniqueId(base, existingIds) {
  const root = slugify(base) || 'kue'
  let id = root
  let i = 2
  while (existingIds.has(id)) id = `${root}-${i++}`
  return id
}

export function isValidImagePath(p) {
  return typeof p === 'string' && IMAGE_PATH_RE.test(p)
}

export function isValidImageDataUrl(d) {
  return (
    typeof d === 'string' &&
    d.length <= Math.ceil((LIMITS.outputImageMaxBytes * 4) / 3) + 64 &&
    DATA_URL_RE.test(d)
  )
}

/** Mengembalikan produk bersih atau null bila tidak valid. */
export function validateProduct(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const id = typeof raw.id === 'string' ? raw.id : ''
  if (!ID_RE.test(id)) return null
  const name = cleanText(raw.name, LIMITS.nameMax)
  if (!name) return null
  if (!PRODUCT_CATEGORY_IDS.includes(raw.category)) return null
  const description = cleanText(raw.description, LIMITS.descMax, { multiline: true })
  let price = null
  if (raw.price !== null && raw.price !== undefined && raw.price !== '') {
    if (!Number.isInteger(raw.price) || raw.price < 0 || raw.price > LIMITS.priceMax) return null
    price = raw.price > 0 ? raw.price : null
  }
  let minOrder = 1
  if (raw.minOrder !== undefined && raw.minOrder !== null && raw.minOrder !== '') {
    if (!Number.isInteger(raw.minOrder) || raw.minOrder < 1 || raw.minOrder > LIMITS.minOrderMax) return null
    minOrder = raw.minOrder
  }
  let rawImages = []
  if (raw.images !== undefined) {
    if (!Array.isArray(raw.images)) return null
    rawImages = raw.images
  } else if (raw.image !== undefined && raw.image !== null && raw.image !== '') {
    if (typeof raw.image !== 'string') return null
    rawImages = [raw.image]
  }
  const images = []
  const seenImages = new Set()
  for (const item of rawImages) {
    if (item === '' || item == null) continue
    if (!isValidImagePath(item)) return null
    if (!seenImages.has(item)) {
      seenImages.add(item)
      images.push(item)
      if (images.length >= LIMITS.maxImagesPerProduct) break
    }
  }
  return { id, name, category: raw.category, description, price, minOrder, images }
}

/** Validasi daftar produk; buang yang rusak/duplikat. */
export function validateProducts(raw) {
  if (!Array.isArray(raw)) return null
  const seen = new Set()
  const out = []
  for (const item of raw.slice(0, LIMITS.maxProducts)) {
    const p = validateProduct(item)
    if (p && !seen.has(p.id)) {
      seen.add(p.id)
      out.push(p)
    }
  }
  return out
}

/** Validasi objek draft dari localStorage. Mengembalikan null jika rusak. */
export function validateDraft(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null
  const products = validateProducts(raw.products)
  if (!products) return null
  const images = {}
  if (raw.images && typeof raw.images === 'object' && !Array.isArray(raw.images)) {
    for (const [path, data] of Object.entries(raw.images)) {
      if (isValidImagePath(path) && path.endsWith('.webp') && isValidImageDataUrl(data)) {
        images[path] = data
      }
    }
  }
  return { products, images }
}
