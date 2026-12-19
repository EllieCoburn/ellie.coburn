/**
 * Inquiry schema and validation, shared by the browser (immediate feedback) and the
 * server (authoritative). Pure functions, no dependencies.
 *
 * Deliberately not collected: full home address, medical history, financial details.
 * End-of-life inquiries never ask for a diagnosis, prognosis, dates or causes of death,
 * names of children or of the person who died, or estate information.
 */

export const SERVICE_CHOICES = [
  "postpartum",
  "infancy-childhood",
  "housekeeping",
  "organization",
  "nourishment",
  "family-concierge",
  "consultation",
  "end-of-life-bereavement",
  "signature",
  "combination",
  "unsure",
] as const;
export type ServiceChoice = (typeof SERVICE_CHOICES)[number];

export const CONTACT_METHODS = ["email", "text", "phone"] as const;
export const SUPPORT_TYPES = [
  "one-time",
  "occasional",
  "weekly",
  "multiple-weekly",
  "short-term",
  "long-term",
  "prepaid",
  "project",
  "unsure",
] as const;
export const POSTPARTUM_TIMING = ["daytime", "overnight", "both", "unsure"] as const;
export const CLEAN_TYPES = ["deep", "routine", "both", "unsure"] as const;
export const RECURRENCE = ["recurring", "occasional", "unsure"] as const;

/** Consultation: the general area of inquiry. */
export const CONSULT_TOPICS = [
  "newborn",
  "sleep",
  "development",
  "parent-education",
  "placement",
  "environments",
  "transitions",
  "travel",
  "general",
] as const;
export const CONSULT_TOPIC_LABELS: Record<(typeof CONSULT_TOPICS)[number], string> = {
  newborn: "Newborn preparation",
  sleep: "Infant sleep and routines",
  development: "Early childhood development",
  "parent-education": "Parent education",
  placement: "Childcare and educational placement",
  environments: "Home and learning environments",
  transitions: "Family transitions",
  travel: "Travel preparation",
  general: "General consultation",
};
/** A preference only: which formats are offered is confirmed in conversation. */
export const CONSULT_FORMATS = ["in-home", "virtual", "no-preference"] as const;
export const CONSULT_FORMAT_LABELS: Record<(typeof CONSULT_FORMATS)[number], string> = {
  "in-home": "In your home",
  virtual: "Virtual",
  "no-preference": "No preference",
};
export const YES_NO = ["yes", "no", "unsure"] as const;
export const YES_NO_LABELS: Record<(typeof YES_NO)[number], string> = { yes: "Yes", no: "No", unsure: "Not sure yet" };

/** End-of-life and bereavement support: the type of assistance. */
export const SUPPORT_TOPICS = [
  "family",
  "household",
  "legacy",
  "children",
  "memorial",
  "post-loss",
  "belongings",
  "resources",
  "general",
] as const;
export const SUPPORT_TOPIC_LABELS: Record<(typeof SUPPORT_TOPICS)[number], string> = {
  family: "Practical family assistance",
  household: "Household support",
  legacy: "Legacy preservation",
  children: "Support for children and caregivers",
  memorial: "Memorial preparation",
  "post-loss": "Post-loss household assistance",
  belongings: "Personal belongings organization",
  resources: "Resource navigation",
  general: "General inquiry",
};

export const SUPPORT_LABELS: Record<(typeof SUPPORT_TYPES)[number], string> = {
  "one-time": "One-time visit",
  occasional: "Occasional visits",
  weekly: "Weekly visits",
  "multiple-weekly": "Multiple visits per week",
  "short-term": "Short-term arrangement",
  "long-term": "Ongoing arrangement",
  prepaid: "Prepaid arrangement (20 hours or more)",
  project: "Project-based",
  unsure: "Not sure yet",
};

export const CHOICE_LABELS: Record<ServiceChoice, string> = {
  postpartum: "Postpartum",
  "infancy-childhood": "Infancy & Childhood",
  housekeeping: "Housekeeping",
  organization: "Organization",
  nourishment: "Nourishment",
  "family-concierge": "Family Concierge",
  consultation: "Consultation",
  "end-of-life-bereavement": "End-of-Life & Bereavement Support",
  signature: "A signature arrangement",
  combination: "A combination of services",
  unsure: "Not sure yet",
};

