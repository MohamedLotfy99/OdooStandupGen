import { useState, type ReactElement } from 'react'
import type { DateRange, GroupedEntry } from '@shared/types'
import { TimesheetsPanel } from '../features/timesheets/TimesheetsPanel'
import { useGroupedTimesheetsQuery, useOpenTasksQuery } from '../features/timesheets/useTimesheetsQueries'
import { standupApi } from '../features/standup/standupApi'
import { useStandupStore } from '../features/standup/useStandupStore'
import { useSettingsQuery } from '../features/settings/useSettingsQuery'
import { useAddHistoryMutation } from '../features/history/useHistoryQueries'

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function StandupPage(): ReactElement {
  const [yesterday, setYesterday] = useState<GroupedEntry[]>([])
  const [range, setRange] = useState<DateRange | null>(null)
  const [inferring, setInferring] = useState(false)

  const todayRange: DateRange = { from: today(), to: today() }
  const todayQuery = useGroupedTimesheetsQuery(todayRange)
  const openTasksQuery = useOpenTasksQuery(false)

  const { text, todayManualText, usedAi, aiError, generating, setText, setTodayManualText, setResult, setGenerating } =
    useStandupStore()
  const settingsQuery = useSettingsQuery()
  const addHistoryMutation = useAddHistoryMutation()

  function handleEntriesChange(entries: GroupedEntry[], selectedRange: DateRange | null): void {
    setYesterday(entries)
    setRange(selectedRange)
  }

  async function handleGenerate(): Promise<void> {
    setGenerating(true)
    try {
      const result = await standupApi.generate({
        yesterday,
        todayFromTimesheet: todayQuery.data ?? [],
        todayManualText
      })
      setResult(result.text, result.usedAi, result.aiError)
      if (settingsQuery.data?.autoCopyAfterGenerate) {
        navigator.clipboard.writeText(result.text)
      }
      if (range) {
        addHistoryMutation.mutate({
          createdAt: new Date().toISOString(),
          rangeLabel: range.from === range.to ? range.from : `${range.from} to ${range.to}`,
          text: result.text
        })
      }
    } finally {
      setGenerating(false)
    }
  }

  async function handleInferFromOpenTasks(): Promise<void> {
    setInferring(true)
    try {
      const { data } = await openTasksQuery.refetch()
      const draft = (data ?? [])
        .map((t) => `Continue ${t.taskName} (${t.projectName})`)
        .join('\n')
      setTodayManualText(draft || todayManualText)
    } finally {
      setInferring(false)
    }
  }

  function handleCopy(): void {
    navigator.clipboard.writeText(text)
  }

  const todayHasEntries = (todayQuery.data?.length ?? 0) > 0

  return (
    <div className="page standup-page">
      <section>
        <h3>Yesterday</h3>
        <TimesheetsPanel onEntriesChange={handleEntriesChange} />
      </section>

      <section>
        <h3>Today</h3>
        {todayHasEntries ? (
          <p className="notice">Today's timesheet already has entries — these will be summarized automatically.</p>
        ) : (
          <>
            <textarea
              placeholder="What do you plan to do today?"
              value={todayManualText}
              onChange={(e) => setTodayManualText(e.target.value)}
              rows={4}
            />
            <button className="btn-secondary" onClick={handleInferFromOpenTasks} disabled={inferring}>
              {inferring ? 'Inferring…' : 'Infer from open tasks'}
            </button>
          </>
        )}
      </section>

      <section>
        <div className="button-row">
          <button onClick={handleGenerate} disabled={generating || !range}>
            {generating ? 'Generating…' : text ? 'Regenerate' : 'Generate'}
          </button>
          <button className="btn-secondary" onClick={handleCopy} disabled={!text}>
            Copy to clipboard
          </button>
        </div>
        {usedAi === false && text && (
          <p className="notice">
            Showing raw grouping (no AI applied){aiError ? `: ${aiError}` : '.'}
          </p>
        )}

        <textarea
          className="standup-output"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          placeholder="Your standup will appear here after generating."
        />
      </section>
    </div>
  )
}
