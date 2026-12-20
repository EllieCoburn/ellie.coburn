/** A status message after an action (DESIGN.md §17). Announced to screen readers. */
export function Notice({ tone = "info", title, children }: { tone?: "info" | "error"; title: string; children?: React.ReactNode }) {
  return (
    <div className={`notice${tone === "error" ? " notice--error" : ""}`} role={tone === "error" ? "alert" : "status"}>
      <p className="notice__title">
        {tone === "error" && <span className="sr-only">Error: </span>}
        {title}
      </p>
      {children && <div>{children}</div>}
    </div>
  );
}
