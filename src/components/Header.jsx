import { MapPin } from 'lucide-react'

export default function Header({ onLogoTap, isDraft }) {
  return (
    <header className="relative overflow-hidden bg-krem px-5 pt-8 pb-6 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-krem-200/70 blur-2xl" />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        {/* Tap logo 5x untuk membuka mode edit di HP */}
        <button
          type="button"
          onClick={onLogoTap}
          aria-label="Logo Gudang Kue"
          className="rounded-full ring-4 ring-emas/40 shadow-hangat transition active:scale-95 select-none"
        >
          <img
            src="/logo.png"
            alt="Logo Gudang Kue"
            width="128"
            height="128"
            draggable="false"
            className="size-28 rounded-full sm:size-32"
          />
        </button>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-cokelat sm:text-5xl">Gudang Kue</h1>
        <p className="mt-2 text-base font-semibold text-karamel sm:text-lg">
          Kue homemade, dibuat fresh sesuai pesanan
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-krem-50 px-3 py-1 text-sm font-semibold text-cokelat ring-1 ring-krem-200">
          <MapPin className="size-4 text-karamel" aria-hidden="true" />
          Payakumbuh, Sumatera Barat
        </p>
        {isDraft && (
          <p className="mt-3 rounded-full bg-cokelat px-3 py-1 text-xs font-bold text-krem" role="status">
            Draft, belum dipublikasikan
          </p>
        )}
      </div>
    </header>
  )
}
