# Dokumentasi Manajemen Dependensi & Isolasi Service (SK1)

## Latar Belakang Masalah (Dependency Hell)
Dalam arsitektur multi-service, **Service A** membutuhkan `libx@1.2.0` (API positional `formatPrice(amount, currency)`), sedangkan **Service B** membutuhkan `libx@2.0.0` (API objek `formatPrice({ amount, currency })`). Jika kedua service dipaksa memakai satu `node_modules` bersama tanpa isolasi atau memaksa satu versi via `overrides`/`resolutions`, salah satu service mengalami *breaking change* (`TypeError`) saat runtime.

## Solusi yang Dipilih: Isolasi Container Per Service
Setiap service memiliki `package.json`, `package-lock.json`, dan `Dockerfile` multi-stage terpisah:
- `simulasi/sk1-dependency-hell/service-a/Dockerfile` menginstal dan mengemas hanya `libx@1.2.0`.
- `simulasi/sk1-dependency-hell/service-b/Dockerfile` menginstal dan mengemas hanya `libx@2.0.0`.

Dengan pendekatan ini, konflik versi diselesaikan di batas container: kedua service dapat di-build, diuji, dan di-deploy secara independen tanpa saling memengaruhi.

## Perbandingan Trade-Off

| Aspek | Isolasi Container (Dockerfile Terpisah) | npm/Yarn Workspaces (Hoisting Terbatas) | `overrides` / `resolutions` (Paksa 1 Versi) |
|---|---|---|---|
| **Isolasi Runtime** | Total (OS, Node, dan `node_modules` terpisah) | Parsial (hoisting ke root dapat membocorkan dependensi jika tidak hati-hati) | Tidak ada isolasi (semua dipaksa ke 1 versi) |
| **Menangani Breaking Major (`1.x` vs `2.x`)** | Sangat baik, masing-masing tetap memakai versi yang kompatibel | Bisa, selama nested `node_modules` tidak bentrok di tooling/bundling | **Gagal** jika API 1.x dan 2.x tidak kompatibel (memicu error runtime) |
| **Ukuran & Waktu Build** | Lebih besar (tiap service punya image & layer sendiri) | Lebih hemat disk karena sharing paket yang sama | Hemat, tetapi rawan regresi |
| **Kompleksitas CI/CD** | Perlu pipeline/image terpisah per service | Satu pipeline monorepo, perlu orkestrasi workspace | Sederhana, tetapi berisiko tinggi saat upgrade |
| **Kapan Dipilih** | Microservices dengan siklus rilis independen atau butuh runtime/versi berbeda | Monorepo dengan banyak paket yang kompatibel dan ingin berbagi tooling | Darurat/sementara untuk mem-patch CVE pada dependensi transitif yang masih kompatibel |