/** Text fields and their maximum lengths. */
export const LIMITS = {
  firstName: 80,
  lastName: 80,
  email: 254,
  phone: 32,
  neighborhood: 80,
  startDate: 40,
  days: 120,
  timeOfDay: 80,
  hours: 40,
  flexibility: 200,
  // postpartum
  ppDueOrAge: 80,
  ppFrequency: 160,
  // childcare
  ccChildren: 12,
  ccAges: 160,
  ccArrangement: 300,
  // housekeeping
  hkHomeSize: 80,
  hkBedrooms: 12,
  hkBathrooms: 12,
  hkPriorities: 400,
  // organization
  orSpaces: 400,
  orGoals: 800,
  orTransition: 300,
  // nourishment
  nuHousehold: 12,
  nuMeals: 60,
  nuFrequency: 160,
  nuPreferences: 800,
  // concierge
  coType: 300,
  coProject: 1000,
  // consultation
  csDate: 80,
  csAges: 160,
  csMessage: 2000,
  // end-of-life and bereavement support
  elTiming: 120,
  elConnect: 120,
  elMessage: 2000,
  // signature
  sigPriorities: 800,
  // closing
  message: 4000,
  heardAbout: 200,
} as const;

export type TextField = keyof typeof LIMITS;

export interface InquiryInput {
  services: ServiceChoice[];
  signatureOffering?: string;
  contactMethod?: (typeof CONTACT_METHODS)[number];
  support?: (typeof SUPPORT_TYPES)[number];
  ppTiming?: (typeof POSTPARTUM_TIMING)[number];
  hkCleanType?: (typeof CLEAN_TYPES)[number];
  coRecurrence?: (typeof RECURRENCE)[number];
  csTopic?: (typeof CONSULT_TOPICS)[number];
  csFormat?: (typeof CONSULT_FORMATS)[number];
  csWritten?: (typeof YES_NO)[number];
  elTopic?: (typeof SUPPORT_TOPICS)[number];
  text: Partial<Record<TextField, string>>;
}

export type InquiryErrors = Partial<Record<string, string>>;

export interface ValidationOptions {
  /** Published service slugs and signature offering ids that may be selected. */
  allowedServices: readonly string[];
  allowedOfferings: readonly string[];
}

/** Which conditional text fields belong to which service. */
const CONDITIONAL: Record<string, TextField[]> = {
  postpartum: ["ppDueOrAge", "ppFrequency"],
  "infancy-childhood": ["ccChildren", "ccAges", "ccArrangement"],
  housekeeping: ["hkHomeSize", "hkBedrooms", "hkBathrooms", "hkPriorities"],
  organization: ["orSpaces", "orGoals", "orTransition"],
  nourishment: ["nuHousehold", "nuMeals", "nuFrequency", "nuPreferences"],
  "family-concierge": ["coType", "coProject"],
  consultation: ["csDate", "csAges", "csMessage"],
  "end-of-life-bereavement": ["elTiming", "elConnect", "elMessage"],
  signature: ["sigPriorities"],
};
const ALL_CONDITIONAL = new Set(Object.values(CONDITIONAL).flat());

