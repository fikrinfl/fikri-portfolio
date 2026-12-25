# Portofolio Fikri Naufal

## Arah visual

Potret monokrom mengisi bagian tengah layar. Nama Fikri Naufal melintasi foto dan menyatu dengan bidang biru di bawahnya. Garis orbit, logo, foto, hierarki teks dan isi kontak berasal dari [artboard NGIPRI IDEAS 2026](https://www.figma.com/design/U3Wt8i5aBvBDwUO9ASEU5n/NGIPRI-IDEAS-2026?node-id=3468-423).

Navigasi mengecil menjadi kapsul setelah pengunjung menggulir 68 px. Showcase memakai dua kartu per baris dengan lebar bergantian dan keterangan di dalam kartu. Kedua pola mengadaptasi [mymind](https://mymind.com/). Arsip bernomor menyandingkan judul serif dan ringkasan pekerjaan mengikuti pola [AJAG Studio](https://ajagstudio.com/work/).

## Sistem visual

| Elemen | Spesifikasi |
| --- | --- |
| Warna | Blue Resistance #000072, putih #FFFFFF, label sekunder #666666 |
| Overused Grotesk | Navigasi, pengantar, filter, metadata, kontak. Bobot 400–700 |
| DM Serif Display | Nama, pengalaman, pendidikan dan judul arsip. Bobot 400 |
| Hero desktop | Rasio 16∶9, gutter 7,55vw, potret 41,93vw, ukuran nama 26,476vw |
| Panel | Radius hingga 35 px dan bayangan 0 4px 35px #0000001a |
| Layar hingga 760 px | Potret lebih tinggi, kartu satu kolom, kontak bertumpuk |
| Gerak | Teks bergerak dari blur menuju fokus selama 1,3 detik. Preferensi reduced motion menonaktifkan efek |

Font, lisensi dan aset berada di [public/assets](public/assets/). [Token](replica/design/tokens.json) diubah menjadi CSS dengan `node replica/design/generate.mjs`. Lihat [spesifikasi komponen](replica/design/components.md) dan [hasil pengukuran kontras](replica/design/contrast.txt).

## Karya dan navigasi

- [Beranda](src/routes/index.tsx) menampilkan semua proyek yang sesuai dengan filter. Photo & Video menggabungkan tag photo dan video.
- My Work dan More Projects membuka [Work Archive](src/routes/myworks.tsx) di `/fikri-portfolio/myworks/`. Semua 14 proyek mengikuti urutan [inventaris](src/data/projects.json).
- Kartu dan baris membuka [dialog yang sama](src/components/projects.tsx). Detail menampilkan judul, deskripsi, jenis proyek, kredit, lingkup pekerjaan bernomor, dan galeri sesuai konten tiap proyek. Enam liputan Photo’s Speak berada di satu entri.
- Di dashboard, buka **Showcase Karya** lalu pilih **Edit**. Unggah gambar atau video MP4/WebM hingga 25 MB per file sebagai thumbnail. Tanpa file, kartu memakai nama pendek atau judul proyek.
- Di **Galeri modal**, unggah beberapa gambar atau tempel tautan YouTube atau Instagram lalu klik **Sisipkan**. Jika penyedia membatasi pratinjau, gunakan **Atur thumbnail** untuk memilih gambar. Seret pegangan di kiri karya atau media untuk mengatur urutan. Tombol panah juga tersedia untuk karya, galeri dan Scope of Work. Tekan Escape untuk membatalkan drag.
- Klik gambar, tautan media atau judul liputan di detail proyek untuk membuka pratinjau di halaman yang sama. Tombol tutup dan Escape kembali ke detail proyek. Gambar dan video langsung memakai penampil browser. YouTube, Instagram, Vimeo, Google Drive, TikTok dan X memakai embed jika format tautannya didukung. Penyedia dapat membatasi akses. Tautan lain memakai thumbnail yang tersedia atau iframe terbatas.
- Klik **Pratinjau modal** untuk memeriksa hasil dan **Simpan ke draf** untuk memperbarui daftar proyek. Di mode lokal, **Simpan draf** menyimpan draf dan file di browser untuk tab ini. Saat terhubung, **Terbitkan perubahan** mengirim media baru ke `public/assets/uploads/` bersama `src/data/projects.json` dalam satu commit. File lama tetap ada di repositori.
- Experience mengambil empat proyek yang ditunjuk di artboard. Pendidikan dan teks utama berasal dari [konten situs](src/data/site-content.json). Nomor, surel dan alamat mengikuti artboard. [Resume satu halaman](public/assets/Fikri-Naufal.pdf) disusun dari Figma dan inventaris, lalu disimpan sebagai PDF statis.

## Pemeriksaan

Build produksi menghasilkan HTML statis untuk beranda dan arsip. Pemeriksaan TypeScript, Biome pada berkas yang diubah dan tes end-to-end lulus. Pemeriksaan Chrome mencakup 12 ukuran layar dari 320 hingga 1920 px, filter, navigasi, dialog proyek dan pratinjau media. Drag proyek dan galeri diuji di dashboard. Urutan draf dicek setelah memuat ulang halaman.

[Preview offline](preview.html) memuat aset lokal dan menggunakan fragmen #myworks untuk arsip. Versi aplikasi memakai rute TanStack dan menyertakan dashboard admin.

Pada lebar hingga 1024 px, foto memenuhi lebar dan tinggi layar di belakang navbar dengan object-fit cover. Crop mengikuti rasio layar. Judul dan pengantar muncul sekali saat memasuki viewport, dengan transisi bayangan teks dan opasitas. Navigasi sosial berada rata kiri di baris terbawah panel Hire Me, bersebelahan dengan Download Resume. Tombol terangkat 2 px saat hover dan mengecil ke 98% saat ditekan. Roda mouse bertakik menggunakan interpolasi berbasis waktu lewat requestAnimationFrame agar durasinya konsisten pada 60 dan 120 Hz. Sentuhan dan trackpad memakai inersia browser. Preferensi reduced motion menonaktifkan efek tersebut.

## Showcase karya

The portfolio retains the original copy with grammar corrections and English project descriptions. The showcase displays all 14 projects in equal-height cards. Titles, years and roles appear inside the card on hover or keyboard focus. Hover or keyboard focus blurs the artwork by 1.25 px on desktop and dims the full card. White captions with a subtle text shadow fade in over 220 ms. Phone layouts and touch devices keep the artwork sharp. Touch devices show captions over a dark gradient by default. Drag the handles in Showcase Karya to reorder projects in the draft. The preview and archive use the same order. The DLH dialog follows popup-modal-dlh with 16 posters and 8 vertical images. The gallery switches from four columns to two on narrow screens.

Inactive filters soften until hovered or focused. The showcase heading, blue More Projects button and Hire me panel stay sharp. The hero and introduction retain a soft blur that clears on hover. The Hire Me panel has a visible drop shadow, rounded corners, space below the panel and the footer below the social links. Experience and education dates stay on one line with a 20 px mobile column gap.

Warna blur mengikuti warna teks melalui text-shadow. Pada layar hingga 380 px, kolom sosial mengikuti lebar tautan terpanjang dan tombol unduh memakai kolom fleksibel.

## Media in project details

The project dialog displays local images directly in the gallery. YouTube videos with a play icon open in a preview dialog. Closing the dialog stops the player and returns to the project gallery. Instagram, TikTok, Vimeo and other external links open directly in a new tab.
