import type { StandupPromptInput } from './types'

export function buildPrompt(input: StandupPromptInput): string {
  const todaySection = input.todayManualText.trim()
    ? `The user manually wrote their plan for today:\n${input.todayManualText.trim()}`
    : `Today's timesheet entries so far (grouped), summarize these into the Today bullets:\n${JSON.stringify(input.todayGrouped, null, 2)}`

  return `${input.promptTemplate}

Each item below is one grouped entry with projectName, taskName, descriptions, hours, and taskUrl.
Each bullet you write must correspond to exactly one entry and start with "projectName — taskName: "
(use the literal values from that entry), e.g. "• Employee Transfer — Salary handling: Fixed the computation".
If that entry's taskUrl is not null, append it in parentheses right after the bullet text, e.g.
"• Employee Transfer — Salary handling: Fixed the computation (https://.../web#id=42&model=project.task&view_type=form)".
Copy the URL exactly as given, never invent or modify one. Omit the parentheses entirely if taskUrl is null.

Yesterday's grouped timesheet entries (JSON — projectName, taskName, descriptions, hours, taskUrl):
${JSON.stringify(input.yesterday, null, 2)}

${todaySection}
`
}
