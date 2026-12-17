import { forms, type FormKey } from "@/content/site";
import { allQuestions, isVisible, validate } from "@/content/application-form";

/**
 * Receives an application from the site's own form and submits it to the
 * matching Google Form, so responses land in Dylan's Google account exactly
 * as if the visitor had filled in the Google Form directly.
 *
 * Nothing is stored or logged here: the answers are passed straight on.
 */

// Only used to point local tests at a stand-in server; never set in production.
const GOOGLE_ORIGIN = process.env.GOOGLE_FORMS_ORIGIN ?? "https://docs.google.com";

type Body = { form?: string; answers?: Record<string, unknown>; company?: string };

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }

  const formKey = body.form as FormKey;
  if (!formKey || !(formKey in forms)) {
    return Response.json({ ok: false, error: "unknown_form" }, { status: 400 });
  }

  // Spam trap: a hidden field people never see. Pretend it worked.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return Response.json({ ok: true });
  }

  const answers: Record<string, string> = {};
  for (const [k, v] of Object.entries(body.answers ?? {})) {
    if (typeof v === "string") answers[k] = v;
  }

  const fields: Record<string, string> = {};
  for (const q of allQuestions(formKey)) {
    if (!isVisible(q, answers)) continue;
    const error = validate(q, answers[q.name]);
    if (error) {
      return Response.json({ ok: false, error: "invalid_answer", field: q.name, message: error }, { status: 422 });
    }
    const value = (answers[q.name] ?? "").trim();
    if (value) fields[q.name] = value;
  }

  const params = new URLSearchParams({ fvv: "1", pageHistory: "0" });
  for (const q of allQuestions(formKey)) {
    if (fields[q.name]) params.set(`entry.${q.entry}`, fields[q.name]!);
  }

  const action = forms[formKey].url.replace("https://docs.google.com", GOOGLE_ORIGIN).replace(/\/viewform$/, "/formResponse");

  try {
    const res = await fetch(action, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const html = await res.text();
    // Google answers 200 with a confirmation page on success, and 400 with
    // "This is a required question" when it rejects the response.
    if (res.ok && !html.includes("This is a required question")) {
      return Response.json({ ok: true });
    }
    return Response.json({ ok: false, error: "rejected" }, { status: 502 });
  } catch {
    return Response.json({ ok: false, error: "unreachable" }, { status: 502 });
  }
}
