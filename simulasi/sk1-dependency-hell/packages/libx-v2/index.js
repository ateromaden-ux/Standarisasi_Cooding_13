function formatPrice({ amount, currency = 'USD' }) {
  if (typeof amount !== 'number') {
    throw new TypeError('libx@2.0.0 membutuhkan parameter objek { amount: number, currency }');
  }
  return `${currency} ${amount.toFixed(2)} (libx@2.0.0)`;
}

module.exports = { formatPrice, version: '2.0.0' };
