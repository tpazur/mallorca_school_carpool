import { t } from './i18n'

export const WEEKDAYS = [0, 1, 2, 3, 4]
export const DIRECTIONS = [
  { key: 'to_school', icon: '🏫', defaultTime: '08:30' },
  { key: 'from_school', icon: '🏠', defaultTime: '16:30' },
]

export const dayName = (i) => t('days')[i]
export const dirLabel = (key) => t(`dir.${key}`)
export const dirIcon = (key) => DIRECTIONS.find((d) => d.key === key)?.icon ?? ''
export const statusLabel = (s) => t(`status.${s}`)

/** Compact schedule summary, e.g. "🏫 To school: Mon–Fri 08:30" */
export function scheduleSummary(slots) {
  return DIRECTIONS.map((d) => {
    const ds = slots.filter((s) => s.direction === d.key)
    if (!ds.length) return null
    const byTime = {}
    for (const s of ds) (byTime[s.time] ||= []).push(s.weekday)
    const parts = Object.entries(byTime).map(([time, days]) => {
      days.sort()
      const contiguous = days.length > 2 && days.every((x, i) => i === 0 || x === days[i - 1] + 1)
      const dayStr = contiguous ? `${dayName(days[0])}–${dayName(days.at(-1))}` : days.map(dayName).join(', ')
      return `${dayStr} ${time}`
    })
    return `${d.icon} ${dirLabel(d.key)}: ${parts.join('; ')}`
  }).filter(Boolean)
}
