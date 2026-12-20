import { AdminHead } from "@/components/portal/AdminHead";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/next";
import { recoveryCodesRemaining, replaceRecoveryCodes } from "@/lib/auth/service";
import { replaceRecoveryCodesAction } from "../actions";

/**
 * Recovery codes are shown once, when created. They're generated here only when none
 * exist (after enrollment, or after "Replace Recovery Codes" removed the old ones).
 */
export default async function RecoveryCodes() {
  const admin = await requireAdmin();
  const db = await getDb();
  const remaining = await recoveryCodesRemaining(db, admin.adminId);
  const [{ n: total }] = await db.query<{ n: number }>("SELECT count(*)::int AS n FROM admin_recovery_codes WHERE admin_id = $1", [admin.adminId]);
  const codes = total === 0 ? await db.tx((q) => replaceRecoveryCodes(q, admin.adminId)) : null;

  return (
    <section className="wrap portal">
      <AdminHead title="Recovery Codes" current="/admin/recovery-codes" />
      {codes ? (
        <div className="portal-section">
          <h2>Save These Codes Now</h2>
          <p>
            Each code signs you in once if you lose your authenticator app. Keep them somewhere safe, such as a password manager. They won&rsquo;t be shown again.
          </p>
          <ul className="code-list">
            {codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="portal-section">
          <p>You have {remaining} unused recovery {remaining === 1 ? "code" : "codes"}. Replacing them makes the old ones stop working.</p>
          <form action={replaceRecoveryCodesAction} style={{ marginTop: "var(--s-5)" }}>
            <button type="submit" className="btn btn--secondary">Replace Recovery Codes</button>
          </form>
        </div>
      )}
    </section>
  );
}
