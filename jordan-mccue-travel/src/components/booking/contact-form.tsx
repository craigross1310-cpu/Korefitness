"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { backend } from "@/lib/backend";
import { isDemo, site } from "@/lib/config";
import type { MessageInput } from "@/lib/types";
import { messageErrors } from "@/lib/validation";
import { buttonClass, Notice, SelectField, TextArea } from "../ui";
import { Consent, ContactFields } from "./contact-fields";

const blank: MessageInput = { fullName: "", email: "", phone: "", topic: "", message: "", consent: false };

export function ContactForm() {
  const [v, setV] = useState(blank);
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [banner, setBanner] = useState("");
  const patch = (p: Partial<MessageInput>) => setV((x) => ({ ...x, ...p }));
  const errors = tried ? messageErrors(v) : {};

  const submit = async () => {
    const found = messageErrors(v);
    const first = ["fullName", "email", "phone", "topic", "message", "consent"].find((f) => found[f]);
    if (first) {
      setTried(true);
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setState("sending");
    setBanner("");
    const result = await backend.submitMessage(v);
    if (!result.ok) {
      setState("idle");
      return setBanner(result.error);
    }
    setState("sent");
  };

  if (state === "sent") {
    return (
      <div role="status" className="self-start rounded-lg bg-white p-7 sm:p-10">
        <span className="grid size-12 place-items-center rounded-full border border-gold-deep text-gold-deep"><Check aria-hidden className="size-5" /></span>
        <h2 className="display mt-5 text-4xl text-navy-900">Message sent</h2>
        <p className="mt-3 text-lg">Thank you, {v.fullName.split(" ")[0]}. {site.owner} will get back to you.</p>
        {isDemo && <Notice className="mt-5">This is a demonstration, so no email has been sent. Your message is in the <Link href="/admin/messages" className="font-semibold underline underline-offset-4">owner’s dashboard</Link> in this browser.</Notice>}
        <button type="button" onClick={() => { setV(blank); setTried(false); setState("idle"); }} className={buttonClass("outline", "mt-6")}>Send another message</button>
      </div>
    );
  }
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }} className="grid gap-7 rounded-lg bg-white p-6 sm:p-10">
      <h2 className="title text-[1.875rem] text-navy-900">Send a message</h2>
      {banner && <Notice tone="bad">{banner}</Notice>}
      <ContactFields value={v} patch={patch} errors={errors} />
      <SelectField name="topic" label="What’s it about?" value={v.topic} onValue={(topic) => patch({ topic })} error={errors.topic}>
        <option value="" disabled>Choose a topic</option>
        {["Holidays", "Airport transfers", "Chauffeur hire", "An existing booking", "Something else"].map((t) => <option key={t}>{t}</option>)}
      </SelectField>
      <TextArea name="message" label="Your message" rows={5} maxLength={2000} value={v.message} onValue={(message) => patch({ message })} error={errors.message} />
      <Consent checked={v.consent} onChecked={(consent) => patch({ consent })} error={errors.consent} purpose="reply to this message" />
      <button disabled={state === "sending"} className={buttonClass("navy", "sm:justify-self-start")}>{state === "sending" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
