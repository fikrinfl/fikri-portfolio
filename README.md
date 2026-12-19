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

Buka <https://fikrinfl.github.io/fikri-portfolio/admin/>. Buat fine-grained personal access token untuk repo ini dengan **Contents: Read and write**. Token hanya berlaku selama tab dashboard terbuka. Edit proyek, simpan ke draf, lalu pilih **Terbitkan perubahan** untuk mengirim commit dan menjalankan deploy Pages.
