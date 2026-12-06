import type { OdooSession, OpenTask } from '@shared/types'
import type { OdooClient } from './client'
import type { TaskRow } from './types'

const OPEN_TASK_FIELDS = ['id', 'project_id', 'name', 'stage_id']

/**
 * Odoo's project.task `state` selection uses a "1_" prefix for closed/cancelled states
 * (e.g. "1_done", "1_cancelled") across current Odoo Online versions. Filtering on that
 * prefix is more version-stable than relying on a specific stage_id/kanban_state setup,
 * which varies per project's configured stages.
 */
export async function fetchOpenTasks(client: OdooClient, session: OdooSession): Promise<OpenTask[]> {
  const rows = await client.searchRead<TaskRow & { state: string }>(
    'project.task',
    [
      ['user_ids', 'in', [session.uid]],
      ['state', 'not like', '1\\_%']
    ],
    [...OPEN_TASK_FIELDS, 'state'],
    { order: 'write_date desc', limit: 20 }
  )

  return rows.map((row) => ({
    id: row.id,
    projectName: row.project_id ? row.project_id[1] : '(no project)',
    taskName: row.name,
    stageName: row.stage_id ? row.stage_id[1] : ''
  }))
}
