const libxV2 = require('./packages/libx-v2');

console.log('=== Simulasi Konflik Jika Dipaksa Satu Versi (libx@2.0.0 untuk service-a) ===');
try {
  // service-a memanggil API gaya v1: formatPrice(150000, 'IDR')
  console.log(libxV2.formatPrice(150000, 'IDR'));
} catch (err) {
  console.error(`ERROR runtime terdeteksi: ${err.name}: ${err.message}`);
  process.exitCode = 0; // Ditangkap sebagai bukti konflik API
}
