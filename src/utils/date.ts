// All dates are handled as local-time "yyyy-mm-dd" strings so there is
// no timezone drift when comparing or displaying days.

export function toDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayStr(): string {
  return toDateStr(new Date())
}

export function parseDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(s: string, n: number): string {
  const d = parseDateStr(s)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

export function isToday(s: string): boolean {
  return s === todayStr()
}

export function isPast(s: string): boolean {
  return s < todayStr()
}

// "Monday, July 6" (adds year only when it differs from the current year)
export function formatLong(s: string): string {
  const d = parseDateStr(s)
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  })
}

export function formatShort(s: string): string {
  const d = parseDateStr(s)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })
}

export interface CalendarCell {
  date: string
  day: number
  inMonth: boolean
}

// Returns a 6x7 grid (42 cells) covering the given month, padded with
// leading/trailing days from adjacent months. Weeks start on Sunday.
export function monthMatrix(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1)
  const startOffset = first.getDay() // 0 = Sunday
  const start = new Date(year, month, 1 - startOffset)

  const cells: CalendarCell[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    cells.push({
      date: toDateStr(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
    })
  }
  return cells
}

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
