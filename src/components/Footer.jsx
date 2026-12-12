import { GENERAL_WA_LINK, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/shop.js'
import { InstagramIcon, WhatsAppIcon } from './icons.jsx'

export default function Footer() {
  return (
    <footer className="mx-auto mt-10 max-w-5xl px-4 pb-28 text-center">
      <img src="/logo.png" alt="" width="56" height="56" className="mx-auto size-14 rounded-full ring-2 ring-emas/40" />
      <p className="mt-2 font-display text-lg font-semibold">Gudang Kue</p>
      <p className="text-sm text-cokelat/80">Ghost kitchen · Payakumbuh</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-krem-50 px-4 py-2 text-sm font-bold text-cokelat ring-1 ring-krem-200 hover:bg-krem-200"
        >
          <InstagramIcon className="size-4" />@{INSTAGRAM_HANDLE}
        </a>
        <a
          href={GENERAL_WA_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-krem-50 px-4 py-2 text-sm font-bold text-cokelat ring-1 ring-krem-200 hover:bg-krem-200"
        >
          <WhatsAppIcon className="size-4" />
          0851-6917-5438
        </a>
      </div>
      <p className="mt-6 text-xs text-cokelat/70">© {new Date().getFullYear()} Gudang Kue. Dibuat fresh dengan sepenuh hati.</p>
    </footer>
  )
}