const EMAIL_RE = /^[^\s@<>(),;:"[\]]+@[^\s@<>(),;:"[\]]+\.[^\s@<>(),;:"[\]]{2,}$/;
const PHONE_RE = /^[+()\-.\s\d]{7,32}$/;
const NUMBERISH_RE = /^\d{1,2}\+?$/;

function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  // Normalize whitespace and strip control characters (keep newlines and tabs).
  return value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

function oneOf<T extends readonly string[]>(list: T, value: unknown): T[number] | undefined {
  return typeof value === "string" && (list as readonly string[]).includes(value) ? (value as T[number]) : undefined;
}

/**
 * Normalize untrusted input into an InquiryInput. Unknown keys are dropped. Conditional
 * fields for services that weren't selected are dropped.
 */
export function normalizeInquiry(raw: unknown): InquiryInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const services = Array.isArray(r.services)
    ? Array.from(new Set(r.services.filter((s): s is ServiceChoice => oneOf(SERVICE_CHOICES, s) !== undefined)))
    : [];

  const activeConditional = new Set(services.flatMap((s) => CONDITIONAL[s] ?? []));
  const text: InquiryInput["text"] = {};
  for (const key of Object.keys(LIMITS) as TextField[]) {
    if (ALL_CONDITIONAL.has(key) && !activeConditional.has(key)) continue;
    const v = clean(r[key]);
    if (v) text[key] = v;
  }

  return {
    services,
    signatureOffering: services.includes("signature") ? clean(r.signatureOffering) || undefined : undefined,
    contactMethod: oneOf(CONTACT_METHODS, r.contactMethod),
    support: oneOf(SUPPORT_TYPES, r.support),
    ppTiming: services.includes("postpartum") ? oneOf(POSTPARTUM_TIMING, r.ppTiming) : undefined,
    hkCleanType: services.includes("housekeeping") ? oneOf(CLEAN_TYPES, r.hkCleanType) : undefined,
    coRecurrence: services.includes("family-concierge") ? oneOf(RECURRENCE, r.coRecurrence) : undefined,
    csTopic: services.includes("consultation") ? oneOf(CONSULT_TOPICS, r.csTopic) : undefined,
    csFormat: services.includes("consultation") ? oneOf(CONSULT_FORMATS, r.csFormat) : undefined,
    csWritten: services.includes("consultation") ? oneOf(YES_NO, r.csWritten) : undefined,
    elTopic: services.includes("end-of-life-bereavement") ? oneOf(SUPPORT_TOPICS, r.elTopic) : undefined,
    text,
  };
}

export function validateInquiry(input: InquiryInput, options: ValidationOptions): InquiryErrors {
  const errors: InquiryErrors = {};
  const t = input.text;

  if (input.services.length === 0) {
    errors.services = "Please select at least one service. If you're not sure, choose \u201cNot sure yet.\u201d";
  } else {
    const allowed = new Set<string>([...options.allowedServices, "signature", "combination", "unsure"]);
    if (input.services.some((s) => !allowed.has(s))) {
      errors.services = "One of the selected services isn't available. Please choose again.";
    }
  }

  if (!t.firstName) errors.firstName = "Please add your first name.";
  if (!t.email) errors.email = "Please add an email address so I can respond to your inquiry.";
  else if (!EMAIL_RE.test(t.email)) errors.email = "That email address doesn't look quite right. Please check it.";

  if (t.phone && !PHONE_RE.test(t.phone)) errors.phone = "Please use digits only, for example 619 555 0123.";
  if ((input.contactMethod === "text" || input.contactMethod === "phone") && !t.phone) {
    errors.phone = "Please add a phone number, or choose email as your preferred contact method.";
  }

  if (input.signatureOffering && !options.allowedOfferings.includes(input.signatureOffering)) {
    errors.signatureOffering = "Please choose one of the arrangements.";
  }

  for (const key of ["ccChildren", "hkBedrooms", "hkBathrooms", "nuHousehold"] as const) {
    const v = t[key];
    if (v && !NUMBERISH_RE.test(v)) errors[key] = "Please enter a number.";
  }

  for (const [key, max] of Object.entries(LIMITS) as [TextField, number][]) {
    const v = t[key];
    if (v && v.length > max) errors[key] = `Please keep this under ${max.toLocaleString("en-US")} characters.`;
  }

  return errors;
}

/** Stable fingerprint used to recognize duplicate submissions. */
export function inquiryFingerprint(input: InquiryInput): string {
  const basis = JSON.stringify([
    (input.text.email || "").toLowerCase(),
    [...input.services].sort(),
    input.text.message || "",
    input.text.firstName || "",
  ]);
  let h = 2166136261;
  for (let i = 0; i < basis.length; i++) {
    h ^= basis.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36) + ":" + basis.length;
}

export const MIN_FILL_MS = 2500;
export const MAX_FILL_MS = 1000 * 60 * 60 * 24;
export const HONEYPOT_FIELD = "website";
