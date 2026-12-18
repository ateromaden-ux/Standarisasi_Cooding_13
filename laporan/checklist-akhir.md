# Checklist Akhir (Bagian F)

Verifikasi dilakukan terhadap kondisi aktual repositori `latihan-dependensi-build` (bukti perintah tersimpan di [checklist-akhir.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/checklist-akhir.txt)).

| No | Item Checklist | Status | Bukti & Catatan Jujur |
|---|---|---|---|
| 1 | Lockfile ter-commit | **Lulus** | `git ls-files package-lock.json` menampilkan `package-lock.json` (committed sejak `6919c88`). `.gitignore` hanya mengabaikan `node_modules/`. |
| 2 | `.nvmrc` dipakai CI | **Lulus** | `.nvmrc` berisi `20.11.1`; keempat job di `.github/workflows/ci.yml` memakai `actions/setup-node@v4` dengan `node-version-file: '.nvmrc'`. *(Lokal masih `v24.19.0` karena `nvm` belum terpasang).* |
| 3 | Dockerfile multi-stage dengan `npm ci` | **Lulus (statis) / Belum build lokal** | `Dockerfile` memakai stage `builder` (`COPY package*.json ./`, `RUN npm ci --omit=dev`, `COPY . .`) dan stage `runtime` (`node:20.11.1-alpine`). `docker build` belum dijalankan karena Docker CLI belum terpasang di mesin ini. |
| 4 | Workflow CI hijau | **Parsial (Lokal) / Belum push GitHub** | Lokal: `npm run build`, `npm test` (2/2 pass), dan `npm run lint` exit `0`. `npm audit --audit-level=high` exit `1` karena baseline tetap di `express@4.18.2`. GitHub Actions belum berjalan karena `git remote -v` kosong (perlu push manual ke GitHub). |
| 5 | `npm audit` bersih atau terdokumentasi | **Lulus (Terdokumentasi)** | Baseline `express@4.18.2` (7 vulnerabilities: 3 low, 1 moderate, 3 high) dan simulasi +`lodash@4.17.15` (8 vulnerabilities) terdokumentasi lengkap di `l4-audit-keamanan.md`, `sk3-dependensi-rentan.md`, dan `CHANGELOG.md`. Simulasi perbaikan bertahap di `simulasi/sk3-dependensi-rentan` mencapai `found 0 vulnerabilities`. |
| 6 | Laporan sesuai template | **Lulus** | Seluruh laporan (`tahap-0-persiapan.md`, `l1`–`l6`, `sk1`–`sk3`) mengikuti 6 bagian template dan menyertakan output asli di `laporan/output/`. |
| 7 | Refleksi terisi | **Lulus (Draf poin-poin)** | Bagian 5 (Analisis), Bagian 6 (Kesimpulan & Refleksi), serta pertanyaan refleksi L1/L2 telah diisi sebagai draf poin-poin untuk Anda tulis ulang dengan kata-kata sendiri. |
