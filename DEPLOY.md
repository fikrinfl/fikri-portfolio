# Deploy portfolio ke GitHub Pages

Situs ini adalah halaman statis tanpa proses build. Workflow `.github/workflows/pages.yml` menerbitkan isi folder proyek ke GitHub Pages setiap ada push ke `main`.

## Langkah publikasi

1. Buat repository GitHub baru untuk portfolio ini. Jika ingin alamat `https://USERNAME.github.io`, beri nama repository `USERNAME.github.io`; nama repo lain akan memakai alamat `https://USERNAME.github.io/NAMA-REPO/`.
2. Pastikan file situs dan workflow ini sudah ada di branch `main`, lalu push ke GitHub.
3. Buka **Settings → Pages** pada repository.
4. Pada **Build and deployment**, pilih **GitHub Actions** sebagai source.
5. Buka tab **Actions** dan tunggu workflow **Deploy portfolio to GitHub Pages** selesai. URL situs akan tersedia di **Settings → Pages**.

Setiap push berikutnya ke `main` akan memperbarui situs. Untuk meninjau perubahan lebih dulu, kerjakan pada branch terpisah dan merge ke `main` setelah siap.

## Catatan

- Pastikan semua informasi dan aset dalam repository boleh dipublikasikan. Repository publik membuat semua file dapat diakses orang lain.
- `inventarisasi porto/` dan `references/` berisi bahan kerja/referensi. Workflow di atas mengecualikan kedua folder itu dari situs yang diterbitkan, tetapi file tersebut tetap ada dalam repository. Jangan commit bahan privat ke repo publik.
- Workflow menerbitkan folder proyek secara langsung; aset situs seperti `assets/` ikut diterbitkan.
