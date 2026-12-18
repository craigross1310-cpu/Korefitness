import { enquiryOptions } from "@/content/services";

export type EnquiryField = "name" | "email" | "phone" | "service" | "contactMethod" | "message" | "consent";
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;
export type EnquiryValues = Record<EnquiryField, string>;

export type EnquiryState =
  | { status: "idle" }
  | { status: "error"; errors: EnquiryErrors; values: EnquiryValues }
  | { status: "success"; firstName: string; reference: string };

export const contactMethods = [
  { value: "phone", label: "Phone call" },
  { value: "email", label: "Email" },
  { value: "instagram", label: "Instagram DM" },
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UK_PHONE = /^(?:\+44\s?|0)(?:\d\s?){9,10}$/;

export function readEnquiry(form: FormData): EnquiryValues {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  return {
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    service: get("service"),
    contactMethod: get("contactMethod"),
    message: get("message"),
    consent: form.get("consent") ? "yes" : "",
  };
}

/** Shared by the browser (instant feedback) and the server (source of truth). */
export function validateEnquiry(v: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (v.name.length < 2) errors.name = "Please enter your full name.";
  else if (v.name.length > 100) errors.name = "Please keep your name under 100 characters.";

  if (!v.email) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(v.email)) errors.email = "Please enter a valid email address, e.g. name@example.com.";

  if (!v.phone) errors.phone = "Please enter a telephone number.";
  else if (!UK_PHONE.test(v.phone.replace(/[()-]/g, ""))) errors.phone = "Please enter a valid UK number, e.g. 07123 456789.";

  if (!enquiryOptions.some((o) => o.value === v.service)) errors.service = "Please choose what you're interested in.";
  if (!contactMethods.some((m) => m.value === v.contactMethod)) errors.contactMethod = "Please choose how you'd like to be contacted.";

  if (v.message.length > 2000) errors.message = "Please keep your message under 2,000 characters.";
  if (!v.consent) errors.consent = "Please confirm you're happy for us to use your details to reply.";
  return errors;
}
