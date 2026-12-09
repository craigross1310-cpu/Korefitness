import "server-only";
import { serverEnv } from "@/lib/env";

export type DeliveryResult = { status: "sent" | "skipped"; detail?: string };

export interface EmailMessage { to: string; subject: string; html: string; text: string }
export interface SmsMessage { to: string; body: string }

/** Email via Resend's HTTP API. Without an API key, messages are logged and skipped. */
export async function sendEmail(msg: EmailMessage): Promise<DeliveryResult> {
  const { resendApiKey, emailFrom, emailReplyTo } = serverEnv();
  if (!resendApiKey) {
    console.info(`[email:dev] to=${msg.to} subject="${msg.subject}"`);
    return { status: "skipped", detail: "RESEND_API_KEY not configured" };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: emailFrom,
      to: [msg.to],
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      ...(emailReplyTo ? { reply_to: emailReplyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return { status: "sent" };
}

/**
 * SMS channel placeholder. Rows for the 'sms' channel are already queued for
 * members who opt in; plug a provider (e.g. Twilio) in here and add the
 * channel to the dispatcher to start sending.
 */
export async function sendSms(_msg: SmsMessage): Promise<DeliveryResult> {
  return { status: "skipped", detail: "SMS provider not configured" };
}
