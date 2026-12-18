const fs = require('node:fs');

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: node classify.js <audit-json-file>');
  process.exit(1);
}

const raw = fs.readFileSync(inputPath, 'utf8').replace(/^\uFEFF/, '');
const report = JSON.parse(raw);

console.log('Summary:', JSON.stringify(report.metadata.vulnerabilities));
console.log('| Paket | Severity | Tipe | Fix Non-Breaking? | Target Fix | Advisory Utama |');
console.log('|---|---|---|---|---|---|');

for (const [pkg, v] of Object.entries(report.vulnerabilities)) {
  const tipe = v.isDirect ? 'Direct' : 'Transitive';
  let nonBreaking = 'Tidak / Manual';
  let target = '-';
  if (v.fixAvailable === true) {
    nonBreaking = 'Ya (via parent/update)';
    target = 'auto';
  } else if (v.fixAvailable && typeof v.fixAvailable === 'object') {
    nonBreaking = v.fixAvailable.isSemVerMajor ? 'Tidak (Major/Breaking)' : 'Ya (Minor/Patch, di luar pin exact)';
    target = `${v.fixAvailable.name}@${v.fixAvailable.version}`;
  }
  const advisories = v.via
    .filter((x) => typeof x === 'object' && x.url)
    .map((x) => x.url.split('/').pop())
    .join(', ') || v.via.join(', ');
  console.log(`| \`${pkg}\` | ${v.severity} | ${tipe} | ${nonBreaking} | \`${target}\` | ${advisories} |`);
}
