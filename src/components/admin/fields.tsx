import type { ReactNode } from "react";

/**
 * Small form building blocks in the site's field style (labels above, hints below).
 * `id` defaults to `name`; pass one when the same field name repeats on a page.
 */
export function Field({ label, htmlFor, hint, className, children }: { label: string; htmlFor: string; hint?: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`field${className ? ` ${className}` : ""}`}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {hint ? (
        <p className="hint" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      ) : null}
      {children}
    </div>
  );
}

type Base = { label: string; name: string; hint?: string; className?: string; id?: string };

export function Text({ label, name, hint, className, id, ...rest }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  const key = id ?? name;
  return (
    <Field label={label} htmlFor={key} hint={hint} className={className}>
      <input id={key} name={name} className="field__input" aria-describedby={hint ? `${key}-hint` : undefined} {...rest} />
    </Field>
  );
}

export function Area({ label, name, hint, className, id, ...rest }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const key = id ?? name;
  return (
    <Field label={label} htmlFor={key} hint={hint} className={className}>
      <textarea id={key} name={name} className="field__input" rows={3} aria-describedby={hint ? `${key}-hint` : undefined} {...rest} />
    </Field>
  );
}

export function Select({ label, name, hint, options, className, id, ...rest }: Base & { options: { value: string; label: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const key = id ?? name;
  return (
    <Field label={label} htmlFor={key} hint={hint} className={className}>
      <select id={key} name={name} className="field__input" aria-describedby={hint ? `${key}-hint` : undefined} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Check({ label, name, hint, id, ...rest }: { label: string; name: string; hint?: string; id?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const key = id ?? name;
  return (
    <label className="check" htmlFor={key}>
      <input type="checkbox" id={key} name={name} {...rest} />
      <span>
        {label}
        {hint ? <span className="hint" style={{ display: "block" }}>{hint}</span> : null}
      </span>
    </label>
  );
}

export const dollars = (cents: number | null | undefined) => (cents == null ? "" : (cents / 100).toFixed(2));
