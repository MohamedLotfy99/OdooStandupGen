import type { ReactElement } from 'react'
import { useClearHistoryMutation, useHistoryQuery } from '../features/history/useHistoryQueries'

export function HistoryPage(): ReactElement {
  const historyQuery = useHistoryQuery()
  const clearMutation = useClearHistoryMutation()

  const entries = historyQuery.data ?? []

  return (
    <div className="page history-page">
      {entries.length === 0 && <p className="empty-state">No standups generated yet.</p>}

      {entries.map((entry) => (
        <section key={entry.id}>
          <div className="history-entry-header">
            <strong>{entry.rangeLabel}</strong>
            <span className="notice">{new Date(entry.createdAt).toLocaleString()}</span>
            <button className="btn-secondary" onClick={() => navigator.clipboard.writeText(entry.text)}>
              Copy
            </button>
          </div>
          <pre className="history-entry-text">{entry.text}</pre>
        </section>
      ))}

      {entries.length > 0 && (
        <button className="btn-ghost" onClick={() => clearMutation.mutate()} disabled={clearMutation.isPending}>
          Clear history
        </button>
      )}
    </div>
  )
}
