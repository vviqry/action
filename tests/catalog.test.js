import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  CATEGORIES,
  WA_NUMBER,
  INSTAGRAM_HANDLE,
  orderMessage,
  productWaLink,
  formatPrice,
} from '../src/lib/shop.js'
import {
  cleanText,
  parsePriceInput,
  slugify,
  uniqueId,
  validateProduct,
  validateProducts,
  validateDraft,
  isValidImagePath,
  isValidImageDataUrl,
} from '../src/lib/validate.js'
import { createZip, crc32 } from '../src/lib/zip.js'

const initialProducts = JSON.parse(
  readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8'),
)

test('data awal products.json valid dan berisi 6 produk yang diminta', () => {
  const validated = validateProducts(initialProducts)
  assert.ok(validated)
  assert.equal(validated.length, 6)
  assert.deepEqual(
    validated.map((p) => p.name),
    [
      'Black Forest',
      'Bolu Pisang',
      'Chiffon Pandan',
      'Cake Moka Kacang',
      'Custom Cake Ulang Tahun',
      'Cake Tema Princess',
    ],
  )
  for (const p of validated) {
    assert.equal(p.price, null)
    assert.equal(formatPrice(p.price), 'Tanya harga')
  }
})

test('kategori filter sesuai spesifikasi', () => {
  assert.deepEqual(
    CATEGORIES.map((c) => c.label),
    ['Semua', 'Kue Ulang Tahun', 'Cake & Bolu', 'Kue Lebaran'],
  )
})

test('link WhatsApp dan pesan otomatis ter-encode dengan benar', () => {
  assert.equal(WA_NUMBER, '6285169175438')
  assert.equal(INSTAGRAM_HANDLE, 'gudang.pastry')
  const msg = orderMessage('Cake & Bolu Pandan')
  assert.equal(msg, 'Halo Gudang Kue, saya mau pesan Cake & Bolu Pandan. Untuk tanggal: ...')
  const url = productWaLink('Cake & Bolu Pandan')
  assert.equal(
    url,
    'https://wa.me/6285169175438?text=Halo%20Gudang%20Kue%2C%20saya%20mau%20pesan%20Cake%20%26%20Bolu%20Pandan.%20Untuk%20tanggal%3A%20...',
  )
})

test('formatPrice tidak pernah mengarang harga saat kosong atau tidak valid', () => {
  assert.equal(formatPrice(null), 'Tanya harga')
  assert.equal(formatPrice(undefined), 'Tanya harga')
  assert.equal(formatPrice(0), 'Tanya harga')
  assert.equal(formatPrice(-10000), 'Tanya harga')
  assert.equal(formatPrice(NaN), 'Tanya harga')
  assert.equal(formatPrice(150000), 'Rp 150.000')
})

test('parsePriceInput membersihkan format Rupiah dan menolak input invalid', () => {
  assert.equal(parsePriceInput(''), null)
  assert.equal(parsePriceInput('0'), null)
  assert.equal(parsePriceInput('Rp 150.000'), 150000)
  assert.equal(parsePriceInput('85000'), 85000)
  assert.equal(parsePriceInput('abc'), undefined)
  assert.equal(parsePriceInput('999999999'), undefined)
})

test('validasi menolak payload berbahaya, path traversal, dan data localStorage rusak', () => {
  assert.equal(cleanText('  <script>\u0000Halo  ', 80), '<script>Halo')
  assert.equal(isValidImagePath('/images/products/bolu-pisang-a1b2c3.webp'), true)
  assert.equal(isValidImagePath('/images/products/../secret.webp'), false)
  assert.equal(isValidImagePath('https://evil.example/x.webp'), false)
  assert.equal(isValidImageDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false)
  assert.equal(isValidImageDataUrl('data:image/webp;base64,UklGRg=='), true)

  assert.equal(validateProduct({ id: '../evil', name: 'X', category: 'cake-bolu' }), null)
  assert.equal(validateProduct({ id: 'ok', name: 'X', category: 'tidak-ada' }), null)
  assert.equal(validateDraft({ v: 2, products: [] }), null)
  assert.equal(validateDraft('rusak'), null)

  const draft = validateDraft({
    v: 1,
    products: [
      { id: 'bolu-pisang', name: 'Bolu Pisang', category: 'cake-bolu', description: 'Enak', price: 45000, image: '/images/products/bolu-pisang-12ab34.webp' },
      { id: 'BAD ID', name: 'Hacked', category: 'cake-bolu' },
    ],
    images: {
      '/images/products/bolu-pisang-12ab34.webp': 'data:image/webp;base64,UklGRg==',
      '/images/products/evil.png': 'data:image/png;base64,AAAA',
    },
  })
  assert.ok(draft)
  assert.equal(draft.products.length, 1)
  assert.deepEqual(Object.keys(draft.images), ['/images/products/bolu-pisang-12ab34.webp'])
})

test('slugify dan uniqueId menghasilkan ID aman tanpa duplikat', () => {
  assert.equal(slugify('Kue Nastar & Keju!'), 'kue-nastar-keju')
  const existing = new Set(['bolu-pisang', 'bolu-pisang-2'])
  assert.equal(uniqueId('Bolu Pisang', existing), 'bolu-pisang-3')
})

test('createZip menghasilkan arsip ZIP valid dengan header PK dan CRC32 benar', () => {
  const data = new TextEncoder().encode('hello')
  assert.equal(crc32(data), 0x3610a686)
  const zip = createZip([{ path: 'src/data/products.json', data }], new Date('2026-12-12T10:00:00Z'))
  assert.equal(zip[0], 0x50) // 'P'
  assert.equal(zip[1], 0x4b) // 'K'
  assert.equal(zip[2], 0x03)
  assert.equal(zip[3], 0x04)
})
