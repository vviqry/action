import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'
import { categoryLabel, formatPrice } from '../lib/shop.js'
import ProductImage from './ProductImage.jsx'
import { WhatsAppIcon } from './icons.jsx'

export default function ProductCard({ product, images = [], onZoom, onOrder }) {
  const [idx, setIdx] = useState(0)
  const touchX = useRef(null)
  const hasPrice = formatPrice(product.price) !== 'Tanya harga'
  const minOrder = Math.max(1, product.minOrder ?? 1)
  const count = images.length
  const safeIdx = idx < count ? idx : 0

  function prev() {
    setIdx((i) => (i - 1 + count) % count)
  }
  function next() {
    setIdx((i) => (i + 1) % count)
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-krem-50 shadow-hangat ring-1 ring-krem-200">
      {count > 0 ? (
        <div
          className="relative aspect-square w-full overflow-hidden"
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null
          }}
          onTouchEnd={(e) => {
            if (count <= 1 || touchX.current == null) return
            const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
            touchX.current = null
            if (dx > 36) prev()
            else if (dx < -36) next()
          }}
        >
          <button
            type="button"
            onClick={() => onZoom(safeIdx)}
            className="group block size-full"
            aria-label={`Perbesar foto ${product.name}`}
          >
            <ProductImage
              src={images[safeIdx]}
              alt={count > 1 ? `${product.name} (${safeIdx + 1}/${count})` : product.name}
              className="size-full transition duration-300 group-hover:scale-105"
            />
            <span className="absolute top-2 right-2 rounded-full bg-cokelat/80 p-1.5 text-krem" aria-hidden="true">
              <ZoomIn className="size-4" />
            </span>
          </button>

          {count > 1 && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 rounded-full bg-cokelat/80 px-2 py-0.5 text-[11px] font-bold text-krem"
              >
                {safeIdx + 1}/{count}
              </span>
              <button
                type="button"
                onClick={prev}
                aria-label={`Foto sebelumnya untuk ${product.name}`}
                className="absolute top-1/2 left-1.5 -translate-y-1/2 rounded-full bg-krem/90 p-1 text-cokelat shadow ring-1 ring-krem-200 transition hover:bg-krem active:scale-95"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={`Foto berikutnya untuk ${product.name}`}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full bg-krem/90 p-1 text-cokelat shadow ring-1 ring-krem-200 transition hover:bg-krem active:scale-95"
              >
                <ChevronRight className="size-4" />
              </button>
              <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-cokelat/65 px-2 py-1">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIdx(i)}
                    aria-label={`Pilih foto ${i + 1} ${product.name}`}
                    aria-current={i === safeIdx ? 'true' : undefined}
                    className={`size-2 rounded-full transition ${i === safeIdx ? 'bg-krem scale-110' : 'bg-krem/45 hover:bg-krem/75'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <ProductImage src="" alt={product.name} className="aspect-square w-full" />
      )}

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[11px] font-bold tracking-wide text-karamel uppercase">{categoryLabel(product.category)}</p>
        <h3 className="mt-0.5 text-lg leading-tight font-semibold text-cokelat">{product.name}</h3>
        {product.description && (
          <p className="mt-1 line-clamp-3 text-[13px] leading-snug whitespace-pre-line text-cokelat/85">
            {product.description}
          </p>
        )}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between gap-1">
            <p className={`whitespace-nowrap font-display text-[13px] font-semibold sm:text-base ${hasPrice ? 'text-cokelat' : 'text-karamel'}`}>
              {formatPrice(product.price)}
            </p>
            {minOrder > 1 && (
              <p className="whitespace-nowrap text-[10px] font-semibold text-karamel sm:text-xs">
                Min. order: {minOrder} pcs
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOrder?.(product)}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-cokelat px-3 py-2.5 text-sm font-bold text-krem transition hover:bg-cokelat-700 active:scale-[0.98]"
          >
            <WhatsAppIcon className="size-4" />
            Pesan via WA
          </button>
        </div>
      </div>
    </article>
  )
}
