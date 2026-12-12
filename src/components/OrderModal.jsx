import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { categoryLabel, formatPrice, productWaLink } from '../lib/shop.js'
import { useModal } from '../lib/hooks.js'
import ProductImage from './ProductImage.jsx'
import { WhatsAppIcon } from './icons.jsx'

export default function OrderModal({ product, imageSrc, onClose }) {
  const open = Boolean(product)
  const minOrder = Math.max(1, product?.minOrder ?? 1)
  const [qtyText, setQtyText] = useState(String(minOrder))
  const [warning, setWarning] = useState('')
  const closeBtnRef = useRef(null)

  useModal(open, onClose)

  useEffect(() => {
    if (!product) return
    const min = Math.max(1, product.minOrder ?? 1)
    setQtyText(String(min))
    setWarning('')
  }, [product])

  if (!product) return null

  const parsed = Number.parseInt(qtyText, 10)
  const qty = Number.isFinite(parsed) && parsed >= minOrder ? parsed : minOrder
  const hasPrice = formatPrice(product.price) !== 'Tanya harga'
  const totalText = hasPrice ? formatPrice(product.price * qty) : 'Konfirmasi via WA'
  const minWarning = `Minimal pemesanan untuk produk ini adalah ${minOrder} pcs (minimal transaksi Rp 50.000).`

  function handleDecrease() {
    const current = Number.isFinite(parsed) ? parsed : minOrder
    if (current <= minOrder) {
      setQtyText(String(minOrder))
      setWarning(minWarning)
      return
    }
    setWarning('')
    setQtyText(String(current - 1))
  }

  function handleIncrease() {
    const current = Number.isFinite(parsed) && parsed >= minOrder ? parsed : minOrder
    setWarning('')
    setQtyText(String(Math.min(1000, current + 1)))
  }

  function handleInputChange(e) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4)
    setQtyText(digits)
    const n = Number.parseInt(digits, 10)
    if (digits !== '' && Number.isFinite(n) && n < minOrder) {
      setWarning(minWarning)
    } else {
      setWarning('')
    }
  }

  function handleInputBlur() {
    if (!Number.isFinite(parsed) || parsed < minOrder) {
      setQtyText(String(minOrder))
      setWarning(minWarning)
    } else if (parsed > 1000) {
      setQtyText('1000')
      setWarning('')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-cokelat-700/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-krem p-5 shadow-2xl ring-1 ring-krem-200 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <ProductImage
              src={imageSrc}
              alt={product.name}
              className="size-16 shrink-0 rounded-2xl ring-1 ring-krem-200 [&_svg]:size-6 [&_span]:hidden"
            />
            <div>
              <p className="text-[11px] font-bold tracking-wide text-karamel uppercase">
                {categoryLabel(product.category)}
              </p>
              <h2 id="order-modal-title" className="text-xl leading-tight font-semibold text-cokelat">
                {product.name}
              </h2>
              <p className="mt-0.5 text-sm font-bold text-cokelat">
                {formatPrice(product.price)}
                {hasPrice && <span className="font-normal text-cokelat/75"> / pcs</span>}
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Tutup jendela pesan"
            className="rounded-xl bg-krem-50 p-2 text-cokelat ring-1 ring-krem-200 hover:bg-krem-200"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-krem-50 p-4 ring-1 ring-krem-200">
          <div className="flex items-center justify-between gap-3">
            <div>
              <label htmlFor="order-qty-input" className="text-sm font-bold text-cokelat">
                Jumlah pesanan
              </label>
              {minOrder > 1 && (
                <p className="text-xs font-semibold text-karamel">Min. order: {minOrder} pcs</p>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDecrease}
                aria-label="Kurangi jumlah"
                className="flex size-10 items-center justify-center rounded-xl bg-krem text-cokelat ring-1 ring-krem-200 transition hover:bg-krem-200 active:scale-95"
              >
                <Minus className="size-4" />
              </button>
              <input
                id="order-qty-input"
                type="text"
                inputMode="numeric"
                value={qtyText}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                aria-label="Jumlah pcs"
                className="h-10 w-16 rounded-xl bg-white text-center font-display text-lg font-semibold text-cokelat ring-1 ring-krem-200 focus:ring-2 focus:ring-karamel focus:outline-none"
              />
              <button
                type="button"
                onClick={handleIncrease}
                aria-label="Tambah jumlah"
                className="flex size-10 items-center justify-center rounded-xl bg-krem text-cokelat ring-1 ring-krem-200 transition hover:bg-krem-200 active:scale-95"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          {warning && (
            <p role="alert" className="mt-3 rounded-xl bg-emas/20 px-3 py-2 text-xs font-bold text-cokelat">
              {warning}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-krem-200 pt-3">
            <span className="text-sm font-semibold text-cokelat/80">Total estimasi ({qty} pcs)</span>
            <span className="font-display text-xl font-semibold text-cokelat">{totalText}</span>
          </div>
        </div>

        <a
          href={productWaLink(product.name, product.price, qty)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            if (!Number.isFinite(parsed) || parsed < minOrder) {
              setQtyText(String(minOrder))
            }
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-cokelat px-4 py-3 text-base font-bold text-krem shadow-hangat transition hover:bg-cokelat-700 active:scale-[0.98]"
        >
          <WhatsAppIcon className="size-5" />
          Pesan via WA ({qty} pcs)
        </a>
      </div>
    </div>
  )
}
