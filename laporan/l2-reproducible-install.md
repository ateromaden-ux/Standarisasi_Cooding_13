# Laporan Latihan 2 — Reproducible Install

## 1. Tujuan
Membuktikan bahwa `npm ci` menghasilkan `node_modules` yang identik secara kriptografis (SHA-256) pada eksekusi berulang, serta membandingkan perilakunya dengan `npm install`.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia

## 3. Langkah & Perintah
1. Menjalankan `npm ci` pertama dan mencatat SHA-256 seluruh file di `node_modules` ke `laporan/output/l2-ci-1.sha256`.
2. Menjalankan `npm ci` kedua dan mencatat SHA-256 seluruh file di `node_modules` ke `laporan/output/l2-ci-2.sha256`.
3. Membandingkan kedua daftar hash dengan `git diff --no-index`.
4. Menghapus `node_modules`, menjalankan `npm install` (dengan `package-lock.json` yang masih ada), mencatat SHA-256 ke `laporan/output/l2-install.sha256`, lalu membandingkan dengan `l2-ci-1.sha256` dan mengecek `git status -s`.

## 4. Hasil
Output asli tersimpan di:
- [l2-reproducible-install.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l2-reproducible-install.txt)
- Daftar hash: [l2-ci-1.sha256](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l2-ci-1.sha256), [l2-ci-2.sha256](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l2-ci-2.sha256), [l2-install.sha256](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l2-install.sha256)

Ringkasan hasil teramati:
- `npm ci` #1: `added 68 packages, and audited 69 packages in 8s` — total `598` file di-hash.
- `npm ci` #2: `added 68 packages, and audited 69 packages in 6s` — total `598` file di-hash.
- `diff` (`l2-ci-1.sha256` vs `l2-ci-2.sha256`): **exit code `0` (0 perbedaan)**.
- `npm install` setelah menghapus `node_modules` (lockfile tetap ada & sinkron): `added 68 packages, and audited 69 packages in 8s` — total `598` file, `diff` vs `l2-ci-1.sha256` juga **exit code `0` (0 perbedaan)**, dan `package-lock.json` tidak berubah.

## 5. Analisis *(Draf Poin-Poin)*
- `npm ci` menghapus `node_modules` secara otomatis lalu menginstal persis sesuai `package-lock.json`, menghasilkan 598 file dengan SHA-256 yang 100% identik di kedua percobaan.
- Ketika `package.json` dan `package-lock.json` sudah sinkron, `npm install` setelah hapus `node_modules` juga membaca lockfile yang ada sehingga hasilnya sama.
- Perbedaan kritis muncul ketika `package.json` berubah atau lockfile tidak sinkron/hilang: `npm install` diam-diam melakukan *re-resolve* dan memperbarui `package-lock.json`, sedangkan `npm ci` langsung gagal (*fail-fast*) sehingga lebih aman untuk CI/CD.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- `npm ci` menjamin instalasi *bit-for-bit reproducible* selama `package-lock.json` tersedia dan ter-commit.
- Di lingkungan lokal developer saat menambah/mengubah paket gunakan `npm install`, sedangkan di pipeline CI/CD dan Dockerfile wajib memakai `npm ci` agar tidak ada perubahan lockfile diam-diam.
