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

### Login menggunakan token GitHub

Buka dashboard pada website publik dan masukkan fine-grained personal access token akun `fikrinfl`, dengan akses ke repository `fikrinfl/fikri-portfolio` dan izin **Contents: Read and write**. Token yang masih berlaku bisa dipakai kembali. Dashboard mengakses GitHub API langsung dan token hanya disimpan selama sesi halaman. Publikasi memicu deployment GitHub Pages.
