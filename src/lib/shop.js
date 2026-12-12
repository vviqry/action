// Konfigurasi toko & helper WhatsApp (tanpa dependensi, bisa diuji dengan `npm test`).

export const WA_NUMBER = '6285169175438'
export const INSTAGRAM_HANDLE = 'gudang.pastry'
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`

export const CATEGORIES = [
  { id: 'semua', label: 'Semua' },
  { id: 'ulang-tahun', label: 'Kue Ulang Tahun' },
  { id: 'cake-bolu', label: 'Cake & Bolu' },
  { id: 'lebaran', label: 'Kue Lebaran' },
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

/** Pesan otomatis untuk satu produk. */
export function orderMessage(productName) {
  return `Halo Gudang Kue, saya mau pesan ${productName}. Untuk tanggal: ...`
}

export function productWaLink(productName) {
  return waLink(orderMessage(productName))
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
