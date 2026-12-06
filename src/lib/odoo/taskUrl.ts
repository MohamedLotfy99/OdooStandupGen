/** Deep link that opens a specific task directly in Odoo's web client, works across
 * Odoo versions since it goes through the classic `/web#...` record-open redirect. */
export function buildTaskUrl(baseUrl: string, taskId: number): string {
  return `${baseUrl.replace(/\/+$/, '')}/web#id=${taskId}&model=project.task&view_type=form`
}
