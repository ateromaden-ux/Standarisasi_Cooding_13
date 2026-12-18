# Laporan Tahap 0 — Persiapan (Bagian A)

## 1. Tujuan
Menyiapkan environment pengembangan, menginisialisasi repositori Git, membuat file starter proyek Node.js (`package.json`, `.nvmrc`, `.gitignore`, `index.js`, `Dockerfile`), menghasilkan lockfile (`package-lock.json`), dan melakukan commit awal.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0` *(catatan: target praktikum `v20.x`; `nvm` belum terpasang di sistem)*
- **npm (`npm -v`)**: `11.17.0`
- **Git (`git --version`)**: `git version 2.53.0.windows.3`
- **Docker (`docker -v`)**: Tidak tersedia (`docker` tidak ditemukan di PATH)

## 3. Langkah & Perintah
1. Mengecek versi tools:
   ```powershell
   node --version
   npm --version
   git --version
   docker --version
   nvm --version
   ```
2. Membuat folder proyek `latihan-dependensi-build`, masuk ke dalamnya, dan inisialisasi Git:
   ```powershell
   git init
   ```
3. Membuat file starter:
   - `package.json` dengan dependensi tunggal exact `"express": "4.18.2"`
   - `.nvmrc` berisi `20.11.1`
   - `.gitignore` mengabaikan `node_modules/` tanpa mengabaikan `package-lock.json`
   - `index.js` berisi server Express sederhana di port `3000`
   - `Dockerfile` multi-stage (`builder` dengan `COPY package*.json` sebelum `COPY . .` dan `npm ci --omit=dev`, serta `runtime` berbasis `node:20.11.1-alpine`)
4. Menginstal dependensi untuk membangkitkan `package-lock.json`:
   ```powershell
   npm install
   ```
5. Melakukan staging dan commit awal:
   ```powershell
   git status
   git add .
   git commit -m "Initial commit"
   git log -1 --stat
   ```

## 4. Hasil
Output asli tersimpan di [tahap-0-persiapan.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/tahap-0-persiapan.txt).

Ringkasan hasil teramati:
- `node --version` menghasilkan `v24.19.0`, `npm --version` menghasilkan `11.17.0`, `git --version` menghasilkan `git version 2.53.0.windows.3`.
- `docker --version` dan `nvm --version` gagal karena belum terpasang / tidak ada di PATH.
- `npm install` memasang 68 packages (`added 68 packages, and audited 69 packages in 53s`) dan menghasilkan `package-lock.json` (820 baris) serta melaporkan `7 vulnerabilities (3 low, 1 moderate, 3 high)`.
- `git commit -m "Initial commit"` berhasil membuat root commit `6919c88` berisi 6 file (`.gitignore`, `.nvmrc`, `Dockerfile`, `index.js`, `package-lock.json`, `package.json`).

## 5. Analisis *(Draf Poin-Poin)*
- **Versi exact pada `package.json`**: Mengunci `"express": "4.18.2"` mencegah pergeseran versi minor/patch saat resolver bekerja dari manifest tanpa lockfile, namun tetap butuh `package-lock.json` untuk mengunci seluruh tree dependensi transitif.
- **`.nvmrc` berisi `20.11.1`**: Menjadi kontrak versi Node.js antar developer dan pipeline CI/CD; perbedaan lokal (`v24.19.0`) vs target (`20.11.1`) berpotensi memicu ketidakkonsistenan perilaku jika tidak diseragamkan.
- **`.gitignore` tidak mengabaikan `package-lock.json`**: `node_modules/` diabaikan karena besar dan platform-specific, sedangkan `package-lock.json` wajib di-commit agar `npm ci` di mesin lain menghasilkan graph dependensi yang persis sama.
- **`Dockerfile` multi-stage & urutan `COPY`**: Menyalin `package*.json` dan menjalankan `npm ci --omit=dev` sebelum `COPY . .` menjaga layer cache Docker tetap valid saat hanya kode aplikasi yang berubah; stage `runtime` hanya mengambil artefak produksi (`node_modules`, `package*.json`, `index.js`) sehingga ukuran image lebih kecil.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Repositori awal `latihan-dependensi-build` berhasil disiapkan dengan seluruh file starter dan lockfile ter-commit pada commit `6919c88`.
- Kendala environment yang ditemukan sejak awal: Node lokal masih `v24.19.0` (belum memakai `20.11.1` via `nvm`) dan Docker belum terpasang di mesin Windows ini.
- Sebelum masuk ke tahap Docker (Latihan 5) atau bila ingin menyamakan environment lokal ke `v20.11.1`, perlu instalasi `nvm-windows` dan Docker Desktop.
