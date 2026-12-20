import { AppShell } from "./AppShell";

/** Sign-in and invitation pages: the frame without section links. */
export function AuthFrame({ area, home, children }: { area: string; home: string; children: React.ReactNode }) {
  return (
    <AppShell area={area} home={home}>
      <div className="app-narrow auth">{children}</div>
    </AppShell>
  );
}
