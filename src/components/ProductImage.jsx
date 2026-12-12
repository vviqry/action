import { useEffect, useState } from 'react'
import { Cake } from 'lucide-react'

/** Foto produk, atau ilustrasi placeholder bila foto belum ada / gagal dimuat. */
export default function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} (foto menyusul)`}
        className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-krem-200 via-krem-50 to-krem-200 text-karamel ${className}`}
      >
        <Cake className="size-10" strokeWidth={1.5} aria-hidden="true" />
        <span className="text-[11px] font-bold">Foto menyusul</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}
