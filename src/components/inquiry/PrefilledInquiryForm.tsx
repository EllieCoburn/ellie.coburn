"use client";

import { useSearchParams } from "next/navigation";
import { InquiryForm, type InquiryFormProps } from "./InquiryForm";

/** Reads ?service= so service links preselect the form. */
export function PrefilledInquiryForm(props: Omit<InquiryFormProps, "initialService">) {
  const params = useSearchParams();
  const service = params.get("service") ?? undefined;
  return <InquiryForm key={service} {...props} initialService={service} />;
}
