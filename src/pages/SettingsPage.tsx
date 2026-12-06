import { useEffect, useState, type ReactElement } from 'react'
import type { AppSettings } from '@shared/types'
import { useSaveSettingsMutation, useSettingsQuery } from '../features/settings/useSettingsQuery'

export function SettingsPage(): ReactElement {
  const settingsQuery = useSettingsQuery()
  const saveMutation = useSaveSettingsMutation()
  const [draft, setDraft] = useState<AppSettings | null>(null)

  useEffect(() => {
    if (settingsQuery.data && !draft) {
      setDraft(settingsQuery.data)
    }
  }, [settingsQuery.data, draft])

  if (!draft) {
    return (
      <div className="page settings-page">
        <p>Loading…</p>
      </div>
    )
  }

  function handleSave(): void {
    if (draft) saveMutation.mutate(draft)
  }

  return (
    <div className="page settings-page">
      <section>
        <label>
          AI provider
          <select
            value={draft.ai.provider}
            onChange={(e) => setDraft({ ...draft, ai: { ...draft.ai, provider: e.target.value as 'gemini' | 'none' } })}
          >
            <option value="none">None (template only, no AI)</option>
            <option value="gemini">Google Gemini (free tier)</option>
          </select>
        </label>

        {draft.ai.provider === 'gemini' && (
          <>
            <label>
              Gemini API key
              <input
                type="password"
                value={draft.ai.apiKey}
                onChange={(e) => setDraft({ ...draft, ai: { ...draft.ai, apiKey: e.target.value } })}
                placeholder="From Google AI Studio"
              />
              <p className="notice">
                Get one at aistudio.google.com/apikey — use "Create API key in new project" (a project with no billing
                account attached). If generation reports a quota of 0, the project behind your key has billing linked
                and isn't eligible for the free tier — create a fresh key in a new, billing-free project.
              </p>
            </label>
            <label>
              Model
              <input
                value={draft.ai.model}
                onChange={(e) => setDraft({ ...draft, ai: { ...draft.ai, model: e.target.value } })}
              />
            </label>
          </>
        )}

        <label>
          Prompt template
          <textarea
            rows={10}
            value={draft.ai.promptTemplate}
            onChange={(e) => setDraft({ ...draft, ai: { ...draft.ai, promptTemplate: e.target.value } })}
          />
        </label>
      </section>

      <section>
        <label>
          Theme
          <select
            value={draft.theme}
            onChange={(e) => setDraft({ ...draft, theme: e.target.value as AppSettings['theme'] })}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={draft.autoCopyAfterGenerate}
            onChange={(e) => setDraft({ ...draft, autoCopyAfterGenerate: e.target.checked })}
          />
          Auto-copy to clipboard after generating
        </label>
      </section>

      <div className="button-row">
        <button onClick={handleSave} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? 'Saving…' : 'Save settings'}
        </button>
        {saveMutation.isSuccess && <p className="notice">Saved.</p>}
        {saveMutation.isError && (
          <p className="error">
            Failed to save: {saveMutation.error instanceof Error ? saveMutation.error.message : String(saveMutation.error)}
          </p>
        )}
      </div>
    </div>
  )
}
