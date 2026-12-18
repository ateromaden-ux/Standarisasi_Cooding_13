# Laporan Studi Kasus 3 (SK3) — Dependensi Rentan

## 1. Tujuan
Mengklasifikasikan kerentanan dari `npm audit` berdasarkan severity, tipe (direct/transitive), dan ketersediaan perbaikan non-breaking, menyusun rencana perbaikan bertahap di branch terpisah, mengaktifkan Dependabot, dan mencatat perubahan di `CHANGELOG.md`.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia

## 3. Langkah & Perintah
1. Menjalankan `npm install` dan `npm audit --json` pada simulasi `simulasi/sk3-dependensi-rentan` (`express@4.18.2` + `lodash@4.17.15`).
2. Mengklasifikasikan seluruh temuan dengan `node classify.js audit-before.json`.
3. Menjalankan remediasi bertahap (simulasi perbaikan per branch):
   - Tahap 1 (simulasi branch `fix/deps-lodash`): `npm install lodash@4.18.1 --save-exact` lalu `npm audit`
   - Tahap 2 (simulasi branch `fix/deps-express`): `npm install express@4.22.3 --save-exact` lalu `npm audit`
4. Membuat konfigurasi Dependabot di [.github/dependabot.yml](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/.github/dependabot.yml) dan mencatat perubahan di [CHANGELOG.md](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/CHANGELOG.md).

## 4. Hasil
Output asli tersimpan di [sk1-sk2-sk3.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/sk1-sk2-sk3.txt).

### Tabel Klasifikasi Vulnerability (dari `classify.js` atas `audit-before.json`)
| Paket | Severity | Tipe | Fix Non-Breaking? | Target Fix | Advisory Utama |
|---|---|---|---|---|---|
| `body-parser` | high | Transitive | Ya (Minor/Patch, di luar pin exact) | `express@4.22.3` | GHSA-qwcr-r2fm-qrc7, GHSA-v422-hmwv-36x6, GHSA-27r3-jxmh-p828 |
| `cookie` | low | Transitive | Ya (Minor/Patch, di luar pin exact) | `express@4.22.3` | GHSA-pxg6-pf52-xh8x |
| `express` | high | Direct | Ya (Minor/Patch, di luar pin exact) | `express@4.22.3` | GHSA-qw6h-vgh9-j6wx, GHSA-rv95-896h-c2vc |
| `lodash` | high | Direct | Ya (Minor/Patch, di luar pin exact) | `lodash@4.18.1` | GHSA-35jh-r3h4-6jhm, GHSA-p6mc-m468-83gw, GHSA-29mw-wpgm-hmr9, GHSA-r5fr-rjxr-66jc, GHSA-xxjr-mmjv-4gpg |
| `path-to-regexp` | high | Transitive | Ya (Minor/Patch, di luar pin exact) | `express@4.22.3` | GHSA-9wv6-86v2-598j, GHSA-rhx6-c78j-4q9w, GHSA-37ch-88jc-xwx2 |
| `qs` | moderate | Transitive | Ya (Minor/Patch, di luar pin exact) | `express@4.22.3` | GHSA-w7fw-mjwx-w883, GHSA-6rw7-vpxm-498p, GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw |
| `send` | low | Transitive | Ya (Minor/Patch, di luar pin exact) | `express@4.22.3` | GHSA-m6fv-jmcg-4jfg |
| `serve-static` | low | Transitive | Ya (via parent/update) | `auto` | GHSA-cm22-4g7w-348p |

### Hasil Remediasi Bertahap (Sebelum vs Sesudah)
- **Awal**: `8 vulnerabilities (3 low, 1 moderate, 4 high)`
- **Setelah Tahap 1 (`lodash@4.18.1`)**: `7 vulnerabilities (3 low, 1 moderate, 3 high)`
- **Setelah Tahap 2 (`express@4.22.3`)**: **`found 0 vulnerabilities`**

### Rencana Perbaikan Bertahap di Branch Terpisah
1. **Branch 1 (`fix/deps-lodash`)**: Upgrade direct dependency `lodash` (`4.17.15` -> `4.18.1`), jalankan `npm test`, buat PR kecil terisolasi.
2. **Branch 2 (`fix/deps-express`)**: Upgrade direct dependency `express` (`4.18.2` -> `4.22.3`) yang sekaligus menutup seluruh kerentanan transitif (`body-parser`, `path-to-regexp`, `qs`, `cookie`, `send`, `serve-static`), jalankan `npm test` + regression test, lalu merge dan catat di `CHANGELOG.md`.
3. **Otomasi Lanjutan**: Dependabot mingguan (`.github/dependabot.yml`) untuk `npm` dan `github-actions` guna mencegah penumpukan utang keamanan.

## 5. Analisis *(Draf Poin-Poin)*
- Memisahkan perbaikan ke branch per paket (`lodash` dan `express` terpisah) memudahkan *code review*, mempercepat isolasi jika ada regresi, dan menjaga *blast radius* tetap kecil.
- Seluruh kerentanan pada simulasi ini ternyata memiliki jalur perbaikan *non-breaking* (masih dalam major `4.x`), tetapi tidak diterapkan otomatis oleh `npm audit fix` karena versi di `package.json` di-pin *exact*.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Klasifikasi kerentanan membantu memprioritaskan paket *high* dan *direct* lebih dulu, serta membedakan mana yang bisa ditambal aman dan mana yang berisiko *breaking*.
- Kombinasi audit CI, perbaikan bertahap di branch terpisah, Dependabot, dan pencatatan di `CHANGELOG.md` membentuk siklus manajemen keamanan dependensi yang berkelanjutan.
