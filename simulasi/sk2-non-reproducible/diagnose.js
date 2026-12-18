const fs = require('node:fs');
const path = require('node:path');

function checkDir(label, dir) {
  const gitignore = fs.readFileSync(path.join(dir, '.gitignore'), 'utf8');
  const workflow = fs.readFileSync(path.join(dir, '.github', 'workflows', 'ci.yml'), 'utf8');
  const hasNvmrc = fs.existsSync(path.join(dir, '.nvmrc'));
  const hasLockfile = fs.existsSync(path.join(dir, 'package-lock.json'));

  const checks = [
    {
      step: '1. Lockfile ter-commit & tidak di-ignore',
      pass: hasLockfile && !/^package-lock\.json$/m.test(gitignore),
      detail: hasLockfile ? 'package-lock.json ada dan dilacak' : 'package-lock.json hilang/di-ignore'
    },
    {
      step: '2. Gunakan npm ci (bukan npm install)',
      pass: /\bnpm ci\b/.test(workflow) && !/\bnpm install\b/.test(workflow),
      detail: /\bnpm ci\b/.test(workflow) ? 'Memakai npm ci' : 'Masih memakai npm install'
    },
    {
      step: '3. Pin versi Node via .nvmrc & node-version-file',
      pass: hasNvmrc && /node-version-file:\s*['"]?\.nvmrc['"]?/.test(workflow),
      detail: hasNvmrc ? '.nvmrc dipakai oleh setup-node' : '.nvmrc tidak ada / pakai latest'
    },
    {
      step: '4. Cache key berbasis lockfile',
      pass: /cache:\s*['"]?npm['"]?/.test(workflow) && /cache-dependency-path:\s*['"]?package-lock\.json['"]?/.test(workflow),
      detail: /cache-dependency-path/.test(workflow) ? 'Cache terikat ke package-lock.json' : 'Tidak ada cache berbasis lockfile'
    },
    {
      step: '5. Environment variable eksplisit (NODE_ENV)',
      pass: /NODE_ENV:\s*production/.test(workflow),
      detail: /NODE_ENV:\s*production/.test(workflow) ? 'NODE_ENV=production eksplisit' : 'NODE_ENV tidak diset eksplisit'
    }
  ];

  console.log(`\n=== Diagnosis 5 Langkah: ${label} ===`);
  let passed = 0;
  for (const c of checks) {
    if (c.pass) passed += 1;
    console.log(`[${c.pass ? 'PASS' : 'FAIL'}] ${c.step} -> ${c.detail}`);
  }
  console.log(`Skor: ${passed}/${checks.length}`);
}

const base = __dirname;
checkDir('SEBELUM (broken)', path.join(base, 'broken'));
checkDir('SESUDAH (fixed)', path.join(base, 'fixed'));
