/** Short French day names, Sunday first like `Date#getDay`. */
const WEEKDAYS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."]

function isToday(d: Date): boolean {
  return d.toDateString() === new Date().toDateString()
}

/** « Aujourd'hui », « Hier », else « mer. 24/9 ». */
export function dayLong(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  const y = new Date()
  y.setDate(y.getDate() - 1)
  if (isToday(d)) return "Aujourd'hui"
  if (d.toDateString() === y.toDateString()) return "Hier"
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`
}

/** « 24/9 » under a column; « auj. » for today. */
export function dayShort(d: Date): string {
  return isToday(d) ? "auj." : `${d.getDate()}/${d.getMonth() + 1}`
}

/** « il y a 12 s », « il y a 3 min ». */
export function ago(ms: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ms) / 1000))
  return s < 60 ? `il y a ${s} s` : `il y a ${Math.round(s / 60)} min`
}
