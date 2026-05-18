const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

/** DD MMM YYYY  e.g. "18 Mei 2026" — used on receipts */
export function formatReceiptDate(date) {
  const d = new Date(date)
  return `${String(d.getDate()).padStart(2,'0')} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

/** DD/MM/YYYY — used in table views */
export function formatTableDate(date) {
  const d = new Date(date)
  return [d.getDate(), d.getMonth()+1, d.getFullYear()]
    .map(n => String(n).padStart(2,'0'))
    .join('/')
}

/** HH:MM 24-hour */
export function formatTime(date) {
  const d = new Date(date)
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

/** YYYY-MM-DD for API queries */
export function toISODate(date = new Date()) {
  return new Date(date).toISOString().slice(0, 10)
}

/** "Good morning / afternoon / evening" greeting */
export function greeting(name) {
  const h = new Date().getHours()
  const salut = h < 12 ? 'Selamat pagi' : h < 17 ? 'Selamat siang' : 'Selamat malam'
  const emoji = h < 12 ? '☀️' : h < 17 ? '🌤️' : '🌙'
  return `${salut}, ${name} ${emoji}`
}
