import { useEffect, useState, type ReactElement } from 'react'
import type { DateRange, GroupedEntry } from '@shared/types'
import { useDefaultRangeQuery, useGroupedTimesheetsQuery } from './useTimesheetsQueries'
import { rangeEndingAt } from '../../utils/dateRange'

const PRESETS = [
  { label: 'Last logged day', days: 1 },
  { label: 'Last 2 days', days: 2 },
  { label: 'Last 3 days', days: 3 },
  { label: 'Last 7 days', days: 7 }
]

interface Props {
  onEntriesChange: (entries: GroupedEntry[], range: DateRange | null) => void
}

export function TimesheetsPanel({ onEntriesChange }: Props): ReactElement {
  const defaultRangeQuery = useDefaultRangeQuery()
  const [range, setRange] = useState<DateRange | null>(null)

  useEffect(() => {
    if (defaultRangeQuery.data && !range) {
      setRange(defaultRangeQuery.data)
    }
  }, [defaultRangeQuery.data, range])

  const groupedQuery = useGroupedTimesheetsQuery(range)

  useEffect(() => {
    onEntriesChange(groupedQuery.data ?? [], range)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupedQuery.data, range])

  function applyPreset(days: number): void {
    if (!defaultRangeQuery.data) return
    setRange(rangeEndingAt(defaultRangeQuery.data.to, days))
  }

  return (
    <div className="timesheets-panel">
      <div className="range-presets">
        {PRESETS.map((p) => {
          const isActive =
            !!defaultRangeQuery.data &&
            range?.to === defaultRangeQuery.data.to &&
            rangeEndingAt(defaultRangeQuery.data.to, p.days).from === range?.from
          return (
            <button
              key={p.days}
              onClick={() => applyPreset(p.days)}
              disabled={!defaultRangeQuery.data}
              aria-current={isActive}
            >
              {p.label}
            </button>
          )
        })}
      </div>
      <div className="range-custom">
        <label>
          From
          <input
            type="date"
            value={range?.from ?? ''}
            onChange={(e) => setRange((r) => ({ from: e.target.value, to: r?.to ?? e.target.value }))}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={range?.to ?? ''}
            onChange={(e) => setRange((r) => ({ from: r?.from ?? e.target.value, to: e.target.value }))}
          />
        </label>
      </div>

      {groupedQuery.isLoading && <p>Loading timesheet entries…</p>}
      {groupedQuery.isError && <p className="error">Failed to load timesheets: {(groupedQuery.error as Error).message}</p>}
      {groupedQuery.data && groupedQuery.data.length === 0 && <p>No entries found for this range.</p>}

      {groupedQuery.data && groupedQuery.data.length > 0 && (
        <ul className="grouped-entries-preview">
          {groupedQuery.data.map((g) => (
            <li key={`${g.projectId}-${g.taskId}`}>
              <strong>
                {g.projectName} — {g.taskName}
              </strong>{' '}
              ({g.hours}h)
              <ul>
                {g.descriptions.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
