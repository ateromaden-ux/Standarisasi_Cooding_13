# Laporan Praktikum — Standar Pengelolaan Dependensi dan Build (Pertemuan 13)

| Identitas | Keterangan |
|---|---|
| **Nama** | Madentra Gilardino Firmansyah |
| **NIM** | E41250069 |
| **Topik** | Standar Pengelolaan Dependensi dan Build |
| **Repositori Kerja** | `latihan-dependensi-build` |

---

## 1. Environment Praktikum

| Komponen | Hasil Pengukuran Lokal | Catatan |
|---|---|---|
| **OS** | Microsoft Windows 11 Home (`10.0.26300`, 64-bit) | — |
| **Node.js (`node -v`)** | `v24.19.0` | Target praktikum `v20.11.1` dikunci di [`.nvmrc`](.nvmrc) untuk CI/Docker (`nvm` belum terpasang lokal) |
| **npm (`npm -v`)** | `11.17.0` | — |
| **Git (`git --version`)** | `git version 2.53.0.windows.3` | — |
| **Docker (`docker -v`)** | Tidak tersedia | `docker` tidak dikenali di PATH Windows |

---

## 2. Tahap 0 — Persiapan (Bagian A)

- **Laporan lengkap**: [laporan/tahap-0-persiapan.md](laporan/tahap-0-persiapan.md)
- **Output asli**: [laporan/output/tahap-0-persiapan.txt](laporan/output/tahap-0-persiapan.txt)

### Ringkasan Langkah & Hasil
1. Inisialisasi repositori Git dengan `git init`.
2. Pembuatan file starter:
   - [`package.json`](package.json): dependensi tunggal *exact* `"express": "4.18.2"`.
   - [`.nvmrc`](.nvmrc): `20.11.1`.
   - [`.gitignore`](.gitignore): mengabaikan `node_modules/`, tetap melacak `package-lock.json`.
   - [`index.js`](index.js): server Express di port `3000` (endpoint `/` dan `/health`).
   - [`Dockerfile`](Dockerfile): *multi-stage build* (`builder` dengan `COPY package*.json ./`, `RUN npm ci --omit=dev`, `COPY . .`, lalu `runtime` berbasis `node:20.11.1-alpine`).
3. Menjalankan `npm install` (`added 68 packages, and audited 69 packages in 53s`, `7 vulnerabilities (3 low, 1 moderate, 3 high)`) dan melakukan commit awal (`6919c88`).

---

## 3. Latihan 1–6 (Bagian B)

### Latihan 1 — Manifest & Lockfile
- **Laporan**: [laporan/l1-manifest-lockfile.md](laporan/l1-manifest-lockfile.md) | **Output**: [laporan/output/l1-manifest-lockfile.txt](laporan/output/l1-manifest-lockfile.txt)
- **Hasil nyata**:
  - Entri `"node_modules/express"` di [`package-lock.json`](package-lock.json) (baris 233–236) mencatat `"version": "4.18.2"`, URL `resolved`, dan hash `integrity` (`sha512-...`).
  - `npm ls --all --parseable` menghasilkan **69 baris** (1 root project + **68 paket** dependensi langsung dan transitif).
- **Draf Poin Refleksi**:
  1. *Mengapa tetap butuh `package-lock.json` meski versi `express` sudah di-pin exact?* Karena pin di `package.json` hanya mengunci paket *top-level*, tidak mengunci versi dependensi transitif beserta hash integritasnya.
  2. *Risiko jika `package-lock.json` diabaikan di `.gitignore`?* Build tidak *reproducible* antar mesin, `npm ci` gagal di CI, dan pergeseran versi transitif bisa memunculkan bug/CVE tanpa terlihat di diff.

### Latihan 2 — Reproducible Install
- **Laporan**: [laporan/l2-reproducible-install.md](laporan/l2-reproducible-install.md) | **Output**: [laporan/output/l2-reproducible-install.txt](laporan/output/l2-reproducible-install.txt)
- **Hasil nyata**:
  - `npm ci` #1 (`8s`) dan `npm ci` #2 (`6s`) masing-masing menghasilkan **598 file** di `node_modules` dengan `git diff --no-index` atas SHA-256 seluruh file bernilai **exit code `0` (0 perbedaan)**.
  - `npm install` setelah menghapus `node_modules` (dengan `package-lock.json` masih sinkron) juga menghasilkan **598 file** identik (`diff` exit `0`), namun berbeda perilaku saat manifest berubah karena `npm install` dapat memperbarui lockfile sedangkan `npm ci` selalu *fail-fast*.

