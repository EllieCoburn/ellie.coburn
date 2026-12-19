/**
 * Kind Words. Only approved, genuine testimonials with the family's written
 * permission. When none are approved, the section and its navigation link disappear.
 * See CONTENT_GUIDE.md §8.
 *
 * Example (do not uncomment fabricated content):
 * {
 *   quote: "Their exact words, unedited except for length.",
 *   attribution: "First name or initials",
 *   service: "postpartum",
 *   neighborhood: "North Park",
 *   approved: true,
 * },
 */
import type { Testimonial } from "./types";

export const kindWordsIntro = {
  label: "Kind Words",
  heading: "From the families I've *cared for*.",
};

export const testimonials: Testimonial[] = [];

export const approvedTestimonials = testimonials.filter(
  (t) => t.approved && t.quote.trim().length > 0,
);

export const hasKindWords = approvedTestimonials.length > 0;
