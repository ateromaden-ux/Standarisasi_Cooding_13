# Laporan Latihan 1 — Manifest & Lockfile

## 1. Tujuan
Memahami perbedaan peran manifest (`package.json`) dan lockfile (`package-lock.json`), termasuk bagaimana dependensi langsung (`express`) menarik dependensi transitif beserta metadata verifikasi (`resolved` dan `integrity`).

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia

## 3. Langkah & Perintah
1. Memeriksa entri `"node_modules/express"` di `package-lock.json`:
   ```powershell
   Select-String -Path package-lock.json -Pattern '"node_modules/express"' -Context 0,3
   ```
   *(Ekuivalen Linux/macOS: `grep -A3 '"node_modules/express"' package-lock.json`)*
2. Menghitung seluruh path paket yang terpasang pada dependency tree:
   ```powershell
   (npm ls --all --parseable | Measure-Object -Line).Lines
   ```
   *(Ekuivalen Linux/macOS: `npm ls --all --parseable | wc -l`)*

## 4. Hasil
Output asli tersimpan di [l1-manifest-lockfile.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l1-manifest-lockfile.txt).

- Pada `package-lock.json` baris 233–236 tercatat:
  - `"version": "4.18.2"`
  - `"resolved": "https://registry.npmjs.org/express/-/express-4.18.2.tgz"`
  - `"integrity": "sha512-5/PsL6iGPdfQ/lKM1UuielYgv3BUoJfz1aUwU9vHZ+J7gyvwdQXFEBIEIaxeGf0GIcreATNyBExtalisDbuMqQ=="`
- `npm ls --all --parseable` menghasilkan **69 baris** (1 root project + **68 paket** dependensi langsung & transitif).

## 5. Analisis *(Draf Poin-Poin)*
- `package.json` hanya mendeklarasikan 1 dependensi langsung (`express: 4.18.2`), tetapi hasil instalasi aktual memuat 68 paket karena `express` memiliki banyak dependensi transitif (`body-parser`, `accepts`, `debug`, `cookie`, dll.).
- `package-lock.json` menyimpan URL tarball persis (`resolved`) dan hash kriptografis (`integrity` SHA-512) sehingga npm bisa memverifikasi bahwa paket yang diunduh identik dan tidak termodifikasi.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
### Draf Jawaban 2 Pertanyaan Refleksi
1. **Mengapa kita tetap butuh `package-lock.json` meskipun versi di `package.json` sudah di-pin exact (`"4.18.2"`)?**
   - Mem-pin `"express": "4.18.2"` hanya mengunci paket *top-level* (`express`), tidak mengunci dependensi transitif milik `express` (yang di `package.json` miliknya masih memakai semver range seperti `^` atau `~`).
   - Tanpa lockfile, instalasi di waktu atau mesin berbeda dapat mengunduh versi transitif yang berbeda.
   - Lockfile juga menyimpan hash `integrity` (`sha512-...`) untuk validasi keamanan/integritas tarball.
2. **Apa risiko jika `package-lock.json` diabaikan (dimasukkan ke `.gitignore`)?**
   - Build menjadi tidak *reproducible* antar developer, staging, dan production ("works on my machine").
   - `npm ci` akan gagal dijalankan di CI/CD karena membutuhkan `package-lock.json`.
   - Perubahan versi transitif yang tidak sengaja bisa memunculkan bug halus atau celah keamanan tanpa terlihat di `git diff`.
