# Laporan Latihan 4 — Audit Keamanan Dependensi

## 1. Tujuan
Mengidentifikasi kerentanan keamanan (CVE/GHSA) pada dependensi langsung dan transitif menggunakan `npm audit`, mengamati dampak penambahan paket rentan (`lodash@4.17.15`), serta membandingkan perilaku `npm audit fix` dan `npm audit fix --force`.

## 2. Environment
- **OS**: Microsoft Windows 11 Home (10.0.26300, 64-bit)
- **Node.js (`node -v`)**: `v24.19.0`
- **npm (`npm -v`)**: `11.17.0`
- **Docker (`docker -v`)**: Tidak tersedia

## 3. Langkah & Perintah
1. Menjalankan `npm audit` pada baseline (`express@4.18.2`).
2. Menambahkan paket rentan secara exact:
   ```powershell
   npm install lodash@4.17.15 --save-exact
   ```
3. Menjalankan `npm audit` dan `npm audit --json` setelah penambahan `lodash@4.17.15`.
4. Menjalankan `npm audit fix` lalu mengecek `npm audit` kembali.
5. Menjalankan `npm audit fix --force` sebagai perbandingan (lalu mengembalikan `package.json` dan `package-lock.json` ke baseline awal agar kode aplikasi tetap bersih).

## 4. Hasil
Output asli tersimpan di:
- [l4-audit-keamanan.txt](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l4-audit-keamanan.txt)
- [l4-audit-with-lodash.json](file:///c:/laragon/www/standarisasicooding/latihan-dependensi-build/laporan/output/l4-audit-with-lodash.json)

Ringkasan Sebelum vs Sesudah:
- **Baseline (`express@4.18.2`)**: `7 vulnerabilities (3 low, 1 moderate, 3 high)` — berasal dari dependensi transitif (`body-parser`, `cookie`, `path-to-regexp`, `qs`, `send`, `serve-static`).
- **Setelah tambah `lodash@4.17.15`**: `8 vulnerabilities (3 low, 1 moderate, 4 high)`.
- **Setelah `npm audit fix` (tanpa `--force`)**: Tetap `8 vulnerabilities (3 low, 1 moderate, 4 high)` karena `express` (`"4.18.2"`) dan `lodash` (`"4.17.15"`) di-pin exact sehingga pembaruan ke `express@4.22.3` dan `lodash@4.18.1` berada di luar range deklarasi di `package.json`.
- **Setelah `npm audit fix --force`**: `found 0 vulnerabilities` (mengubah `package.json` menjadi `"express": "^4.22.3"` dan `"lodash": "^4.18.1"`).

### Daftar Advisory / GHSA & Severity yang Muncul
*(Catatan: `npm audit` pada npm 11 menampilkan GitHub Security Advisory / GHSA ID & CWE secara langsung di output terminal & JSON).*

| Paket | Tipe | Severity | Advisory (GHSA) & CWE | Ringkasan Masalah |
|---|---|---|---|---|
| `lodash` (`<=4.17.23`) | Direct | **High** | `GHSA-35jh-r3h4-6jhm` (CWE-77, CWE-94), `GHSA-p6mc-m468-83gw` (CWE-770, CWE-1321), `GHSA-29mw-wpgm-hmr9` (CWE-400, CWE-1333), `GHSA-r5fr-rjxr-66jc` (CWE-94), `GHSA-xxjr-mmjv-4gpg` (CWE-1321) | Command Injection, Code Injection via `_.template`, Prototype Pollution, dan ReDoS |
| `body-parser` (`<=1.20.8`) | Transitive (`express`) | **High** | `GHSA-qwcr-r2fm-qrc7` (CWE-405), `GHSA-v422-hmwv-36x6` (CWE-770), `GHSA-27r3-jxmh-p828` (CWE-248) | Denial of Service saat URL encoding / invalid limit / trailing bytes |
| `path-to-regexp` (`<=0.1.12`) | Transitive (`express`) | **High** | `GHSA-9wv6-86v2-598j`, `GHSA-rhx6-c78j-4q9w`, `GHSA-37ch-88jc-xwx2` (CWE-1333) | Backtracking regular expression / ReDoS |
| `qs` (`<=6.16.0`) | Transitive (`express`/`body-parser`) | **Moderate** | `GHSA-w7fw-mjwx-w883` (CWE-20), `GHSA-6rw7-vpxm-498p` (CWE-20), `GHSA-4mjr-xmp4-gh2g` (CWE-248, CWE-703), `GHSA-6pq8-jhm2-2vcw` (CWE-248, CWE-704) | `arrayLimit` bypass & DoS |
| `cookie` (`<0.7.0`) | Transitive (`express`) | **Low** | `GHSA-pxg6-pf52-xh8x` (CWE-74) | Karakter di luar batas pada nama/path/domain cookie |
| `send` (`<0.19.0`) & `serve-static` (`<=1.16.0`) | Transitive (`express`) | **Low** | `GHSA-m6fv-jmcg-4jfg` & `GHSA-cm22-4g7w-348p` (CWE-79) | Template injection yang dapat memicu XSS |

## 5. Analisis *(Draf Poin-Poin)*
- `npm audit fix` hanya melakukan pembaruan di dalam semver range yang diizinkan `package.json`; karena keduanya di-pin exact (`4.18.2` dan `4.17.15`), tidak ada perubahan yang diterapkan.
- **Peringatan risiko `npm audit fix --force`**: perintah ini mengabaikan batasan versi di `package.json` dan bahkan menulis ulang manifest (`"express": "^4.22.3"`, `"lodash": "^4.18.1"`). Pada kasus lain, `--force` bisa melompat ke *major version* (breaking change) yang merusak aplikasi di runtime jika tidak diuji.

## 6. Kesimpulan & Refleksi *(Draf Poin-Poin)*
- Audit keamanan harus dijalankan berkala karena paket yang dahulu aman atau transitif dapat memiliki advisory baru.
- Hindari menjalankan `npm audit fix --force` secara membabi-buta di production; lebih aman melakukan upgrade terencana di branch terpisah disertai pengujian otomatis.
