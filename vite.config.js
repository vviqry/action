import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Pakai header keamanan yang sama dengan vercel.json saat `npm run preview`,
// supaya CSP bisa diuji di lokal sebelum deploy.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
const previewHeaders = Object.fromEntries(
  vercel.headers[0].headers
    .filter((h) => h.key !== 'Strict-Transport-Security')
    .map((h) => [
      h.key,
      // upgrade-insecure-requests merusak preview http://localhost di beberapa browser
      h.key === 'Content-Security-Policy' ? h.value.replace('; upgrade-insecure-requests', '') : h.value,
    ]),
)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Jangan inline aset kecil sebagai data: URI agar font tetap file lokal biasa.
    assetsInlineLimit: 0,
  },
  preview: {
    headers: previewHeaders,
  },
})
