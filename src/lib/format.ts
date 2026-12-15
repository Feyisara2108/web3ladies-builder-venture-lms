export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Whole calendar days between `iso` and now, in the viewer's time zone:
 * 0 = today, 1 = yesterday. (Counting 24-hour blocks instead would call
 * something from last night "today".)
 */
export function calendarDaysAgo(iso: string, now: Date = new Date()) {
  const d = new Date(iso)
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  return Math.round((startOfDay(now) - startOfDay(d)) / (1000 * 60 * 60 * 24))
}

/** "today, 3:45 PM", "yesterday, 9:12 PM", "3 days ago", then a date. */
export function timeAgo(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const days = calendarDaysAgo(iso, now)
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  if (days <= 0) return `today, ${time}`
  if (days === 1) return `yesterday, ${time}`
  if (days < 7) return `${days} days ago`
  return d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

/** A timestamp as a local-time "YYYY-MM-DDTHH:mm" string for <input type="datetime-local">. */
export function toDateTimeInput(iso: string | Date) {
  const date = new Date(iso)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

export function nowForDateTimeInput() {
  return toDateTimeInput(new Date())
}

export function todayForDateInput() {
  return nowForDateTimeInput().slice(0, 10)
}

export const stageLabels: Record<string, string> = {
  ideation: 'Ideation',
  validation: 'Validation',
  building: 'Building',
  testing: 'Testing',
  launch: 'Launch',
}

export const stageOrder = ['ideation', 'validation', 'building', 'testing', 'launch']
