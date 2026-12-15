// Kompres foto di browser ke WebP memakai canvas (tanpa library, tanpa upload ke server).
import { LIMITS } from './validate.js'

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('File bukan gambar yang valid.'))
    }
    img.src = url
  })
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = () => reject(new Error('Gagal membaca foto.'))
    r.readAsDataURL(blob)
  })
}

/** Cek tipe & ukuran file sebelum diproses. Melempar Error dengan pesan Bahasa Indonesia. */
export function checkImageFile(file) {
  if (!file) throw new Error('Tidak ada file dipilih.')
  if (!LIMITS.inputImageTypes.includes(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.')
  }
  if (file.size > LIMITS.inputImageMaxBytes) {
    throw new Error('Ukuran foto maksimal 10 MB.')
  }
}

/**
 * Kompres ke WebP, sisi terpanjang maks 960px, target ukuran akhir <= ~120 KB.
 * Mengembalikan data URL "data:image/webp;base64,...".
 */
export async function compressToWebp(file) {
  checkImageFile(file)
  const img = await loadImage(file)
  if (!img.naturalWidth || !img.naturalHeight) throw new Error('Foto tidak bisa dibaca.')

  let maxDim = LIMITS.imageMaxDimension
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * scale))
    const h = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)

    for (const q of [0.8, 0.68, 0.56, 0.45]) {
      const blob = await canvasToBlob(canvas, q)
      if (!blob || blob.type !== 'image/webp') {
        throw new Error('Browser ini tidak mendukung kompres WebP. Coba Chrome/Edge/Firefox terbaru.')
      }
      if (blob.size <= LIMITS.targetImageMaxBytes) return blobToDataUrl(blob)
    }
    maxDim = Math.round(maxDim * 0.75)
  }
  throw new Error('Foto terlalu besar meski sudah dikompres. Coba foto lain.')
}
