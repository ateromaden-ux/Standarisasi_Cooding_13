# Laporan Studi Kasus 1 (SK1) — Dependency Hell

## 1. Tujuan
Menyimulasikan konflik versi dependensi (`libx@1.2.0` vs `libx@2.0.0` dengan *breaking API change*) antar dua service, menyelesaikannya dengan isolasi container (`Dockerfile` terpisah), serta mendokumentasikan trade-off terhadap workspaces dan `overrides`/`resolutions`.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia (Dockerfile terpisah dibuat dan diverifikasi statis; eksekusi Node tiap service diverifikasi langsung)

## 3. Langkah & Perintah
1. Membuat paket simulasi lokal `libx@1.2.0` (`packages/libx-v1`) dan `libx@2.0.0` (`packages/libx-v2`) dengan signature API yang tidak kompatibel.
2. Membuat `service-a` (memakai `libx@1.2.0` + `service-a/Dockerfile`) dan `service-b` (memakai `libx@2.0.0` + `service-b/Dockerfile`).
3. Menjalankan instalasi dan eksekusi terisolasi tiap service serta `demo-conflict.js` untuk membuktikan error jika dipaksa satu versi:
   ```powershell
   Push-Location simulasi\sk1-dependency-hell\service-a; npm install; node index.js; Pop-Location
   Push-Location simulasi\sk1-dependency-hell\service-b; npm install; node index.js; Pop-Location
   node simulasi\sk1-dependency-hell\demo-conflict.js
   ```
4. Menulis dokumentasi arsitektur & trade-off di [dependencies.md](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/docs/dependencies.md).

## 4. Hasil
Output asli tersimpan di [sk1-sk2-sk3.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/sk1-sk2-sk3.txt).

- `service-a`: `[service-a] menggunakan libx@1.2.0 -> IDR 150,000 (libx@1.2.0)`
- `service-b`: `[service-b] menggunakan libx@2.0.0 -> USD 99.50 (libx@2.0.0)`
- `demo-conflict.js` (jika `service-a` dipaksa memakai `libx@2.0.0`): `ERROR runtime terdeteksi: TypeError: libx@2.0.0 membutuhkan parameter objek { amount: number, currency }`

## 5. Analisis *(Draf Poin-Poin)*
- `overrides`/`resolutions` gagal menyelesaikan konflik lintas *major version* yang memiliki *breaking change* karena hanya memaksa satu versi untuk seluruh tree.
- Isolasi container (`service-a/Dockerfile` dan `service-b/Dockerfile`) memisahkan dependency tree dan runtime secara penuh sehingga kedua service tidak saling mengganggu.
- Trade-off: ukuran total image dan overhead build meningkat dibanding monorepo workspaces, tetapi paling aman untuk microservice independen (detail di `docs/dependencies.md`).

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Isolasi container adalah solusi paling bersih ketika dua service membutuhkan versi mayor berbeda dari library yang sama.
- Dokumentasi keputusan dan trade-off di `docs/dependencies.md` membantu tim memilih antara isolasi container, workspaces, atau `overrides`.
