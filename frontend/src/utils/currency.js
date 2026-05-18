/** Format a number as Indonesian Rupiah: Rp 25.000 */
export function formatCurrency(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) return 'Rp 0'
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`
}

/** Strip non-digit characters and return integer */
export function parseCurrencyInput(str) {
  return parseInt(String(str).replace(/\D/g, ''), 10) || 0
}
