import type { Metadata } from "next";
import { confirmAdminSignIn } from "../../actions";

export const metadata: Metadata = { referrer: "no-referrer" };

export default async function AdminConfirm({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <section className="wrap portal">
      <div className="portal__head">
        <h1 className="t-page">Portal Administration</h1>
      </div>
      <form action={confirmAdminSignIn} className="stack-form">
        <input type="hidden" name="token" value={token ?? ""} />
        <div>
          <button type="submit" className="btn btn--primary">Continue</button>
        </div>
      </form>
    </section>
  );
}
