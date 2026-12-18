const libx = require('libx');

const output = libx.formatPrice({ amount: 99.5, currency: 'USD' });
console.log(`[service-b] menggunakan libx@${libx.version} -> ${output}`);
