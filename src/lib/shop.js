// Konfigurasi toko & helper WhatsApp (tanpa dependensi, bisa diuji dengan `npm test`).

export const WA_NUMBER = '6285169175438'
export const INSTAGRAM_HANDLE = 'gudang.kue'
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`

export const CATEGORIES = [
  { id: 'semua', label: 'Semua' },
  { id: 'bread-roti', label: 'Bread / Roti' },
  { id: 'pastry-viennoiserie', label: 'Pastry & Viennoiserie' },
  { id: 'pie', label: 'Pie' },
  { id: 'breakfast-griddle', label: 'Breakfast / Griddle' },
  { id: 'everyday-cake', label: 'Everyday Cake / Bolu & Brownies' },
  { id: 'whole-cake-torte', label: 'Whole Cake & Torte / Kue Spesial' },
  { id: 'dessert', label: 'Dessert' },
]

/** Kategori yang boleh dipakai produk (tanpa "semua"). */
export const PRODUCT_CATEGORY_IDS = CATEGORIES.filter((c) => c.id !== 'semua').map((c) => c.id)

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? ''
}

/** Membuat link wa.me dengan pesan yang sudah di-URL-encode. */
export function waLink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`
}

/** Pesan otomatis untuk satu produk (menyertakan jumlah, harga satuan, dan total harga). */
export function orderMessage(productName, price = null, quantity = 1) {
  const qty = Math.max(1, Math.floor(Number(quantity) || 1))
  const unitPrice = formatPrice(price)
  if (unitPrice !== 'Tanya harga') {
    const totalPrice = formatPrice(price * qty)
    return `Halo Gudang Kue, saya mau pesan ${productName} sebanyak ${qty} pcs (harga satuan ${unitPrice}, total ${totalPrice}). Untuk tanggal: ...`
  }
  return `Halo Gudang Kue, saya mau pesan ${productName} sebanyak ${qty} pcs. Untuk tanggal: ...`
}

export function productWaLink(productName, price = null, quantity = 1) {
  return waLink(orderMessage(productName, price, quantity))
}

export const GENERAL_WA_LINK = waLink('Halo Gudang Kue, saya mau tanya/pesan kue. Untuk tanggal: ...')

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

/** Harga kosong/null tampil "Tanya harga" — jangan pernah mengarang harga. */
export function formatPrice(price) {
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) return 'Tanya harga'
  return rupiah.format(price).replace(/\u00a0/g, ' ')
}
