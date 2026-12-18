# Laporan Studi Kasus 2 (SK2) — Build Tidak Reproducible

## 1. Tujuan
Melakukan diagnosis 5 langkah terhadap penyebab build tidak *reproducible* (lockfile ter-commit, `npm ci` vs `npm install`, `.nvmrc`, cache key, dan environment variable), menerapkan perbaikan, serta menampilkan diff perubahannya.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia

## 3. Langkah & Perintah
1. Menyiapkan simulasi `simulasi/sk2-non-reproducible/broken/` (tanpa lockfile, memakai `npm install`, `node-version: 'latest'`, tanpa cache lockfile, tanpa `NODE_ENV`) dan `fixed/` (dengan lockfile, `.nvmrc`, `npm ci`, `cache-dependency-path: 'package-lock.json'`, `NODE_ENV: production`).
2. Menjalankan script diagnosis 5 langkah dan melihat `git diff`:
   ```powershell
   node simulasi\sk2-non-reproducible\diagnose.js
   git diff --no-index simulasi/sk2-non-reproducible/broken/.gitignore simulasi/sk2-non-reproducible/fixed/.gitignore
   git diff --no-index simulasi/sk2-non-reproducible/broken/package.json simulasi/sk2-non-reproducible/fixed/package.json
   git diff --no-index simulasi/sk2-non-reproducible/broken/.github/workflows/ci.yml simulasi/sk2-non-reproducible/fixed/.github/workflows/ci.yml
   ```

## 4. Hasil
Output asli & diff lengkap tersimpan di [sk1-sk2-sk3.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/sk1-sk2-sk3.txt).

Ringkasan Sebelum vs Sesudah:
- **SEBELUM (`broken`)**: Skor **0/5** (`[FAIL]` pada semua 5 langkah: `package-lock.json` di-ignore, memakai `npm install`, tidak ada `.nvmrc`, tidak ada cache berbasis lockfile, `NODE_ENV` tidak eksplisit).
- **SESUDAH (`fixed`)**: Skor **5/5** (`[PASS]` pada semua 5 langkah).

## 5. Analisis *(Draf Poin-Poin)*
- Kegagalan reproduksibilitas jarang disebabkan oleh satu faktor saja; biasanya merupakan gabungan dari lockfile yang tidak di-commit, penggunaan `npm install`, versi Node `latest` yang terus bergeser, cache CI yang tidak terikat lockfile, dan env yang berbeda antar mesin.
- Menyatukan kelima kontrol tersebut memastikan setiap run CI membangun artefak dari input yang sama persis.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Diagnosis 5 langkah memudahkan tim mengaudit pipeline build secara sistematis sebelum menyalahkan kode aplikasi.
- Diff antara `broken` dan `fixed` memperlihatkan bahwa perbaikan reproduksibilitas sebagian besar hanya berupa konfigurasi kecil pada `.gitignore`, `.nvmrc`, `package.json`, dan `ci.yml`.
