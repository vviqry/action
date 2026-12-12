import { GENERAL_WA_LINK } from '../lib/shop.js'
import { WhatsAppIcon } from './icons.jsx'

export default function FloatingWa() {
  return (
    <a
      href={GENERAL_WA_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp Gudang Kue"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 rounded-full bg-wa py-3 pr-4 pl-3 font-bold text-white shadow-lg shadow-cokelat/30 ring-4 ring-krem transition hover:brightness-110 active:scale-95"
    >
      <WhatsAppIcon className="size-7" />
      <span className="text-sm">Pesan</span>
    </a>
  )
}
