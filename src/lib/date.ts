/** Date helpers. Everything here works in local time: a due date is a day, not an instant. */

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

export function parseISODate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function startOfToday(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function daysUntil(value: string, today = startOfToday()): number {
  const target = parseISODate(value)
  return Math.round((target.getTime() - today.getTime()) / 86_400_000)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "12 Mar" — short on purpose, cards are dense. */
export function formatDue(value: string): string {
  const date = parseISODate(value)
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`
}

export function dueState(value: string | null, today = startOfToday()): 'none' | 'overdue' | 'today' | 'soon' | 'later' {
  if (!value) return 'none'
  const diff = daysUntil(value, today)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  if (diff <= 3) return 'soon'
  return 'later'
}

export function formatStamp(value: string): string {
  const date = new Date(value)
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
