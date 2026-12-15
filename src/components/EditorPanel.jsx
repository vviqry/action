import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Download,
  FileJson,
  ImagePlus,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import { CATEGORIES, categoryLabel, formatPrice } from '../lib/shop.js'
import { LIMITS, parseMinOrderInput, parsePriceInput, uniqueId, cleanText } from '../lib/validate.js'
import { compressToWebp } from '../lib/image.js'
import { createZip, dataUrlToBytes, downloadBlob } from '../lib/zip.js'
import { useModal } from '../lib/hooks.js'
import ProductImage from './ProductImage.jsx'

const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'semua')

function randomSuffix() {
  const b = new Uint8Array(3)
  crypto.getRandomValues(b)
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

const btn =
  'inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-bold transition active:scale-[0.98] disabled:opacity-50'
const btnPrimary = `${btn} bg-cokelat text-krem hover:bg-cokelat-700`
const btnSoft = `${btn} bg-krem-50 text-cokelat ring-1 ring-krem-200 hover:bg-krem-200`
const iconBtn =
  'rounded-xl p-2 text-cokelat ring-1 ring-krem-200 bg-krem-50 hover:bg-krem-200 disabled:opacity-30 disabled:hover:bg-krem-50'
const field =
  'mt-1 w-full rounded-2xl border-0 bg-white px-3 py-2.5 text-base text-cokelat ring-1 ring-krem-200 placeholder:text-cokelat/45 focus:ring-2 focus:ring-karamel focus:outline-none'

export default function EditorPanel({ catalog, onClose }) {
  const { products, images, isDraft, saveDraft, resetDraft, resolveImage } = catalog
  const [form, setForm] = useState(null) // null = daftar produk, object = sedang edit/tambah
  const [notice, setNotice] = useState(null) // { type: 'ok' | 'error', text }
  const headingRef = useRef(null)

  useModal(true, () => (form ? setForm(null) : onClose()))
  useEffect(() => headingRef.current?.focus(), [])

  function flash(type, text) {
    setNotice({ type, text })
  }

  async function commit(nextProducts, nextImages) {
    const err = await saveDraft(nextProducts, nextImages)
    if (err) flash('error', err)
    return !err
  }

  async function move(index, dir) {
    const j = index + dir
    if (j < 0 || j >= products.length) return
    const next = [...products]
    ;[next[index], next[j]] = [next[j], next[index]]
    if (await commit(next)) setNotice(null)
  }

  async function remove(p) {
    if (!window.confirm(`Hapus "${p.name}" dari katalog (draft)?`)) return
    if (await commit(products.filter((x) => x.id !== p.id))) flash('ok', `"${p.name}" dihapus dari draft.`)
  }

  async function handleReset() {
    if (!window.confirm('Reset semua perubahan dan kembali ke data asli (products.json)? Draft & foto baru di browser ini akan hilang.')) return
    await resetDraft()
    setForm(null)
    flash('ok', 'Draft dihapus. Katalog kembali ke data asli.')
  }

  function newImageFiles() {
    const seen = new Set()
    const out = []
    for (const p of products) {
      for (const path of p.images) {
        if (path && images[path] && !seen.has(path)) {
          seen.add(path)
          out.push({ path: `public${path}`, data: dataUrlToBytes(images[path]) })
        }
      }
    }
    return out
  }

  function productsJsonText() {
    return `${JSON.stringify(products, null, 2)}\n`
  }

  function handleExport() {
    try {
      const enc = new TextEncoder()
      const files = [{ path: 'src/data/products.json', data: enc.encode(productsJsonText()) }, ...newImageFiles()]
      const zip = createZip(files)
      downloadBlob(new Blob([zip], { type: 'application/zip' }), 'gudang-kue-export.zip')
      flash(
        'ok',
        `Export berhasil: products.json + ${files.length - 1} foto baru. Ekstrak ZIP ke folder proyek (timpa file lama), lalu commit & push.`,
      )
    } catch {
      flash('error', 'Export gagal. Coba lagi.')
    }
  }

  function handleExportJsonOnly() {
    downloadBlob(new Blob([productsJsonText()], { type: 'application/json' }), 'products.json')
    flash('ok', 'products.json diunduh. Taruh di src/data/products.json.')
  }

  async function handleSaveForm(values) {
    const ids = new Set(products.map((p) => p.id))
    const isNew = !values.id
    const id = isNew ? uniqueId(values.name, ids) : values.id
    const nextImages = { ...images }
    const savedImages = []
    for (const item of values.photos.slice(0, LIMITS.maxImagesPerProduct)) {
      if (item.dataUrl) {
        const path = `/images/products/${id}-${randomSuffix()}.webp`
        nextImages[path] = item.dataUrl
        savedImages.push(path)
      } else if (item.path) {
        savedImages.push(item.path)
      }
    }
    const product = {
      id,
      name: values.name,
      category: values.category,
      description: values.description,
      price: values.price,
      minOrder: values.minOrder,
      images: savedImages,
    }
    const next = isNew ? [...products, product] : products.map((p) => (p.id === id ? product : p))
    if (await commit(next, nextImages)) {
      setForm(null)
      flash('ok', isNew ? `"${product.name}" ditambahkan ke draft.` : `"${product.name}" disimpan ke draft.`)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-cokelat-700/50 backdrop-blur-sm" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        className="flex h-full w-full max-w-lg flex-col bg-krem shadow-2xl sm:rounded-l-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Kepala panel */}
        <div className="flex items-start justify-between gap-3 border-b border-krem-200 px-4 pt-4 pb-3">
          <div>
            <h2 id="editor-title" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">
              Mode Edit
            </h2>
            {isDraft ? (
              <p className="mt-1 inline-block rounded-full bg-cokelat px-2.5 py-0.5 text-xs font-bold text-krem">
                Draft, belum dipublikasikan
              </p>
            ) : (
              <p className="mt-1 text-xs font-semibold text-cokelat/75">Belum ada perubahan. Sama dengan versi publik.</p>
            )}
          </div>
          <button type="button" onClick={onClose} className={iconBtn} aria-label="Tutup mode edit (Ctrl+X)">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {notice && (
            <p
              role={notice.type === 'error' ? 'alert' : 'status'}
              className={`mb-3 rounded-2xl px-3 py-2 text-sm font-semibold ${
                notice.type === 'error' ? 'bg-red-100 text-red-900' : 'bg-krem-50 text-cokelat ring-1 ring-krem-200'
              }`}
            >
              {notice.text}
            </p>
          )}

          {form ? (
            <ProductForm
              key={form.id || 'new'}
              initial={form}
              resolveImage={resolveImage}
              onCancel={() => setForm(null)}
              onSave={handleSaveForm}
            />
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={products.length >= LIMITS.maxProducts}
                  onClick={() => {
                    setNotice(null)
                    setForm({ id: '', name: '', category: PRODUCT_CATEGORIES[0]?.id ?? 'bread-roti', description: '', price: null, minOrder: 1, images: [] })
                  }}
                >
                  <Plus className="size-4" /> Tambah
                </button>
                <button type="button" className={btnSoft} onClick={handleExport}>
                  <Download className="size-4" /> Export
                </button>
                <button type="button" className={btnSoft} onClick={handleReset} disabled={!isDraft}>
                  <RotateCcw className="size-4" /> Reset
                </button>
              </div>
              <button
                type="button"
                onClick={handleExportJsonOnly}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-karamel underline underline-offset-2"
              >
                <FileJson className="size-3.5" /> Unduh products.json saja
              </button>

              <ul className="mt-4 space-y-2">
                {products.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-krem-50 p-2 ring-1 ring-krem-200">
                    <ProductImage src={resolveImage(p.images[0])} alt={p.name} className="size-14 shrink-0 rounded-xl [&_svg]:size-6 [&_span]:hidden" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{p.name}</p>
                      <p className="truncate text-xs text-cokelat/75">
                        {categoryLabel(p.category)} · {formatPrice(p.price)}
                        {p.minOrder > 1 ? ` · Min. ${p.minOrder} pcs` : ''}
                        {p.images.length > 0 ? ` · ${p.images.length} foto` : ''}
                        {p.images.some((path) => images[path]) ? ' (baru)' : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Naikkan ${p.name}`}>
                        <ArrowUp className="size-4" />
                      </button>
                      <button
                        type="button"
                        className={iconBtn}
                        onClick={() => move(i, 1)}
                        disabled={i === products.length - 1}
                        aria-label={`Turunkan ${p.name}`}
                      >
                        <ArrowDown className="size-4" />
                      </button>
                      <button type="button" className={iconBtn} onClick={() => { setNotice(null); setForm(p) }} aria-label={`Ubah ${p.name}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" className={`${iconBtn} text-red-800`} onClick={() => remove(p)} aria-label={`Hapus ${p.name}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                ))}
                {products.length === 0 && (
                  <li className="rounded-2xl bg-krem-50 p-4 text-center text-sm">Katalog kosong. Tekan “Tambah”.</li>
                )}
              </ul>

              <PublishGuide />
            </>
          )}
        </div>
      </aside>
    </div>
  )
}

function ProductForm({ initial, resolveImage, onCancel, onSave }) {
  const [name, setName] = useState(initial.name)
  const [category, setCategory] = useState(initial.category)
  const [priceText, setPriceText] = useState(initial.price ? String(initial.price) : '')
  const [minOrderText, setMinOrderText] = useState(String(Math.max(1, initial.minOrder ?? 1)))
  const [description, setDescription] = useState(initial.description)
  const [photos, setPhotos] = useState(() => (initial.images ?? []).map((path) => ({ path })))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  async function onPickFiles(e) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!files.length) return
    const remaining = LIMITS.maxImagesPerProduct - photos.length
    if (remaining <= 0) return
    setError('')
    setBusy(true)
    try {
      const added = []
      for (const file of files.slice(0, remaining)) {
        added.push({ dataUrl: await compressToWebp(file) })
      }
      setPhotos((prev) => [...prev, ...added].slice(0, LIMITS.maxImagesPerProduct))
      if (files.length > remaining) {
        setError(`Maksimal ${LIMITS.maxImagesPerProduct} foto per produk; ${remaining} foto pertama ditambahkan.`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Foto gagal diproses.')
    } finally {
      setBusy(false)
    }
  }

  function movePhotoLeft(index) {
    if (index <= 0) return
    setPhotos((prev) => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next
    })
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  function submit(e) {
    e.preventDefault()
    const cleanName = cleanText(name, LIMITS.nameMax)
    if (!cleanName) return setError('Nama kue wajib diisi.')
    if (!PRODUCT_CATEGORIES.some((c) => c.id === category)) return setError('Pilih kategori.')
    const price = parsePriceInput(priceText)
    if (price === undefined) return setError('Harga hanya boleh angka (maks. Rp 100.000.000), atau kosongkan untuk "Tanya harga".')
    const minOrder = parseMinOrderInput(minOrderText)
    if (minOrder === undefined) return setError(`Minimal order harus angka 1–${LIMITS.minOrderMax}.`)
    onSave({
      id: initial.id,
      name: cleanName,
      category,
      description: cleanText(description, LIMITS.descMax, { multiline: true }),
      price,
      minOrder,
      photos,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h3 className="text-xl font-semibold">{initial.id ? `Ubah: ${initial.name}` : 'Tambah produk'}</h3>

      <div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">
            Foto ({photos.length}/{LIMITS.maxImagesPerProduct})
          </span>
          <span className="text-xs text-cokelat/75">Maks {LIMITS.maxImagesPerProduct} foto</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {photos.map((item, i) => {
            const src = item.dataUrl || resolveImage(item.path)
            return (
              <div key={`${item.path ?? 'new'}-${i}`} className="relative overflow-hidden rounded-2xl bg-krem-50 ring-1 ring-krem-200">
                <ProductImage src={src} alt={`${name || 'Produk'} ${i + 1}`} className="aspect-square w-full" />
                {i === 0 && (
                  <span className="absolute top-1.5 left-1.5 rounded-full bg-cokelat/85 px-2 py-0.5 text-[10px] font-bold text-krem">
                    Utama
                  </span>
                )}
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1">
                  {i > 0 ? (
                    <button
                      type="button"
                      onClick={() => movePhotoLeft(i)}
                      aria-label={`Geser foto ${i + 1} ke kiri`}
                      className="rounded-lg bg-krem/95 p-1 text-cokelat shadow ring-1 ring-krem-200 hover:bg-krem"
                    >
                      <ArrowLeft className="size-3.5" />
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label={`Hapus foto ${i + 1}`}
                    className="rounded-lg bg-krem/95 p-1 text-red-800 shadow ring-1 ring-krem-200 hover:bg-red-50"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            )
          })}

          {photos.length < LIMITS.maxImagesPerProduct && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-emas/60 bg-krem-50 p-2 text-center text-xs font-bold text-karamel transition hover:bg-krem-200 disabled:opacity-50"
            >
              <ImagePlus className="size-5" />
              <span>{busy ? 'Mengompres…' : 'Tambah foto'}</span>
            </button>
          )}
        </div>
        <p className="mt-1.5 text-xs text-cokelat/75">
          JPG/PNG/WebP, maks 10 MB per foto. Otomatis dikompres ke WebP.
        </p>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept={LIMITS.inputImageTypes.join(',')}
          className="hidden"
          onChange={onPickFiles}
        />
      </div>

      <label className="block">
        <span className="text-sm font-bold">Nama kue *</span>
        <input
          className={field}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={LIMITS.nameMax}
          required
          placeholder="mis. Croissant"
        />
      </label>

      <label className="block">
        <span className="text-sm font-bold">Kategori</span>
        <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-bold">Harga (Rp)</span>
          <input
            className={field}
            value={priceText}
            onChange={(e) => setPriceText(e.target.value.slice(0, 15))}
            inputMode="numeric"
            placeholder='Kosongkan = "Tanya harga"'
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold">Min. order (pcs)</span>
          <input
            className={field}
            value={minOrderText}
            onChange={(e) => setMinOrderText(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            placeholder="1"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-bold">Deskripsi</span>
        <textarea
          className={`${field} min-h-24`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={LIMITS.descMax}
          rows={3}
        />
        <span className="text-xs text-cokelat/70">
          {description.length}/{LIMITS.descMax}
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-2xl bg-red-100 px-3 py-2 text-sm font-semibold text-red-900">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" className={`${btnPrimary} flex-1`} disabled={busy}>
          Simpan ke draft
        </button>
        <button type="button" className={btnSoft} onClick={onCancel}>
          Batal
        </button>
      </div>
    </form>
  )
}

function PublishGuide() {
  return (
    <details className="mt-6 rounded-2xl bg-krem-50 p-4 ring-1 ring-krem-200" open>
      <summary className="flex cursor-pointer items-center gap-1.5 font-bold">
        <Info className="size-4 text-karamel" /> Cara publish lewat GitHub
      </summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-snug">
        <li>Perubahan di sini hanya tersimpan di browser ini (draft), pengunjung belum melihatnya.</li>
        <li>
          Tekan <b>Export</b> → dapat <code>gudang-kue-export.zip</code>.
        </li>
        <li>
          Ekstrak ke folder proyek & timpa file lama (<code>src/data/products.json</code> dan{' '}
          <code>public/images/products/</code>).
        </li>
        <li>
          Commit & push ke GitHub (GitHub Desktop, atau <code>git add . &amp;&amp; git commit -m &quot;update menu&quot; &amp;&amp; git push</code>).
        </li>
        <li>Vercel otomatis deploy ±1 menit. Setelah tampil, tekan <b>Reset</b> di sini.</li>
      </ol>
      <p className="mt-2 text-xs text-cokelat/75">Tanpa komputer? Upload file lewat github.com → repo → “Add file” → “Upload files”.</p>
    </details>
  )
}
