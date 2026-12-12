import { X } from 'lucide-react'
import { useModal } from '../lib/hooks.js'

export default function Lightbox({ product, src, onClose }) {
  useModal(Boolean(product), onClose)
  if (!product) return null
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
      <img
        src={src}
        alt={product.name}
        className="max-h-[80vh] max-w-full rounded-3xl object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="mt-4 font-display text-xl font-semibold text-krem">{product.name}</p>
    </div>
  )
}
