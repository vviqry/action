import { CalendarDays, CakeSlice, MessageCircle, Wallet } from 'lucide-react'
import { GENERAL_WA_LINK } from '../lib/shop.js'
import { WhatsAppIcon } from './icons.jsx'

const STEPS = [
  { icon: CakeSlice, title: 'Pilih kue', text: 'Lihat katalog, lalu tekan "Pesan via WA" pada kue yang kamu mau.' },
  { icon: CalendarDays, title: 'Pesan minimal H-3', text: 'Kirim tanggal & jam ambil paling lambat 3 hari sebelumnya, karena semua kue dibuat fresh.' },
  { icon: MessageCircle, title: 'Diskusi detail', text: 'Sampaikan ukuran, rasa, tulisan, atau contoh desain. Harga dikonfirmasi via chat.' },
  { icon: Wallet, title: 'Konfirmasi & ambil', text: 'Setelah pesanan dikonfirmasi, kue disiapkan sesuai jadwal. Ambil di Payakumbuh atau tanyakan pengantaran.' },
]

export default function HowToOrder() {
  return (
    <section id="cara-order" className="mx-auto mt-10 max-w-5xl px-4" aria-labelledby="cara-order-title">
      <div className="rounded-3xl bg-cokelat px-5 py-7 text-krem shadow-hangat sm:px-8">
        <h2 id="cara-order-title" className="text-center text-2xl font-semibold">Cara Order</h2>
        <p className="mt-1 text-center text-sm font-semibold text-krem-200">
          Pemesanan <span className="rounded-full bg-krem px-2 py-0.5 font-bold text-cokelat">minimal H-3</span>
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3 rounded-2xl bg-krem-50/10 p-4 ring-1 ring-krem/15">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emas font-display text-lg font-semibold text-cokelat">
                {i + 1}
              </span>
              <div>
                <h3 className="flex items-center gap-1.5 text-base font-semibold">
                  <s.icon className="size-4 text-emas" aria-hidden="true" />
                  {s.title}
                </h3>
                <p className="mt-0.5 text-sm leading-snug text-krem/90">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <a
          href={GENERAL_WA_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-2xl bg-krem px-5 py-3 font-bold text-cokelat transition hover:bg-krem-200"
        >
          <WhatsAppIcon className="size-5" />
          Chat Gudang Kue
        </a>
      </div>
    </section>
  )
}
