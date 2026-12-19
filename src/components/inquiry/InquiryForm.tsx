"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  CHOICE_LABELS,
  CLEAN_TYPES,
  CONSULT_FORMATS,
  CONSULT_FORMAT_LABELS,
  CONSULT_TOPICS,
  CONSULT_TOPIC_LABELS,
  HONEYPOT_FIELD,
  LIMITS,
  POSTPARTUM_TIMING,
  RECURRENCE,
  SERVICE_CHOICES,
  SUPPORT_LABELS,
  SUPPORT_TOPICS,
  SUPPORT_TOPIC_LABELS,
  SUPPORT_TYPES,
  YES_NO,
  YES_NO_LABELS,
  normalizeInquiry,
  validateInquiry,
  type InquiryErrors,
  type ServiceChoice,
  type TextField,
} from "@/lib/inquiry";
import type { PublicContact } from "@/content/contact";

type Status = "idle" | "sending" | "unconfigured" | "failed" | "rate_limited" | "too_fast" | "offline";

export interface InquiryFormProps {
  services: { slug: string; name: string }[];
  offerings: { id: string; name: string }[];
  contact: PublicContact;
  submitLabel: string;
  reservationNote: string;
  /** Asks families not to include sensitive details in a first inquiry. */
  privacyNote: string;
  /** Says the form isn't watched for urgent needs. */
  urgentNote: string;
  initialService?: string;
  initialOffering?: string;
}

const TIMING_LABELS: Record<(typeof POSTPARTUM_TIMING)[number], string> = {
  daytime: "Daytime",
  overnight: "Overnight",
  both: "Both",
  unsure: "Not sure yet",
};
const CLEAN_LABELS: Record<(typeof CLEAN_TYPES)[number], string> = {
  deep: "Deep cleaning",
  routine: "Routine housekeeping",
  both: "Both",
  unsure: "Not sure yet",
};
const RECURRENCE_LABELS: Record<(typeof RECURRENCE)[number], string> = {
  recurring: "Recurring",
  occasional: "Occasional",
  unsure: "Not sure yet",
};

/** Plain-language field labels, used in the error summary. */
const FIELD_LABELS: Record<string, string> = {
  services: "Services of interest",
  firstName: "First name",
  email: "Email address",
  phone: "Phone number",
  signatureOffering: "Arrangement",
  ccChildren: "Number of children",
  hkBedrooms: "Bedrooms",
  hkBathrooms: "Bathrooms",
  nuHousehold: "Household size",
};

/**
 * The inquiry form (DESIGN.md §9.3, EDITORIAL.md §7). Three short steps on one page,
 * with optional follow-up questions for the services chosen. Success is shown only
 * after the server confirms delivery; otherwise the family's answers stay in place.
 */
