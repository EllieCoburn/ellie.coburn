/** Confirmation and error messages carried back from a form action. */
export function Notices({ q }: { q: { notice?: string; error?: string } }) {
  return (
    <>
      {q.notice ? (
        <div className="notice" role="status">
          <p style={{ margin: 0 }}>{q.notice}</p>
        </div>
      ) : null}
      {q.error ? (
        <div className="notice notice--error" role="alert">
          <p style={{ margin: 0 }}>
            <strong>Error: </strong>
            {q.error}
          </p>
        </div>
      ) : null}
    </>
  );
}

export type SP = Promise<Record<string, string | undefined>>;
