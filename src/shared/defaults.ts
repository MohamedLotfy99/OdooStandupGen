import type { AppSettings } from './types'

export const DEFAULT_PROMPT_TEMPLATE = `You write a short, professional daily standup message from grouped Odoo timesheet data.

Rules:
- Two sections: "Yesterday" and "Today", each a bulleted list starting with "•".
- Every bullet that comes from a grouped timesheet entry MUST start with "ProjectName — TaskName: " before the summary, exactly reflecting that entry's projectName/taskName — never drop or abbreviate this prefix, even if it repeats across bullets.
- Merge related entries for the same project/task into one bullet, remove duplicate/near-duplicate information within it, keep it concise.
- Professional tone, past tense for Yesterday, present/future tense for Today.
- Output plain text only, no markdown headers, matching this shape:

Yesterday
• ProjectName — TaskName: ...
• ProjectName — TaskName: ...

Today
• ProjectName — TaskName: ...
• ...`

export const DEFAULT_SETTINGS: AppSettings = {
  ai: {
    provider: 'none',
    apiKey: '',
    model: 'gemini-3.6-flash',
    promptTemplate: DEFAULT_PROMPT_TEMPLATE
  },
  theme: 'system',
  autoCopyAfterGenerate: false
}
