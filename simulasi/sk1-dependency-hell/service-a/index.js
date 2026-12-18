const libx = require('libx');

const output = libx.formatPrice(150000, 'IDR');
console.log(`[service-a] menggunakan libx@${libx.version} -> ${output}`);