### Latihan 3 — Pin vs Range
- **Laporan**: [laporan/l3-pin-vs-range.md](laporan/l3-pin-vs-range.md) | **Output**: [laporan/output/l3-pin-vs-range.txt](laporan/output/l3-pin-vs-range.txt)
- **Hasil nyata (tanpa `package-lock.json` & `node_modules`)**:

| Deklarasi di `package.json` | Versi Terpasang (`npm ls express`) | Status Audit |
|---|---|---|
| `"express": "^4.18.2"` (Range) | `express@4.22.3` | `found 0 vulnerabilities` |
| `"express": "4.18.2"` (Exact) | `express@4.18.2` | `7 vulnerabilities (3 low, 1 moderate, 3 high)` |

- Setelah percobaan, `package.json` dan `package-lock.json` dikembalikan ke versi *exact* `"4.18.2"`.

### Latihan 4 — Audit Keamanan
- **Laporan**: [laporan/l4-audit-keamanan.md](laporan/l4-audit-keamanan.md) | **Output**: [laporan/output/l4-audit-keamanan.txt](laporan/output/l4-audit-keamanan.txt) & [l4-audit-with-lodash.json](laporan/output/l4-audit-with-lodash.json)
- **Hasil nyata (Sebelum vs Sesudah)**:
  - Baseline (`express@4.18.2`): `7 vulnerabilities (3 low, 1 moderate, 3 high)`.
  - Tambah `lodash@4.17.15 --save-exact`: `8 vulnerabilities (3 low, 1 moderate, 4 high)`.
  - `npm audit fix`: tetap `8 vulnerabilities` (karena `express` dan `lodash` di-pin exact).
  - `npm audit fix --force` (perbandingan): `found 0 vulnerabilities`, tetapi menulis ulang `package.json` menjadi `"express": "^4.22.3"` dan `"lodash": "^4.18.1"`. *(Peringatan risiko: `--force` mengabaikan batasan versi dan dapat memicu breaking major upgrade).*
  - Advisory utama yang muncul antara lain: `lodash` (`GHSA-35jh-r3h4-6jhm`, `GHSA-p6mc-m468-83gw`, `GHSA-29mw-wpgm-hmr9`, `GHSA-r5fr-rjxr-66jc`, `GHSA-xxjr-mmjv-4gpg`), `body-parser` (`GHSA-qwcr-r2fm-qrc7`, `GHSA-v422-hmwv-36x6`, `GHSA-27r3-jxmh-p828`), `path-to-regexp` (`GHSA-9wv6-86v2-598j`, `GHSA-rhx6-c78j-4q9w`, `GHSA-37ch-88jc-xwx2`), `qs`, `cookie`, `send`, dan `serve-static`.
- Baseline direstore kembali ke `express@4.18.2` tanpa `lodash`.

### Latihan 5 — Docker Multi-Stage
- **Laporan**: [laporan/l5-docker-multistage.md](laporan/l5-docker-multistage.md) | **Output**: [laporan/output/l5-docker-multistage.txt](laporan/output/l5-docker-multistage.txt)
- **Status jujur**: Perintah `docker --version` dan `docker info` gagal karena Docker Desktop belum terpasang di mesin lokal ini. [`Dockerfile`](Dockerfile) multi-stage sudah disusun sesuai standar; langkah build `latihan-app:1.0.0`, `1.0.1`, uji `curl`, dan cleanup tersedia di laporan L5.

### Latihan 6 — CI/CD GitHub Actions
- **Laporan**: [laporan/l6-cicd.md](laporan/l6-cicd.md) | **Output**: [laporan/output/l6-cicd.txt](laporan/output/l6-cicd.txt)
- **Implementasi**: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) dengan `concurrency`, `actions/setup-node@v4` (`node-version-file: '.nvmrc'`, cache berbasis `package-lock.json`), `npm ci`, dan 4 job (`build`, `test`, `lint`, `security-audit` dengan `needs: build`).
- **Hasil simulasi lokal**:
  - Sebelum error: `npm run build` (`0`), `npm test` (**2/2 pass**, `0`), `npm run lint` (`0`).
  - Uji syntax error sengaja (`const brokenSyntax = (` di `index.js`): `npm run build` & `npm run lint` gagal (`SyntaxError`, exit `1`).
  - Setelah pemulihan: `build`, `test`, `lint` kembali exit `0`.
  - `npm audit --audit-level=high`: exit `1` pada baseline `express@4.18.2` (terdokumentasi untuk remediasi via SK3).
  - **GitHub Actions**: Menunggu push ke repository GitHub baru (`git remote -v` masih kosong).

