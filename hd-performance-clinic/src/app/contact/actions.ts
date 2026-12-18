"use server";

import { readEnquiry, validateEnquiry, type EnquiryState } from "@/lib/enquiry";

/**
 * Receives the enquiry form.
 *
 * DEMO: the enquiry is validated but not delivered anywhere yet.
 * To go live, connect ONE of the following where marked below:
 *   - an email service (e.g. Resend, Postmark) to send it to the clinic inbox;
 *   - a form endpoint (e.g. Formspree) via fetch();
 *   - the clinic's booking system API, if one is adopted.
 */
export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(form.get("company") ?? "")) {
    return { status: "success", firstName: "there", reference: "HD-000000" };
  }

  const values = readEnquiry(form);
  const errors = validateEnquiry(values);
  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, values };
  }

  // ---- CONNECT DELIVERY HERE --------------------------------------------
  // await sendToClinic(values);
  // -----------------------------------------------------------------------

  const reference = `HD-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  return { status: "success", firstName: values.name.split(/\s+/)[0], reference };
}
