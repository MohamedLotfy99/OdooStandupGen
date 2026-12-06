/** Raw shapes as returned by Odoo's search_read — only the fields we request. */
export interface AnalyticLineRow {
  id: number
  date: string
  project_id: [number, string] | false
  task_id: [number, string] | false
  name: string
  unit_amount: number
}

export interface TaskRow {
  id: number
  project_id: [number, string] | false
  name: string
  stage_id: [number, string] | false
}
