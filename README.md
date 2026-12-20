# Famgeth Trip Planner (PWA)
Situs statis tanpa build. Data tersimpan di perangkat (localStorage); `data.json` adalah data awal & data tautan peserta.

## Deploy ke GitHub Pages
1. Buat repositori, unggah **seluruh isi folder ini** ke branch `main` (index.html harus di root).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)` → Save.
3. Buka `https://USERNAME.github.io/NAMA-REPO/`. Tautan peserta (hanya lihat): tambahkan `?mode=view`.

## Data selalu terbaru
**Peserta (`?mode=view`)** — data diperbarui otomatis tanpa memuat ulang halaman: dicek tiap 60 detik, saat aplikasi dibuka kembali, dan saat koneksi pulih. Tombol bulat di header (atau Menu → *Segarkan data*) memeriksa seketika. Jam pembaruan terakhir tampil di header.

**Admin** — data tersimpan di perangkat. Ada dua cara agar peserta melihat perubahan:
1. *Manual:* Menu → *Kirim ke peserta sekarang*, atau Menu → *Simpan data (data.json)* lalu ganti `data.json` di repositori.
2. *Otomatis:* Menu → *Atur token GitHub*, isi repositori (`pemilik/nama`) dan token, lalu Menu → *Kirim otomatis: aktif*. Setiap perubahan dikirim ke `data.json` sekitar 4 detik setelah Anda berhenti mengetik; peserta melihatnya dalam ±1 menit (menunggu GitHub Pages terbit ulang).

Membuat token: GitHub → Settings → Developer settings → Personal access tokens → *Fine-grained tokens* → pilih **hanya repositori ini** → Repository permissions → *Contents: Read and write* → atur masa berlaku. Token hanya disimpan di browser perangkat admin; jangan dibagikan dan jangan dipakai di perangkat bersama.

Bila `data.json` di server berubah dari perangkat lain, aplikasi meminta konfirmasi sebelum menimpanya. *Menu → Segarkan data* di mode admin mengambil data server tanpa menghapus perubahan yang belum dikirim kecuali Anda menyetujuinya.

Catatan: `data.json` bersifat publik bila repositori publik, termasuk data iuran dan kontak.

## Pembaruan aplikasi
Naikkan `V` di `sw.js` (mis. `famgeth-v12`) bila mengubah file aplikasi agar cache diperbarui.

## Pasang sebagai aplikasi
Android/Chrome: Menu → *Pasang aplikasi*. iPhone/Safari: Bagikan → *Tambah ke Layar Utama*. Butuh HTTPS (GitHub Pages sudah HTTPS).
