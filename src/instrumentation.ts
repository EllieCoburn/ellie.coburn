export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { ensureSchema } = await import("./server/db/ensure-schema");
  try {
    await ensureSchema();
  } catch (e) {
    // The error's code only: never connection strings or data.
    console.error("[db] Automatic migration failed:", (e as { code?: string }).code ?? (e as Error).name);
  }
}
