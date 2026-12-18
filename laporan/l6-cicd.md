# Laporan Latihan 6 — CI/CD Pipeline (GitHub Actions)

## 1. Tujuan
Membangun pipeline CI/CD otomatis menggunakan GitHub Actions (`.github/workflows/ci.yml`) yang menjamin instalasi *reproducible* (`npm ci`), konsistensi versi Node.js (`.nvmrc`), efisiensi cache lockfile, pembatalan run duplikat (`concurrency`), serta memvalidasi mekanisme kegagalan dan pemulihan pipeline.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0` (lokal) / `20.11.1` (target CI via `.nvmrc`)
- **npm (`npm -v`)**: `11.17.0`
- **Git (`git --version`)**: `git version 2.53.0.windows.3`
- **Remote GitHub (`git remote -v`)**: **Belum dikonfigurasi** (push ke GitHub perlu dilakukan manual setelah membuat repositori di GitHub)

## 3. Langkah & Perintah
1. Memperbarui `index.js` agar mengekspor `{ app }` untuk diuji tanpa konflik port, menambahkan `tests/app.test.js` (memakai `node:test`), `scripts/lint.js`, dan script `build`, `test`, `lint` di `package.json`.
2. Membuat [ci.yml](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/.github/workflows/ci.yml) dengan:
   - `concurrency`: `group: ${{ github.workflow }}-${{ github.ref }}` dan `cancel-in-progress: true`
   - 4 job: `build`, `test` (`needs: build`), `lint` (`needs: build`), `security-audit` (`needs: build`)
   - `actions/setup-node@v4` dengan `node-version-file: '.nvmrc'`, `cache: 'npm'`, `cache-dependency-path: 'package-lock.json'`
   - `npm ci` di setiap job
3. Menjalankan simulasi lokal untuk seluruh job sebelum error, saat diberi syntax error sengaja di `index.js`, dan setelah pemulihan:
   ```powershell
   npm ci
   npm run build
   npm test
   npm run lint
   npm audit --audit-level=high
   ```

### Panduan Manual Push ke GitHub & Uji di GitHub Actions
Karena belum ada remote GitHub yang terhubung (`git remote -v` kosong), lakukan langkah berikut:
1. Buat repositori baru di GitHub (kosong, tanpa README).
2. Commit semua perubahan lokal lalu hubungkan remote dan push:
   ```powershell
   git add .
   git commit -m "Add CI workflow, tests, and lint"
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin master
   ```
3. Buka tab **Actions** di GitHub untuk melihat pipeline berjalan.
4. Uji kegagalan sengaja di GitHub: tambahkan baris error (misal `const rusak = (`) di `index.js`, commit & push, pastikan job `build` gagal dan job turunan dibatalkan/tidak lanjut; lalu pulihkan dengan `git revert HEAD` atau perbaiki file lalu push ulang.

## 4. Hasil
Output asli simulasi lokal tersimpan di [l6-cicd.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l6-cicd.txt).

Ringkasan hasil teramati:
- `git remote -v`: kosong (belum ada remote GitHub).
- `npm ci`: berhasil (`added 68 packages, and audited 69 packages in 9s`).
- **Sebelum error**:
  - `npm run build` (`node --check index.js`): exit `0`
  - `npm test` (`node --test tests/app.test.js`): **2/2 test lulus**, exit `0`
  - `npm run lint` (`node scripts/lint.js`): `Lint OK: 3 file JS, package.json valid, .nvmrc=20.11.1`, exit `0`
  - `npm audit --audit-level=high`: exit `1` karena baseline `express@4.18.2` memiliki 3 vulnerability *high* transitif (`body-parser`, `path-to-regexp`). *(Catatan: agar `security-audit` hijau di GitHub Actions, remediasi upgrade `express@4.22.3` dapat diterapkan sesuai SK3).*
- **Saat syntax error sengaja (`const brokenSyntax = (` di `index.js`)**:
  - `npm run build`: gagal dengan `SyntaxError: Unexpected end of input`, exit `1`
  - `npm run lint`: gagal dengan `Lint gagal pada syntax check: index.js`, exit `1`
- **Setelah pemulihan `index.js`**:
  - `npm run build`, `npm test` (2/2 pass), dan `npm run lint` kembali exit `0`.

## 5. Analisis *(Draf Poin-Poin)*
- `needs: build` membuat `test`, `lint`, dan `security-audit` berjalan paralel hanya jika tahap `build` sukses, menghemat waktu sekaligus mencegah job hilir berjalan pada kode yang gagal build.
- `node-version-file: '.nvmrc'` dan `cache-dependency-path: 'package-lock.json'` memastikan runner GitHub memakai Node `20.11.1` yang sama dengan kontrak repo dan cache npm hanya invalid saat lockfile berubah.
- `concurrency` (`cancel-in-progress: true`) mencegah antrean run lama menumpuk ketika ada push beruntun pada branch yang sama.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Workflow CI dengan 4 job telah dibuat dan seluruh check kode (`build`, `test`, `lint`) serta skenario gagal-pulih terverifikasi lokal; eksekusi pada runner GitHub Actions menunggu remote repository dihubungkan.
- Job `security-audit` memperlihatkan fungsi gate keamanan CI yang langsung mendeteksi risiko *high* pada `express@4.18.2`.
