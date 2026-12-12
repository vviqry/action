import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { CakeSlice } from 'lucide-react'
import Header from './components/Header.jsx'
import FilterBar from './components/FilterBar.jsx'
import ProductCard from './components/ProductCard.jsx'
import Lightbox from './components/Lightbox.jsx'
import OrderModal from './components/OrderModal.jsx'
import HowToOrder from './components/HowToOrder.jsx'
import Footer from './components/Footer.jsx'
import FloatingWa from './components/FloatingWa.jsx'
import { GENERAL_WA_LINK, CATEGORIES } from './lib/shop.js'
import { useCatalog, useCtrlX, useMultiTap } from './lib/hooks.js'

// Panel edit dimuat terpisah agar pengunjung biasa tidak perlu mengunduhnya.
const EditorPanel = lazy(() => import('./components/EditorPanel.jsx'))

export default function App() {
  const catalog = useCatalog()
  const { products, resolveImage, isDraft } = catalog
  const [filter, setFilter] = useState('semua')
  const [zoomed, setZoomed] = useState(null)
  const [ordering, setOrdering] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const toggleEditor = useCallback(() => setEditorOpen((o) => !o), [])
  const openEditor = useCallback(() => setEditorOpen(true), [])
  useCtrlX(toggleEditor)
  const onLogoTap = useMultiTap(5, 2500, openEditor)

  const counts = useMemo(() => {
    const c = Object.fromEntries(CATEGORIES.map((k) => [k.id, 0]))
    c.semua = products.length
    for (const p of products) c[p.category] = (c[p.category] ?? 0) + 1
    return c
  }, [products])

  const visible = filter === 'semua' ? products : products.filter((p) => p.category === filter)

  return (
    <div className="min-h-dvh">
      <Header onLogoTap={onLogoTap} isDraft={isDraft} />
      <FilterBar value={filter} onChange={setFilter} counts={counts} />

      <main className="mx-auto max-w-5xl px-3 pt-2 sm:px-4">
        <h2 className="sr-only">Katalog kue</h2>
        {visible.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((p) => (
              <li key={p.id} className="flex">
                <div className="flex w-full">
                  <ProductCard
                    product={p}
                    images={p.images.map(resolveImage).filter(Boolean)}
                    onZoom={(index) => setZoomed({ product: p, index })}
                    onOrder={setOrdering}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mx-auto mt-6 max-w-sm rounded-3xl bg-krem-50 p-6 text-center ring-1 ring-krem-200">
            <CakeSlice className="mx-auto size-10 text-karamel" aria-hidden="true" />
            <p className="mt-2 font-display text-lg font-semibold">Belum ada di katalog</p>
            <p className="mt-1 text-sm text-cokelat/85">
              Menu untuk kategori ini segera hadir. Tanyakan ketersediaannya langsung lewat WhatsApp, ya!
            </p>
            <a
              href={GENERAL_WA_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-2xl bg-cokelat px-4 py-2.5 text-sm font-bold text-krem"
            >
              Tanya via WA
            </a>
          </div>
        )}
      </main>

      <HowToOrder />
      <Footer />
      <FloatingWa />

      <Lightbox
        product={zoomed?.product ?? null}
        images={zoomed ? zoomed.product.images.map(resolveImage).filter(Boolean) : []}
        initialIndex={zoomed?.index ?? 0}
        onClose={() => setZoomed(null)}
      />

      <OrderModal
        product={ordering}
        imageSrc={ordering ? resolveImage(ordering.images[0]) : ''}
        onClose={() => setOrdering(null)}
      />

      {editorOpen && (
        <Suspense fallback={null}>
          <EditorPanel catalog={catalog} onClose={() => setEditorOpen(false)} />
        </Suspense>
      )}
    </div>
  )
}