export function InquiryForm(props: InquiryFormProps) {
  const { services, offerings, contact } = props;
  const router = useRouter();
  const allowedServices = services.map((s) => s.slug);
  const choices = SERVICE_CHOICES.filter(
    (c) => allowedServices.includes(c) || ["signature", "combination", "unsure"].includes(c),
  ).filter((c) => c !== "signature" || offerings.length > 0);

  const initialServices: ServiceChoice[] = [];
  if (props.initialService && allowedServices.includes(props.initialService)) {
    initialServices.push(props.initialService as ServiceChoice);
  }
  const offeringOk = props.initialOffering && offerings.some((o) => o.id === props.initialOffering);
  if (offeringOk) initialServices.push("signature");

  const [selected, setSelected] = useState<ServiceChoice[]>(initialServices);
  const [values, setValues] = useState<Record<string, string>>(
    offeringOk ? { signatureOffering: props.initialOffering! } : {},
  );
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const startedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const has = (s: ServiceChoice) => selected.includes(s);
  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));
  const toggle = (s: ServiceChoice) =>
    setSelected((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  function payload() {
    return { ...values, services: selected, startedAt: startedAt.current, [HONEYPOT_FIELD]: values[HONEYPOT_FIELD] ?? "" };
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;

    const body = payload();
    const clientErrors = validateInquiry(normalizeInquiry(body), {
      allowedServices,
      allowedOfferings: offerings.map((o) => o.id),
    });
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setShowSummary(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setErrors({});
    setShowSummary(false);
    setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; errors?: InquiryErrors };
      if (res.ok && data.ok) {
        router.push("/thank-you");
        return;
      }
      if (data.code === "invalid" && data.errors) {
        setErrors(data.errors);
        setShowSummary(true);
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      const next: Status =
        data.code === "unconfigured"
          ? "unconfigured"
          : data.code === "rate_limited"
            ? "rate_limited"
            : data.code === "too_fast"
              ? "too_fast"
              : "failed";
      setStatus(next);
    } catch {
      setStatus("offline");
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const errorEntries = Object.entries(errors).filter(([, v]) => v);
  const directContact = contact.emailHref || contact.smsHref || contact.telHref;

  const text = (name: TextField, label: string, opts: { hint?: string; type?: string; autoComplete?: string; inputMode?: "numeric" | "tel" | "email"; required?: boolean; long?: boolean; width?: "short" } = {}) => (
    <Field
      key={name}
      name={name}
      label={label}
      value={values[name] ?? ""}
      onChange={(v) => set(name, v)}
      error={errors[name]}
      max={LIMITS[name]}
      {...opts}
    />
  );

  return (
    <form className="inquiry" noValidate onSubmit={onSubmit} aria-describedby="inquiry-note">
      {showSummary && errorEntries.length > 0 && (
        <div ref={summaryRef} className="form-summary" role="alert" tabIndex={-1} aria-labelledby="summary-title">
          <h2 id="summary-title" className="form-summary__title">
            A few details need another look.
          </h2>
          <ul>
            {errorEntries.map(([field, message]) => (
              <li key={field}>
                <a href={`#f-${field}`} className="link">
                  {FIELD_LABELS[field] ? `${FIELD_LABELS[field]}: ` : ""}
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Step one */}
      <fieldset
        className="step"
        id="f-services"
        aria-describedby={errors.services ? "e-services" : undefined}
        aria-invalid={errors.services ? true : undefined}
      >
        <legend className="step__legend">
          <span className="num">Step 1 of 3</span>
          <span className="step__title">Services of interest</span>
        </legend>
        <p className="hint">Select all that apply.</p>
        {errors.services && <ErrorText id="e-services">{errors.services}</ErrorText>}
        <div className="choices">
          {choices.map((c) => (
            <label key={c} className="choice">
              <input type="checkbox" name="services" value={c} checked={has(c)} onChange={() => toggle(c)} />
              <span className="choice__label">{services.find((s) => s.slug === c)?.name ?? CHOICE_LABELS[c]}</span>
            </label>
          ))}
        </div>

        {has("signature") && (
          <Conditional title="Arrangement">
            <div className="field" id="f-signatureOffering">
              <label htmlFor="i-signatureOffering" className="field__label">
                Which arrangement?
              </label>
              <select
                id="i-signatureOffering"
                className="field__input"
                value={values.signatureOffering ?? ""}
                onChange={(e) => set("signatureOffering", e.target.value)}
                aria-invalid={errors.signatureOffering ? true : undefined}
                aria-describedby={errors.signatureOffering ? "e-signatureOffering" : undefined}
              >
                <option value="">I&rsquo;m not sure yet</option>
                {offerings.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              {errors.signatureOffering && <ErrorText id="e-signatureOffering">{errors.signatureOffering}</ErrorText>}
            </div>
            {text("sigPriorities", "Priorities", { long: true, hint: "The parts of the arrangement you\u2019d like to focus on." })}
          </Conditional>
        )}
      </fieldset>

      {/* Step two */}
      <fieldset className="step">
        <legend className="step__legend">
          <span className="num">Step 2 of 3</span>
          <span className="step__title">Contact information</span>
        </legend>
        <div className="fields fields--pair">
          {text("firstName", "First name", { required: true, autoComplete: "given-name" })}
          {text("lastName", "Last name", { autoComplete: "family-name", hint: "Optional" })}
        </div>
        <div className="fields fields--pair">
          {text("email", "Email address", { required: true, type: "email", autoComplete: "email", inputMode: "email" })}
          {text("phone", "Phone number", { type: "tel", autoComplete: "tel", inputMode: "tel", hint: "Optional" })}
        </div>
        <Radios
          name="contactMethod"
          legend="Preferred contact method"
          options={[
            ["email", "Email"],
            ["text", "Text message"],
            ["phone", "Phone call"],
          ]}
          value={values.contactMethod}
          onChange={(v) => set("contactMethod", v)}
        />
        {text("neighborhood", "Neighborhood or ZIP code", {
          hint: "Optional. Please don't include your street address.",
          autoComplete: "off",
          width: "short",
        })}
      </fieldset>

      {/* Step three */}
      <fieldset className="step">
        <legend className="step__legend">
          <span className="num">Step 3 of 3</span>
          <span className="step__title">Schedule and details</span>
        </legend>
        <Radios
          name="support"
          legend="Anticipated frequency"
          options={SUPPORT_TYPES.map((s) => [s, SUPPORT_LABELS[s]] as [string, string])}
          value={values.support}
          onChange={(v) => set("support", v)}
          large
        />
        <div className="fields fields--pair">
          {text("startDate", "Preferred start date", { hint: "A date, a month, or \u201cas soon as possible\u201d" })}
          {text("days", "Preferred schedule", { hint: "Days of the week, or a general pattern" })}
        </div>
        <div className="fields fields--pair">
          {text("timeOfDay", "Preferred time of day")}
          {text("hours", "Estimated hours per visit")}
        </div>
        {text("flexibility", "Schedule flexibility", { hint: "Optional" })}

        {has("postpartum") && (
          <Conditional title="Postpartum">
            {text("ppDueOrAge", "Due date or your baby's age")}
            <Radios
              name="ppTiming"
              legend="Daytime or overnight?"
              options={POSTPARTUM_TIMING.map((t) => [t, TIMING_LABELS[t]] as [string, string])}
              value={values.ppTiming}
              onChange={(v) => set("ppTiming", v)}
            />
            {text("ppFrequency", "Anticipated frequency")}
          </Conditional>
        )}
        {has("infancy-childhood") && (
          <Conditional title="Infancy & Childhood">
            <div className="fields fields--pair">
              {text("ccChildren", "Number of children", { inputMode: "numeric", width: "short" })}
              {text("ccAges", "Children\u2019s ages")}
            </div>
            {text("ccArrangement", "Childcare schedule and responsibilities", { long: true })}
          </Conditional>
        )}
        {has("housekeeping") && (
          <Conditional title="Housekeeping">
            {text("hkHomeSize", "Approximate size of your home", { hint: "Square feet, or a description" })}
            <div className="fields fields--pair">
              {text("hkBedrooms", "Bedrooms", { inputMode: "numeric", width: "short" })}
              {text("hkBathrooms", "Bathrooms", { inputMode: "numeric", width: "short" })}
            </div>
            <Radios
              name="hkCleanType"
              legend="Routine housekeeping or a deep clean?"
              options={CLEAN_TYPES.map((t) => [t, CLEAN_LABELS[t]] as [string, string])}
              value={values.hkCleanType}
              onChange={(v) => set("hkCleanType", v)}
            />
            {text("hkPriorities", "Rooms or spaces to prioritize", { long: true })}
          </Conditional>
        )}
        {has("organization") && (
          <Conditional title="Organization">
            {text("orSpaces", "Spaces to organize", { long: true })}
            {text("orGoals", "What you would like to accomplish", { long: true })}
            {text("orTransition", "Upcoming move or household transition", { hint: "Optional" })}
          </Conditional>
        )}
        {has("nourishment") && (
          <Conditional title="Nourishment">
            <div className="fields fields--pair">
              {text("nuHousehold", "Household size", { inputMode: "numeric", width: "short" })}
              {text("nuMeals", "Number of meals")}
            </div>
            {text("nuFrequency", "Anticipated frequency")}
            {text("nuPreferences", "Dietary preferences", {
              long: true,
              hint: "Optional. Favorite meals, foods to avoid, and how your household prefers to eat.",
            })}
          </Conditional>
        )}
        {has("family-concierge") && (
          <Conditional title="Family Concierge">
            {text("coType", "Services needed")}
            {text("coProject", "Project details", { long: true })}
            <Radios
              name="coRecurrence"
              legend="Recurring or occasional?"
              options={RECURRENCE.map((t) => [t, RECURRENCE_LABELS[t]] as [string, string])}
              value={values.coRecurrence}
              onChange={(v) => set("coRecurrence", v)}
            />
          </Conditional>
        )}
        {has("consultation") && (
          <Conditional title="Consultation">
            <Radios
              name="csTopic"
              legend="General area of inquiry"
              options={CONSULT_TOPICS.map((t) => [t, CONSULT_TOPIC_LABELS[t]] as [string, string])}
              value={values.csTopic}
              onChange={(v) => set("csTopic", v)}
            />
            <Radios
              name="csFormat"
              legend="Preferred format"
              hint="I’ll confirm which formats are available when we speak."
              options={CONSULT_FORMATS.map((t) => [t, CONSULT_FORMAT_LABELS[t]] as [string, string])}
              value={values.csFormat}
              onChange={(v) => set("csFormat", v)}
            />
            <div className="fields fields--pair">
              {text("csDate", "Preferred appointment date", { hint: "Optional" })}
              {text("csAges", "Child’s age or age range", { hint: "Optional" })}
            </div>
            <Radios
              name="csWritten"
              legend="Interested in written recommendations?"
              options={YES_NO.map((t) => [t, YES_NO_LABELS[t]] as [string, string])}
              value={values.csWritten}
              onChange={(v) => set("csWritten", v)}
            />
            {text("csMessage", "What would you like to discuss during your consultation?", { long: true, hint: "Optional" })}
          </Conditional>
        )}
        {has("end-of-life-bereavement") && (
          <Conditional title="End-of-Life & Bereavement Support">
            <Radios
              name="elTopic"
              legend="Type of assistance"
              options={SUPPORT_TOPICS.map((t) => [t, SUPPORT_TOPIC_LABELS[t]] as [string, string])}
              value={values.elTopic}
              onChange={(v) => set("elTopic", v)}
            />
            <div className="fields fields--pair">
              {text("elTiming", "Approximate timing", { hint: "Optional. For example, “the next few weeks” or “as soon as possible.”" })}
              {text("elConnect", "Preferred time to connect", { hint: "Optional. For example, “weekday mornings.”" })}
            </div>
            {text("elMessage", "Is there anything you would like me to know before I contact you?", {
              long: true,
              hint: `Optional. ${props.privacyNote}`,
            })}
          </Conditional>
        )}
      </fieldset>

      {/* Closing */}
      <div className="step step--closing">
        {text("message", "Additional information", {
          long: true,
          hint: `Please share any additional details about the services you\u2019re seeking. ${props.privacyNote}`,
        })}
        {text("heardAbout", "How did you hear about me?", { hint: "Optional" })}
      </div>

      {/* Hidden from people; bots tend to fill it in. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="i-website">Leave this empty</label>
        <input
          id="i-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values[HONEYPOT_FIELD] ?? ""}
          onChange={(e) => set(HONEYPOT_FIELD, e.target.value)}
        />
      </div>

      <div className="submit">
        <button type="submit" className="btn btn--primary" disabled={status === "sending"} aria-disabled={status === "sending"}>
          {status === "sending" ? "Sending\u2026" : props.submitLabel}
        </button>
        <p id="inquiry-note" className="small muted">
          {props.reservationNote} {props.urgentNote}
        </p>
      </div>

      <div ref={statusRef} tabIndex={-1} className="form-status" role="status" aria-live="polite">
        {status === "sending" && <p className="sr-only">Sending your inquiry.</p>}
        {status !== "idle" && status !== "sending" && (
          <div className="form-status__box">
            <p className="form-status__title">{STATUS_TITLES[status]}</p>
            <p>{STATUS_BODY[status]}</p>
            {(status === "unconfigured" || status === "failed" || status === "offline") &&
              (directContact ? (
                <ul className="form-status__contact">
                  {contact.emailHref && (
                    <li>
                      <a className="link" href={contact.emailHref}>
                        Email {contact.email}
                      </a>
                    </li>
                  )}
                  {contact.smsHref && (
                    <li>
                      <a className="link" href={contact.smsHref}>
                        Text {contact.phoneDisplay}
                      </a>
                    </li>
                  )}
                  {contact.telHref && (
                    <li>
                      <a className="link" href={contact.telHref}>
                        Call {contact.phoneDisplay}
                      </a>
                    </li>
                  )}
                </ul>
              ) : (
                <p className="muted">Your answers have been kept. Please try again shortly.</p>
              ))}
          </div>
        )}
      </div>
    </form>
  );
}

const STATUS_TITLES: Record<Exclude<Status, "idle" | "sending">, string> = {
  unconfigured: "Online inquiries aren\u2019t connected yet.",
  failed: "Your inquiry didn\u2019t send.",
  offline: "Your inquiry didn\u2019t send.",
  rate_limited: "Too many inquiries in a short time.",
  too_fast: "Your inquiry wasn\u2019t sent.",
};
const STATUS_BODY: Record<Exclude<Status, "idle" | "sending">, string> = {
  unconfigured: "Your inquiry wasn\u2019t sent, and your answers have been kept.",
  failed: "A problem on my end prevented your inquiry from being delivered.",
  offline: "It looks like the connection dropped before your inquiry reached me.",
  rate_limited: "Please wait a few minutes before sending again. Your answers are still here.",
  too_fast: "Please review your answers, then send the form again.",
};

function ErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="field__error">
      <span className="sr-only">Error: </span>
      {children}
    </p>
  );
}

function Field({
  name,
  label,
  value,
  onChange,
  error,
  max,
  hint,
  type = "text",
  autoComplete,
  inputMode,
  required,
  long,
  width,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  max: number;
  hint?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "numeric" | "tel" | "email";
  required?: boolean;
  long?: boolean;
  width?: "short";
}) {
  const id = `i-${name}`;
  // A bare "Optional" sits in the label so paired fields stay aligned.
  const optional = hint === "Optional";
  if (optional) hint = undefined;
  const describedBy = [hint ? `h-${name}` : "", error ? `e-${name}` : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name,
    value,
    maxLength: max,
    required,
    "aria-required": required || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    autoComplete,
    className: `field__input${long ? " field__input--long" : ""}${width ? " field__input--short" : ""}`,
  } as const;
  return (
    <div className="field" id={`f-${name}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span className="field__req"> (required)</span>}
        {optional && <span className="field__req"> (optional)</span>}
      </label>
      {hint && (
        <p id={`h-${name}`} className="hint">
          {hint}
        </p>
      )}
      {long ? (
        <textarea {...common} rows={5} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...common} type={type} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && <ErrorText id={`e-${name}`}>{error}</ErrorText>}
    </div>
  );
}

function Radios({
  name,
  legend,
  hint,
  options,
  value,
  onChange,
  large,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: [string, string][];
  value?: string;
  onChange: (v: string) => void;
  large?: boolean;
}) {
  return (
    <fieldset className="radios" aria-describedby={hint ? `h-${name}` : undefined}>
      <legend className="field__label">{legend}</legend>
      {hint && (
        <p id={`h-${name}`} className="hint">
          {hint}
        </p>
      )}
      <div className={large ? "choices" : "choices choices--compact"}>
        {options.map(([v, label]) => (
          <label key={v} className={large ? "choice" : "choice choice--compact"}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span className="choice__label">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Conditional({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="conditional">
      <p className="t-label conditional__title">{title}</p>
      <div className="conditional__fields">{children}</div>
    </div>
  );
}
