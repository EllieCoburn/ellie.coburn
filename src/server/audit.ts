import "server-only";
import type { DbOrTx } from "./db";
import { auditLogs } from "./db/schema";

/** Records a significant action. Details hold identifiers and amounts only, never family details or notes. */
export async function audit(
  db: DbOrTx,
  e: { actor?: string | null; action: string; entity: string; entityId?: string | null; familyId?: string | null; details?: Record<string, unknown> },
) {
  await db.insert(auditLogs).values({
    actorUserId: e.actor ?? null,
    action: e.action,
    entity: e.entity,
    entityId: e.entityId ?? null,
    familyId: e.familyId ?? null,
    details: e.details ?? {},
  });
}
