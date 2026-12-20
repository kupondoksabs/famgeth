# Panduan desain Famgeth (berdasarkan sistem desain Uber)

Tampilan monokrom, datar, dan tegas: hitam dan putih membawa hampir semua permukaan, abu-abu membentuk tingkat teks, dan warna hanya muncul untuk fokus, tautan, serta status. Semua nilai ada sebagai token di `css/app.css` (`:root`). Jangan menulis angka atau hex mentah di komponen.

## 1. Prinsip
- **Hitam dan putih dulu.** Header hitam, halaman putih, inversi hitam/putih sebagai penanda (kegiatan berlangsung, tile aktif). Tema gelap membalik token, bukan menambah warna.
- **Tanpa bayangan dan blur.** Kedalaman dibentuk dari isi tonal (`--subtle`, `--card`) dan garis tipis `--line`. Hover, aktif, dan fokus digambar dengan overlay `box-shadow` inset, tidak mengubah ukuran atau tata letak.
- **Dua ukuran kontrol.** Pil 36 px (`--r-full`, padding 10×12, huruf 14 px) untuk aksi ringkas; CTA 48 px (`--r-md`, padding 14×25, huruf 16 px) untuk aksi utama (`.cta`, tombol Simpan di Kas). Di layar sentuh semua kontrol minimal 44 px.
- **Tiga bobot huruf.** 400 untuk bacaan, 500 untuk apa pun yang interaktif atau berlabel, 700 hanya untuk judul tampilan (Manrope, 24 px ke atas). Letter-spacing selalu normal; tidak ada huruf kapital semua.

## 2. Token
| Kelompok | Token |
|---|---|
| Permukaan | `--bg` `--card` `--subtle` (#EFEFEF) `--chip` (#E2E2E2) |
| Teks | `--ink` (#000) `--body` (#333) `--mute` (#5E5E5E) `--mute-inv` (#A6A6A6) `--dis` |
| Aksi | `--ac` / `--ac-ink` (hitam di tema terang, putih di tema gelap) |
| Tautan & fokus | `--link` (#175BCC), `--focus` (#276EF1) |
| Batas | `--line` (garis tipis dekoratif), `--field` (batas kolom input, ≥3:1) |
| Overlay | `--ov-p` (di atas isi gelap), `--ov-s` (di atas isi terang) |
| Status | `--okb`, `--bad`, `--warn` (perluasan fungsional; panduan Uber tidak mendefinisikannya) |
| Huruf | `--f-text` Inter (pengganti Uber Move Text), `--f-disp` Manrope (pengganti Uber Move) |
| Ukuran | `--fs-cap` 12 · `--fs-ui` 14 · `--fs-body` 16 · `--fs-head` 18 · `--fs-title` 24 |
| Radius | `--r-xs` 4 · `--r-sm` 6 · `--r-md` 8 · `--r-lg` 12 · `--r-xl` 16 · `--r-full` |
| Jarak | `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 |

Radius: pil dan navigasi = `--r-full`; CTA, input, kursi = `--r-md`; kartu, tabel = `--r-lg`; penanda D/A = `--r-xs`; tombol hitung berbentuk lingkaran.

## 3. Komponen
- **Header:** bilah hitam sticky, judul putih 18/500, statistik abu `--mute-inv` 12 px, tombol menu berupa lingkaran putih. Menu terbuka sebagai panel gelap #292929 dengan item berhover overlay putih.
- **Navigasi bawah (tetap):** kapsul hitam berisi 5 item sama besar: **Rundown · Peserta · Kas · Hitung · Lainnya**. Item aktif = pil putih berisi ikon hitam; label dan urutan tidak pernah berubah. Halaman di dalam Lainnya menandai Lainnya sebagai aktif, dan namanya tampil di judul halaman `.pt`.
- **Tombol:** utama (isi `--ac`), sekunder (`.ghost`/`.add`, abu terang, hover berubah ke `--chip`), ikon (`.x`, lingkaran saat hover), nonaktif (abu terang + teks `--dis`, `cursor:not-allowed`).
- **Kartu:** isi `--card` dengan garis `--line`, radius 12, tanpa bayangan. Kegiatan berlangsung dibalik hitam/putih.
- **Input:** isi `--subtle`, batas `--field`, radius 8. Error memakai `aria-invalid="true"`.
- **Penanda D/A:** Dewasa = abu terang, Anak = hitam/putih terbalik.
- **Fokus:** celah putih 2 px + cincin biru `--focus` 2 px; elemen lain memakai outline biru.

## 4. Mikrokopi
Bahasa lugas dan aktif. Tombol berawalan kata kerja ("Tambah peserta", "Simpan", "Salin tagihan"). Pesan error menyebut penyebab dan cara memperbaiki.

## 5. QA sebelum rilis
- [ ] Tidak ada bayangan, blur, gradien, atau animasi yang mengubah ukuran saat ditekan.
- [ ] Kontras teks ≥4.5:1, batas input ≥3:1, fokus terlihat di tema terang dan gelap.
- [ ] Navigasi identik di semua halaman; target sentuh ≥44 px.
- [ ] Hanya bobot 400/500/700; 700 hanya Manrope di judul ≥24 px.
- [ ] Naikkan `V` di `sw.js` setiap file aplikasi berubah.
