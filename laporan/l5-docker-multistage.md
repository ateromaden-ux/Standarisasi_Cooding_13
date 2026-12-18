# Laporan Latihan 5 — Docker Multi-Stage

## 1. Tujuan
Membangun container image menggunakan multi-stage `Dockerfile`, membandingkan ukuran/layer cache antar build (`1.0.0` dan `1.0.1`), menjalankan container, menguji endpoint `http://localhost:3000`, serta membersihkan container/image.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: **Tidak tersedia** (`docker` tidak dikenali di PowerShell)

## 3. Langkah & Perintah
### Status Eksekusi Lokal
Pengecekan `docker --version` dan `docker info` gagal karena Docker belum terpasang di mesin ini.

### Langkah Manual yang Harus Dijalankan Setelah Docker Desktop Terpasang
1. Build image versi `1.0.0`:
   ```powershell
   docker build -t latihan-app:1.0.0 .
   ```
2. Ubah teks respon di `index.js` (simulasi perubahan kode aplikasi tanpa mengubah `package.json`), lalu build `1.0.1` (amati bahwa step `RUN npm ci --omit=dev` memakai `CACHED`):
   ```powershell
   docker build -t latihan-app:1.0.1 .
   ```
3. Bandingkan ukuran image:
   ```powershell
   docker images latihan-app
   ```
4. Jalankan container dan uji endpoint:
   ```powershell
   docker run -d --name latihan-web -p 3000:3000 latihan-app:1.0.1
   curl.exe http://localhost:3000
   ```
5. Bersihkan container dan image uji:
   ```powershell
   docker rm -f latihan-web
   docker rmi latihan-app:1.0.0 latihan-app:1.0.1
   ```

## 4. Hasil
Output asli tersimpan di [l5-docker-multistage.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l5-docker-multistage.txt).

- Eksekusi perintah Docker **gagal** (`The term 'docker' is not recognized...`) sehingga hasil build image, ukuran `latihan-app:1.0.0` vs `1.0.1`, dan `curl localhost:3000` di dalam container belum dapat diukur secara nyata pada mesin ini.
- Secara statis, [Dockerfile](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/Dockerfile) sudah menerapkan 2 stage (`builder` dan `runtime` berbasis `node:20.11.1-alpine`), menyalin `package*.json` sebelum `COPY . .`, memakai `npm ci --omit=dev`, dan menjalankan proses sebagai user non-root `USER node`.

## 5. Analisis *(Draf Poin-Poin)*
- Urutan `COPY package*.json ./` diikuti `RUN npm ci --omit=dev` sebelum `COPY . .` memastikan Docker hanya membangun ulang layer dependensi jika manifest/lockfile berubah.
- Pemisahan stage `builder` dan `runtime` membuang cache npm maupun file build sementara sehingga image produksi lebih kecil dan permukaan serangannya berkurang.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Implementasi `Dockerfile` multi-stage sudah siap, tetapi verifikasi runtime container tertunda karena Docker Desktop belum tersedia di environment praktikum lokal.
- Pengujian `docker build` dapat dijalankan setelah Docker Desktop terpasang atau langsung di runner Linux pada GitHub Actions.
