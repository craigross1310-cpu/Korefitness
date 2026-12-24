"use client";

import { useActionState, useState, useTransition } from "react";
import type { Tables } from "@/lib/database.types";
import { sendPendingNotifications, updateSettings } from "../actions";
import type { ActionState } from "@/lib/action-state";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button, SubmitButton } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { FormMessage } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export function SettingsForm({ settings: s }: { settings: Tables<"gym_settings"> }) {
  const [state, action, pending] = useActionState(updateSettings, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <ActionForm action={action} pending={pending} className="space-y-6">
      <FormMessage state={state} />
      <Card>
        <CardHeader title="About the gym" description="Shown on the website, About and Contact pages." />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Gym name" htmlFor="gym_name" error={fe.gym_name}><Input id="gym_name" name="gym_name" defaultValue={s.gym_name} required /></Field>
            <Field label="Tagline" htmlFor="tagline"><Input id="tagline" name="tagline" defaultValue={s.tagline ?? ""} /></Field>
          </div>
          <Field label="About" htmlFor="about"><Textarea id="about" name="about" rows={3} defaultValue={s.about ?? ""} /></Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Contact details" description="Leave anything blank to hide it." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="contact_email" error={fe.contact_email}><Input id="contact_email" name="contact_email" type="email" defaultValue={s.contact_email ?? ""} /></Field>
          <Field label="Phone" htmlFor="phone"><Input id="phone" name="phone" type="tel" defaultValue={s.phone ?? ""} /></Field>
          <Field label="WhatsApp number" htmlFor="whatsapp_number" hint="Adds a WhatsApp button, e.g. 07700 900000."><Input id="whatsapp_number" name="whatsapp_number" type="tel" defaultValue={s.whatsapp_number ?? ""} /></Field>
          <Field label="Instagram handle" htmlFor="instagram_handle" error={fe.instagram_handle}><Input id="instagram_handle" name="instagram_handle" defaultValue={s.instagram_handle} /></Field>
          <Field label="Instagram link" htmlFor="instagram_url" error={fe.instagram_url} className="sm:col-span-2"><Input id="instagram_url" name="instagram_url" type="url" defaultValue={s.instagram_url} /></Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Location" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Address line 1" htmlFor="address_line1"><Input id="address_line1" name="address_line1" defaultValue={s.address_line1 ?? ""} /></Field>
          <Field label="Address line 2" htmlFor="address_line2"><Input id="address_line2" name="address_line2" defaultValue={s.address_line2 ?? ""} /></Field>
          <Field label="City" htmlFor="city"><Input id="city" name="city" defaultValue={s.city ?? ""} /></Field>
          <Field label="Postcode" htmlFor="postcode"><Input id="postcode" name="postcode" defaultValue={s.postcode ?? ""} /></Field>
          <Field label="Google Maps link (optional)" htmlFor="google_maps_url" error={fe.google_maps_url} hint="If blank, directions use the address above." className="sm:col-span-2"><Input id="google_maps_url" name="google_maps_url" type="url" defaultValue={s.google_maps_url ?? ""} /></Field>
          <Field label="Opening hours" htmlFor="opening_hours" hint="One line per row, e.g. “Monday to Friday: 05:45 – 21:00”." className="sm:col-span-2"><Textarea id="opening_hours" name="opening_hours" rows={3} defaultValue={s.opening_hours ?? ""} /></Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Booking rules" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Book up to (days ahead)" htmlFor="booking_window_days" error={fe.booking_window_days}><Input id="booking_window_days" name="booking_window_days" type="number" min={1} max={90} defaultValue={s.booking_window_days} /></Field>
          <Field label="Cancel online until (minutes before)" htmlFor="cancellation_cutoff_minutes" hint="0 = right up to the start. 720 = 12 hours."><Input id="cancellation_cutoff_minutes" name="cancellation_cutoff_minutes" type="number" min={0} max={2880} defaultValue={s.cancellation_cutoff_minutes} /></Field>
          <Field label="Auto-book from waiting list until (minutes before)" htmlFor="waitlist_auto_promote_cutoff_minutes" hint="After this, everyone waiting is emailed instead."><Input id="waitlist_auto_promote_cutoff_minutes" name="waitlist_auto_promote_cutoff_minutes" type="number" min={0} max={2880} defaultValue={s.waitlist_auto_promote_cutoff_minutes} /></Field>
          <Field label="Notice to cancel a membership (days)" htmlFor="cancellation_notice_days" error={fe.cancellation_notice_days} hint="0 = ends at the end of the current billing period. 30 = one month's notice."><Input id="cancellation_notice_days" name="cancellation_notice_days" type="number" min={0} max={120} defaultValue={s.cancellation_notice_days} /></Field>
        </CardBody>
      </Card>
      <div className="sticky bottom-4 z-10 flex justify-end">
        <SubmitButton size="lg" className="shadow-lift" pendingLabel="Saving…">Save settings</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function SendNotificationsButton() {
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionState>(null);
  return (
    <div className="space-y-2 pt-2">
      <Button variant="secondary" size="sm" className="w-full" loading={pending} onClick={() => start(async () => setR(await sendPendingNotifications()))}>Send waiting emails now</Button>
      {r?.message && <p className="text-[12px] text-mute">{r.message}</p>}
    </div>
  );
}
