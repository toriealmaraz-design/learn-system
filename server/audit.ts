import type { Sql } from './db'

export async function audit(sql: Sql, parentId: string | null, action: string, detail: Record<string, unknown> = {}): Promise<void> {
  try {
    await sql`insert into audit_log (parent_id, action, detail) values (${parentId}, ${action}, ${JSON.stringify(detail)}::jsonb)`
  } catch {
    // Auditing must never break an account operation.
  }
}
