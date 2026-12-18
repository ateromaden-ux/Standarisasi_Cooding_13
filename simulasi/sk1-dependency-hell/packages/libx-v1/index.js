function formatPrice(amount, currency = 'IDR') {
  return `${currency} ${Number(amount).toLocaleString('en-US')} (libx@1.2.0)`;
}

module.exports = { formatPrice, version: '1.2.0' };
