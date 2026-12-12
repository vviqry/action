import { ZoomIn } from 'lucide-react'
import { categoryLabel, formatPrice, productWaLink } from '../lib/shop.js'
import ProductImage from './ProductImage.jsx'
import { WhatsAppIcon } from './icons.jsx'

export default function ProductCard({ product, imageSrc, onZoom }) {
  const hasPrice = formatPrice(product.price) !== 'Tanya harga'
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-krem-50 shadow-hangat ring-1 ring-krem-200">
      {imageSrc ? (
        <button
          type="button"
          onClick={() => onZoom(product)}
          className="group relative block aspect-square w-full overflow-hidden"
          aria-label={`Perbesar foto ${product.name}`}
        >
          <ProductImage src={imageSrc} alt={product.name} className="size-full transition duration-300 group-hover:scale-105" />
          <span className="absolute right-2 bottom-2 rounded-full bg-cokelat/80 p-1.5 text-krem" aria-hidden="true">
            <ZoomIn className="size-4" />
          </span>
        </button>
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
          <p className={`font-display text-base font-semibold ${hasPrice ? 'text-cokelat' : 'text-karamel'}`}>
            {formatPrice(product.price)}
          </p>
          <a
            href={productWaLink(product.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-cokelat px-3 py-2.5 text-sm font-bold text-krem transition hover:bg-cokelat-700 active:scale-[0.98]"
          >
            <WhatsAppIcon className="size-4" />
            Pesan via WA
          </a>
        </div>
      </div>
    </article>
  )
}
