# Fikri Naufal — Portfolio

Portfolio website built with TanStack Start, React, TypeScript, Bun, and Ultracite/Biome. The page is statically prerendered and deployed to GitHub Pages at <https://fikrinfl.github.io/fikri-portfolio/>.

## Development

```sh
bun install
bun run dev
```

## Checks

```sh
bun run check
bun run build
bun run e2e
```

The E2E script uses the `agent-browser` CLI and a local Chromium install. Install the browser once with `bunx agent-browser install`.

## Portfolio content

Update project entries in `src/data/projects.ts` and page sections in `src/routes/index.tsx`. Put project images in `assets/`. The GitHub Actions workflow builds the static site and publishes it to Pages on every push to `main`.

## Dashboard konten

Untuk preview lokal, jalankan `bun run dev`, lalu buka `http://127.0.0.1:3000/fikri-portfolio/admin/?preview=1`. Mode ini menggunakan konten lokal, memperlihatkan perubahan secara langsung, dan menyimpan draf hanya di sessionStorage browser. Tombol Simpan draf tidak menghubungi GitHub.

### Login GitHub

Dashboard menggunakan GitHub App dengan user access token. Buat GitHub App pribadi, berikan izin repository **Contents: Read and write**, dan install hanya pada `fikrinfl/fikri-portfolio`. Callback lokal: `http://127.0.0.1:3000/fikri-portfolio/api/admin/callback`. Isi `GITHUB_APP_CLIENT_ID` dan `GITHUB_APP_CLIENT_SECRET` dalam `.env.local`, lalu restart dev server. Rahasia aplikasi tetap berada di server. Login dibatasi untuk akun GitHub pemilik repository (`fikrinfl`).

Website publik di GitHub Pages hanya dapat menyajikan file statis. Sebelum dashboard dipublikasikan, tempatkan dashboard dan API pada origin yang sama. Server pendamping dapat dijalankan menggunakan `bun run build` dan `bun run serve:admin` bersama konfigurasi rahasia, `ADMIN_ORIGIN`, dan `ADMIN_HOST` / `PORT` dari hosting yang dipilih. Set kode callback sesuai origin tersebut. Isi `VITE_ADMIN_URL` dengan URL dashboard baru pada build portfolio publik. Session server bersifat sementara dan login dapat diulang melalui GitHub.