---

## 4. Studi Kasus (Bagian C)

- **Output asli seluruh simulasi**: [laporan/output/sk1-sk2-sk3.txt](laporan/output/sk1-sk2-sk3.txt)

| Studi Kasus | Masalah & Simulasi | Bukti Nyata | Dokumen & Laporan |
|---|---|---|---|
| **SK1 — Dependency Hell** | `service-a` memakai `libx@1.2.0` vs `service-b` memakai `libx@2.0.0` (breaking API) | `service-a` (`IDR 150,000`), `service-b` (`USD 99.50`), `demo-conflict.js` (`TypeError` jika dipaksa 1 versi) | [docs/dependencies.md](docs/dependencies.md), [sk1-dependency-hell.md](laporan/sk1-dependency-hell.md) |
| **SK2 — Build Tidak Reproducible** | Diagnosis 5 langkah (`broken/` vs `fixed/`) | Skor `broken`: **0/5 FAIL** → `fixed`: **5/5 PASS** + `git diff` perbaikan | [diagnose.js](simulasi/sk2-non-reproducible/diagnose.js), [sk2-non-reproducible.md](laporan/sk2-non-reproducible.md) |
| **SK3 — Dependensi Rentan** | Klasifikasi 8 CVE/GHSA, perbaikan bertahap per branch, Dependabot, CHANGELOG | Tahap 1 (`lodash@4.18.1`) → 7 vuln; Tahap 2 (`express@4.22.3`) → **`0 vulnerabilities`** | [`.github/dependabot.yml`](.github/dependabot.yml), [`CHANGELOG.md`](CHANGELOG.md), [sk3-dependensi-rentan.md](laporan/sk3-dependensi-rentan.md) |

---

## 5. Analisis *(Draf Poin-Poin)*

- **Reproduksibilitas**: Menggabungkan `package-lock.json` ter-commit, `.nvmrc`, `npm ci`, dan cache berbasis lockfile menghilangkan pergeseran dependensi diam-diam antar lingkungan.
- **Keamanan vs Stabilitas**: Pin versi *exact* menjaga stabilitas tetapi menahan tambalan keamanan; karena itu dibutuhkan `npm audit`, Dependabot, dan pembaruan bertahap di branch terpisah (bukan `npm audit fix --force` tanpa verifikasi).
- **Isolasi Konflik**: Untuk konflik *major version* antar service (`1.x` vs `2.x`), isolasi container dengan `Dockerfile` terpisah lebih aman dibanding memaksa `overrides`/`resolutions`.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*

- Standar pengelolaan dependensi dan build terdiri dari kontrak versi (`.nvmrc`, `package.json`, `package-lock.json`), instalasi deterministik (`npm ci`), pengemasan terisolasi (`Dockerfile` multi-stage), dan otomasi verifikasi (`ci.yml` + Dependabot).
- Keterbatasan environment lokal pada praktikum ini (Node `v24.19.0` belum `20.11.1` via `nvm`, serta Docker Desktop belum terpasang) dicatat apa adanya agar tidak ada hasil yang dimanipulasi.

---

## 7. Checklist Akhir (Bagian F)

Lihat detail bukti di [laporan/checklist-akhir.md](laporan/checklist-akhir.md) dan [laporan/output/checklist-akhir.txt](laporan/output/checklist-akhir.txt).

| Item Checklist | Status | Keterangan |
|---|---|---|
| Lockfile ter-commit | **Lulus** | `package-lock.json` dilacak Git, `node_modules/` diabaikan |
| `.nvmrc` dipakai CI | **Lulus** | `.nvmrc` (`20.11.1`) dipakai seluruh job di `ci.yml` |
| Dockerfile multi-stage dengan `npm ci` | **Lulus (statis)** | Menunggu Docker Desktop untuk `docker build` lokal |
| Workflow CI hijau | **Parsial (lokal)** | `build`, `test`, `lint` hijau lokal; `security-audit` perlu upgrade `express@4.22.3` & push ke GitHub |
| `npm audit` bersih atau terdokumentasi | **Lulus (terdokumentasi)** | Baseline terdokumentasi; simulasi SK3 mencapai `0 vulnerabilities` |
| Laporan sesuai template | **Lulus** | Seluruh laporan di `laporan/*.md` + output asli di `laporan/output/` |
| Refleksi terisi | **Lulus (draf poin-poin)** | Siap ditulis ulang dengan kata-kata sendiri |
