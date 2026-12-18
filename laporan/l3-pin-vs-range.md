# Laporan Latihan 3 — Pin vs Range

## 1. Tujuan
Membandingkan dampak penulisan versi semver range (`^4.18.2`) dan versi *exact* (`4.18.2`) pada `package.json` ketika `package-lock.json` dan `node_modules` tidak ada.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia

## 3. Langkah & Perintah
1. **Percobaan A (Range `^4.18.2`)**:
   - Mengubah `package.json` menjadi `"express": "^4.18.2"`.
   - Menghapus `package-lock.json` dan `node_modules`.
   - Menjalankan `npm install` dan `npm ls express`.
2. **Percobaan B (Exact `4.18.2`)**:
   - Mengembalikan `package.json` menjadi `"express": "4.18.2"`.
   - Menghapus `package-lock.json` dan `node_modules`.
   - Menjalankan `npm install` dan `npm ls express`.

## 4. Hasil
Output asli tersimpan di [l3-pin-vs-range.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l3-pin-vs-range.txt).

Perbandingan Sebelum vs Sesudah:
- **Dengan `"express": "^4.18.2"` (tanpa lockfile)**: terpasang **`express@4.22.3`** (`found 0 vulnerabilities`).
- **Dengan `"express": "4.18.2"` (tanpa lockfile)**: terpasang **`express@4.18.2`** (`7 vulnerabilities (3 low, 1 moderate, 3 high)`).
- Setelah percobaan selesai, `package.json` dan `package-lock.json` dikembalikan ke versi *exact* `"4.18.2"`.

## 5. Analisis *(Draf Poin-Poin)*
- Operator caret (`^4.18.2`) mengizinkan npm menaikkan versi *minor* dan *patch* (`>=4.18.2 <5.0.0`), sehingga tanpa lockfile npm langsung memilih rilis terbaru di jalur 4.x (`4.22.3`).
- Versi *exact* (`4.18.2`) memaksa `express` tetap di `4.18.2`, yang dalam hal ini membuat proyek tetap membawa dependensi transitif lama dengan 7 vulnerability yang baru diperbaiki di rilis `express` lebih baru.
- Karena itu, manajemen versi harus seimbang: mem-pin atau mengunci via lockfile memberi stabilitas, tetapi tetap harus disertai pembaruan terjadwal dan audit keamanan.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Range (`^`) tanpa lockfile berisiko mengubah versi diam-diam antar lingkungan, sedangkan pin exact (`4.18.2`) menjaga konsistensi paket utama tetapi tidak otomatis menambal bug/kerentanan.
- Praktik standar yang aman: gunakan `package-lock.json` ter-commit untuk reproduksibilitas, dan perbarui versi secara terkontrol melalui PR/Dependabot dengan pengujian CI.
