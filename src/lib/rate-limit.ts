import "server-only";

/**
 * Small in-memory sliding-window limiter and duplicate guard.
 *
 * Note: on serverless hosting each instance keeps its own memory, so limits are
 * per-instance and reset on cold starts. That's adequate protection for a personal
 * inquiry form; swap in a shared store (e.g. Vercel KV / Upstash) if abuse appears.
 */
const hits = new Map<string, number[]>();
const recent = new Map<string, number>();

export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000, now = Date.now()) {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    const retryAfter = Math.ceil((windowMs - (now - list[0])) / 1000);
    return { ok: false as const, retryAfter };
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return { ok: true as const };
}

/** Returns true if this fingerprint was accepted within the window. */
export function seenRecently(fingerprint: string, windowMs = 15 * 60 * 1000, now = Date.now()) {
  const at = recent.get(fingerprint);
  return at !== undefined && now - at < windowMs;
}

export function remember(fingerprint: string, now = Date.now()) {
  recent.set(fingerprint, now);
  if (recent.size > 5000) recent.clear();
}

const inFlight = new Set<string>();

/** Marks a submission as being sent. False if the same one is already in flight. */
export function claim(fingerprint: string) {
  if (inFlight.has(fingerprint)) return false;
  inFlight.add(fingerprint);
  return true;
}

export function release(fingerprint: string) {
  inFlight.delete(fingerprint);
}

export function resetLimits() {
  hits.clear();
  recent.clear();
  inFlight.clear();
}
