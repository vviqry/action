import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useModal } from '../lib/hooks.js'

export default function Lightbox({ product, images = [], initialIndex = 0, onClose }) {
  const open = Boolean(product) && images.length > 0
  const [idx, setIdx] = useState(initialIndex)
  const touchX = useRef(null)

  useModal(open, onClose)

  useEffect(() => {
    setIdx(initialIndex)
  }, [product, initialIndex])

  const count = images.length
  const safeIdx = idx >= 0 && idx < count ? idx : 0

  useEffect(() => {
    if (!open || count <= 1) return
    function onKey(e) {
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + count) % count)
      else if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % count)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, count])

  if (!open) return null

  const prev = () => setIdx((i) => (i - 1 + count) % count)
  const next = () => setIdx((i) => (i + 1) % count)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${product.name}`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-cokelat-700/90 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        autoFocus
        className="absolute top-4 right-4 rounded-full bg-krem p-2 text-cokelat shadow-hangat"
        aria-label="Tutup foto"
      >
        <X className="size-6" />
      </button>

      <div
        className="relative flex max-w-full items-center justify-center"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(e) => {
          if (count <= 1 || touchX.current == null) return
          const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
          touchX.current = null
          if (dx > 40) prev()
          else if (dx < -40) next()
        }}
      >
        {count > 1 && (
          <button
            type="button"
            onClick={prev}
            aria-label="Foto sebelumnya"
            className="absolute left-2 rounded-full bg-krem/95 p-2 text-cokelat shadow-hangat transition hover:bg-krem active:scale-95 sm:-left-14"
          >
            <ChevronLeft className="size-6" />
          </button>
        )}

        <img
          src={images[safeIdx]}
          alt={count > 1 ? `${product.name} (${safeIdx + 1}/${count})` : product.name}
          className="max-h-[75vh] max-w-full rounded-3xl object-contain shadow-2xl"
        />

        {count > 1 && (
          <button
            type="button"
            onClick={next}
            aria-label="Foto berikutnya"
            className="absolute right-2 rounded-full bg-krem/95 p-2 text-cokelat shadow-hangat transition hover:bg-krem active:scale-95 sm:-right-14"
          >
            <ChevronRight className="size-6" />
          </button>
        )}
      </div>

      <p className="mt-4 font-display text-xl font-semibold text-krem">
        {product.name}
        {count > 1 && <span className="ml-2 text-sm font-sans text-krem-200">({safeIdx + 1}/{count})</span>}
      </p>

      {count > 1 && (
        <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Lihat foto ${i + 1}`}
              className={`overflow-hidden rounded-xl ring-2 transition ${
                i === safeIdx ? 'ring-emas scale-105' : 'opacity-70 ring-krem/30 hover:opacity-100'
              }`}
            >
              <img src={src} alt="" className="size-12 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
