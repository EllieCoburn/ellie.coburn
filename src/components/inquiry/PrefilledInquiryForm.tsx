"use client";

import { useSearchParams } from "next/navigation";
import { InquiryForm, type InquiryFormProps } from "./InquiryForm";

/** Reads ?service= and ?offering= so service and offering links preselect the form. */
export function PrefilledInquiryForm(props: Omit<InquiryFormProps, "initialService" | "initialOffering">) {
  const params = useSearchParams();
  const service = params.get("service") ?? undefined;
  const offering = params.get("offering") ?? undefined;
  return <InquiryForm key={`${service}|${offering}`} {...props} initialService={service} initialOffering={offering} />;
}
