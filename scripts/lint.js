const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const filesToCheck = ['index.js', path.join('tests', 'app.test.js'), path.join('scripts', 'lint.js')];

for (const file of filesToCheck) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`Lint gagal pada syntax check: ${file}`);
    process.exit(result.status || 1);
  }
}

JSON.parse(fs.readFileSync('package.json', 'utf8'));
const nvmrc = fs.readFileSync('.nvmrc', 'utf8').trim();
if (!/^\d+\.\d+\.\d+$/.test(nvmrc)) {
  console.error(`Format .nvmrc tidak valid: "${nvmrc}"`);
  process.exit(1);
}

console.log(`Lint OK: ${filesToCheck.length} file JS, package.json valid, .nvmrc=${nvmrc}`);
