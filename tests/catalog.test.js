import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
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
  parseMinOrderInput,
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

test('data awal products.json valid dan berisi 35 produk dalam 7 kategori', () => {
  const validated = validateProducts(initialProducts)
  assert.ok(validated)
  assert.equal(validated.length, 35)
  const counts = validated.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1
    return acc
  }, {})
  assert.deepEqual(counts, {
    'bread-roti': 3,
    'pastry-viennoiserie': 6,
    pie: 2,
    'breakfast-griddle': 3,
    'everyday-cake': 10,
    'whole-cake-torte': 7,
    dessert: 4,
  })
  for (const p of validated) {
    assert.equal(typeof p.price, 'number')
    assert.ok(p.price > 0)
    assert.ok(Number.isInteger(p.minOrder) && p.minOrder >= 1)
    assert.ok(p.price * p.minOrder >= 50000, `${p.name} total minimal harus >= Rp 50.000`)
    assert.match(formatPrice(p.price), /^Rp \d{1,3}(?:\.\d{3})*$/)
    assert.equal(p.images.length, 3, `${p.name} harus punya 3 foto`)
    for (const imgPath of p.images) {
      assert.ok(existsSync(new URL(`../public${imgPath}`, import.meta.url)), `File foto tidak ditemukan: ${imgPath}`)
    }
  }
  const byId = Object.fromEntries(validated.map((p) => [p.id, p]))
  assert.equal(byId['sweet-bread-roti-manis'].price, 7000)
  assert.equal(byId['sweet-bread-roti-manis'].minOrder, 8)
  assert.equal(byId['choux-paste-kue-sus'].minOrder, 10)
  assert.equal(byId['banana-cake'].minOrder, 2)
  assert.equal(byId['cake-pernikahan'].price, 1350000)
  assert.equal(byId['cake-pernikahan'].minOrder, 1)
  assert.equal(byId['white-chocolate-mango-panna-cotta'].price, 15000)
  assert.equal(byId['white-chocolate-mango-panna-cotta'].minOrder, 4)
})

test('kategori filter sesuai spesifikasi', () => {
  assert.deepEqual(
    CATEGORIES.map((c) => c.label),
    [
      'Semua',
      'Bread / Roti',
      'Pastry & Viennoiserie',
      'Pie',
      'Breakfast / Griddle',
      'Everyday Cake / Bolu & Brownies',
      'Whole Cake & Torte / Kue Spesial',
      'Dessert',
    ],
  )
})

test('link WhatsApp dan pesan otomatis ter-encode dengan benar', () => {
  assert.equal(WA_NUMBER, '6285169175438')
  assert.equal(INSTAGRAM_HANDLE, 'gudang.kue')
  const msg = orderMessage('Cake & Bolu Pandan')
  assert.equal(msg, 'Halo Gudang Kue, saya mau pesan Cake & Bolu Pandan sebanyak 1 pcs. Untuk tanggal: ...')
  const url = productWaLink('Cake & Bolu Pandan')
  assert.equal(
    url,
    'https://wa.me/6285169175438?text=Halo%20Gudang%20Kue%2C%20saya%20mau%20pesan%20Cake%20%26%20Bolu%20Pandan%20sebanyak%201%20pcs.%20Untuk%20tanggal%3A%20...',
  )
  const msgWithPrice = orderMessage('Sweet Bread (Roti Manis)', 7000, 8)
  assert.equal(
    msgWithPrice,
    'Halo Gudang Kue, saya mau pesan Sweet Bread (Roti Manis) sebanyak 8 pcs (harga satuan Rp 7.000, total Rp 56.000). Untuk tanggal: ...',
  )
  const urlWithPrice = productWaLink('Sweet Bread (Roti Manis)', 7000, 8)
  assert.equal(
    urlWithPrice,
    'https://wa.me/6285169175438?text=Halo%20Gudang%20Kue%2C%20saya%20mau%20pesan%20Sweet%20Bread%20(Roti%20Manis)%20sebanyak%208%20pcs%20(harga%20satuan%20Rp%207.000%2C%20total%20Rp%2056.000).%20Untuk%20tanggal%3A%20...',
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
  assert.equal(parseMinOrderInput(''), 1)
  assert.equal(parseMinOrderInput('8'), 8)
  assert.equal(parseMinOrderInput('0'), undefined)
  assert.equal(parseMinOrderInput('abc'), undefined)
  assert.equal(parseMinOrderInput('1001'), undefined)
})

test('validasi menolak payload berbahaya, path traversal, dan data localStorage rusak', () => {
  assert.equal(cleanText('  <script>\u0000Halo  ', 80), '<script>Halo')
  assert.equal(isValidImagePath('/images/products/bolu-pisang-a1b2c3.webp'), true)
  assert.equal(isValidImagePath('/images/products/../secret.webp'), false)
  assert.equal(isValidImagePath('https://evil.example/x.webp'), false)
  assert.equal(isValidImageDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false)
  assert.equal(isValidImageDataUrl('data:image/webp;base64,UklGRg=='), true)

  assert.equal(validateProduct({ id: '../evil', name: 'X', category: 'bread-roti' }), null)
  assert.equal(validateProduct({ id: 'ok', name: 'X', category: 'tidak-ada' }), null)
  assert.equal(validateProduct({ id: 'ok', name: 'X', category: 'bread-roti', minOrder: 0 }), null)
  assert.equal(validateDraft({ v: 2, products: [] }), null)
  assert.equal(validateDraft('rusak'), null)

  const draft = validateDraft({
    v: 1,
    products: [
      { id: 'banana-cake', name: 'Banana Cake', category: 'everyday-cake', description: 'Enak', price: 45000, image: '/images/products/banana-cake-12ab34.webp' },
      {
        id: 'croissant',
        name: 'Croissant',
        category: 'pastry-viennoiserie',
        description: 'Renyah',
        price: 25000,
        images: [
          '/images/products/croissant-1.webp',
          '/images/products/croissant-2.webp',
          '/images/products/croissant-3.webp',
          '/images/products/croissant-4.webp',
        ],
      },
      { id: 'BAD ID', name: 'Hacked', category: 'everyday-cake' },
    ],
    images: {
      '/images/products/banana-cake-12ab34.webp': 'data:image/webp;base64,UklGRg==',
      '/images/products/evil.png': 'data:image/png;base64,AAAA',
    },
  })
  assert.ok(draft)
  assert.equal(draft.products.length, 2)
  assert.deepEqual(draft.products[0].images, ['/images/products/banana-cake-12ab34.webp'])
  assert.equal(draft.products[1].images.length, 3)
  assert.deepEqual(Object.keys(draft.images), ['/images/products/banana-cake-12ab34.webp'])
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
