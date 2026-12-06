import type { DateRange } from '@shared/types'

/** Extends a range backward from `anchor` (the most recent logged day) by `days` total days. */
export function rangeEndingAt(anchor: string, days: number): DateRange {
  const to = new Date(`${anchor}T00:00:00`)
  const from = new Date(to)
  from.setDate(from.getDate() - (days - 1))
  return { from: from.toISOString().slice(0, 10), to: anchor }
}
