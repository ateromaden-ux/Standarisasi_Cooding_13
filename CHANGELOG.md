# Changelog

Semua perubahan penting terkait dependensi, build, dan keamanan proyek dicatat di file ini.

## [Unreleased]

### Added
- Pipeline CI GitHub Actions (`.github/workflows/ci.yml`) dengan 4 job (`build`, `test`, `lint`, `security-audit`), `.nvmrc`, lockfile cache, dan `concurrency`.
- Konfigurasi Dependabot (`.github/dependabot.yml`) untuk pembaruan mingguan ekosistem `npm` dan `github-actions`.
- Unit/smoke test (`tests/app.test.js`) dan script lint (`scripts/lint.js`).

### Security (Simulasi Remediasi SK3 — Branch Terpisah)
- Mengklasifikasikan 8 kerentanan pada simulasi `express@4.18.2` + `lodash@4.17.15` (3 low, 1 moderate, 4 high).
- Memverifikasi rencana perbaikan bertahap di branch terpisah (`fix/deps-lodash` -> `lodash@4.18.1`, lalu `fix/deps-express` -> `express@4.22.3`), menurunkan temuan `npm audit` menjadi `0 vulnerabilities` tanpa breaking major upgrade.
