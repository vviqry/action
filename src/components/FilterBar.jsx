import { CATEGORIES } from '../lib/shop.js'

export default function FilterBar({ value, onChange, counts }) {
  return (
    <nav aria-label="Filter kategori" className="sticky top-0 z-20 bg-krem/95 py-3 backdrop-blur supports-[backdrop-filter]:bg-krem/80">
      <div className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {CATEGORIES.map((c) => {
          const active = c.id === value
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange(c.id)}
              aria-pressed={active}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                active
                  ? 'bg-cokelat text-krem shadow-hangat'
                  : 'bg-krem-50 text-cokelat ring-1 ring-krem-200 hover:bg-krem-200'
              }`}
            >
              {c.label}
              <span className={`ml-1.5 text-xs ${active ? 'text-krem-200' : 'text-karamel'}`}>{counts[c.id] ?? 0}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
