# Famgeth Trip Planner (PWA)
Situs statis tanpa build. Data tersimpan di perangkat (localStorage); `data.json` adalah data awal & data tautan peserta.

## Deploy ke GitHub Pages
1. Buat repositori, unggah **seluruh isi folder ini** ke branch `main` (index.html harus di root).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)` → Save.
3. Buka `https://USERNAME.github.io/NAMA-REPO/`. Tautan peserta (hanya lihat): tambahkan `?mode=view`.

## Memperbarui data untuk peserta
Menu → *Simpan data (data.json)* → ganti `data.json` di repositori. Mode lihat selalu memuat data.json terbaru.
Naikkan `V` di `sw.js` (mis. `famgeth-v2`) bila mengubah file aplikasi agar cache diperbarui.

## Pasang sebagai aplikasi
Android/Chrome: Menu → *Pasang aplikasi*. iPhone/Safari: Bagikan → *Tambah ke Layar Utama*. Butuh HTTPS (GitHub Pages sudah HTTPS).
