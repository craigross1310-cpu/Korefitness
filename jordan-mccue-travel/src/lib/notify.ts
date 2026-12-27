import "server-only";
import { site } from "./config";

/**
 * Emails Jordan when something arrives. Does nothing until RESEND_API_KEY,
 * EMAIL_FROM and OWNER_EMAIL are all set. A failed email never affects the
 * enquiry, which is already saved by the time this runs.
 */
export async function notifyOwner(subject: string, lines: string[]): Promise<boolean> {
  const { RESEND_API_KEY: key, EMAIL_FROM: from, OWNER_EMAIL: to } = process.env;
  if (!key || !from || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text: [...lines, "", `Open the dashboard: ${site.url}/admin`].join("\n") }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Owner email failed", res.status);
    return res.ok;
  } catch (error) {
    console.error("Owner email failed", error);
    return false;
  }
}
