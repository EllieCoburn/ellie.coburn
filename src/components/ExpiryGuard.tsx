"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const TZ = "America/Los_Angeles";

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}
const subscribe = () => () => {};

/**
 * Hides its children in the browser if the date window has passed (America/Los_Angeles),
 * so a cached page never shows an expired notice. The server render always shows them;
 * the server already decided they were current at render time.
 */
export function ExpiryGuard({
  startDate,
  endDate,
  children,
}: {
  startDate?: string;
  endDate?: string;
  children: ReactNode;
}) {
  const d = useSyncExternalStore(subscribe, today, () => null);
  const expired = d !== null && ((endDate && d > endDate) || (startDate && d < startDate));
  return expired ? null : <>{children}</>;
}
