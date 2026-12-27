"use client";

import { Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { backend } from "@/lib/backend";
import { airports, isDemo, site } from "@/lib/config";
import { dayNumber, formatDate, today } from "@/lib/dates";
import { boardPreferences, budgetOptions, flexibilityOptions, stylePreferences, type BudgetValue, type FlexibilityValue } from "@/lib/options";
import type { HolidayInput } from "@/lib/types";
import { holidayErrors } from "@/lib/validation";
import { RangeCalendar } from "../calendar";
import { buttonClass, CheckLine, Choices, FieldError, Notice, SelectField, Stepper, TextArea, TextField } from "../ui";
import { Consent, ContactFields } from "./contact-fields";
import { holidaySections, plural } from "./summary";
import { Confirmation, ReviewSection, useDraft, useSteps, WizardShell, type Step } from "./wizard";

type Draft = Omit<HolidayInput, "budget"> & { budget: BudgetValue | "" };

const blank: Draft = {
  destinations: [], openToSuggestions: false, departureAirport: "",
  departDate: "", returnDate: "", datesFlexible: false, flexibility: null,
  adults: 2, children: 0, childAges: [], rooms: 1,
  preferences: [], preferenceOther: "", budget: "", budgetFlexible: false,
  fullName: "", email: "", phone: "", requirements: "", anythingElse: "", wantsTransfer: false, consent: false,
};

const steps: Step[] = [
  { title: "Where would you like to go?", intro: "Name as many places as you like, or leave it open.", fields: ["destinations", "departureAirport"] },
  { title: "When are you thinking?", intro: "Choose the day you’d leave, then the day you’d come home.", fields: ["departDate", "returnDate", "flexibility"] },
  { title: "Who’s travelling?", fields: ["adults", "children", "childAges", "rooms"] },
  { title: "What sort of holiday?", intro: "Choose everything that sounds right.", fields: ["preferences", "preferenceOther"] },
  { title: "What’s your total budget?", intro: "For the whole trip and everyone travelling, not per person.", fields: ["budget"] },
  { title: "How can we reach you?", fields: ["fullName", "email", "phone", "requirements", "anythingElse"] },
  { title: "Check your answers", intro: "Change anything that isn’t right, then send it.", fields: ["consent"] },
];
const ideas = ["Santorini", "Tenerife", "Majorca", "Dubai", "Maldives", "New York"];
const asOptions = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));
const otherAirport = "Another airport";

export function HolidayForm({ to }: { to?: string }) {
  const { value: v, patch, ready, clear } = useDraft<Draft>("jm-holiday-draft", blank, to ? { destinations: [to] } : {});
  const wizard = useSteps(steps, v, holidayErrors);
  const { index, errors, go } = wizard;
  const [typing, setTyping] = useState("");
  const [month, setMonth] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState("");
  const [done, setDone] = useState<{ reference: string; answers: HolidayInput } | null>(null);

  const addPlace = (place: string) => {
    const name = place.trim().slice(0, 80);
    if (name && v.destinations.length < 8 && !v.destinations.some((d) => d.toLowerCase() === name.toLowerCase()))
      patch({ destinations: [...v.destinations, name] });
    setTyping("");
  };
  const toggle = (item: string) =>
    patch({ preferences: v.preferences.includes(item) ? v.preferences.filter((p) => p !== item) : [...v.preferences, item] });
  const pickDate = (date: string) =>
    !v.departDate || v.returnDate || date <= v.departDate ? patch({ departDate: date, returnDate: "" }) : patch({ returnDate: date });

  // A place typed but not yet added still counts when they press Continue.
  const next = () => {
    if (index === 0 && typing.trim()) {
      const pending = typing;
      addPlace(pending);
      const merged = { ...v, destinations: [...v.destinations, pending.trim()] };
      if (!Object.keys(holidayErrors(merged, steps[0].fields)).length) {
        go(wizard.returning ? steps.length - 1 : 1);
        return;
      }
    }
    wizard.next();
  };

  const submit = async () => {
    if (!wizard.validate()) return;
    const problem = steps.findIndex((s) => Object.keys(holidayErrors(v, s.fields)).length > 0);
    if (problem >= 0) return go(problem);
    setSubmitting(true);
    setBanner("");
    const result = await backend.submitEnquiry(v as HolidayInput);
    setSubmitting(false);
    if (!result.ok) return setBanner(result.error);
    clear();
    setDone({ reference: result.reference, answers: v as HolidayInput });
  };

  if (done) {
    const a = done.answers;
    return (
      <Confirmation
        title="Your enquiry is in"
        reference={done.reference}
        actions={<>
          {a.wantsTransfer && <Link href="/airport-transfers/book?type=return_transfer" className={buttonClass("navy")}>Book your airport transfer</Link>}
          <Link href="/" className={buttonClass("outline")}>Back to the homepage</Link>
        </>}
      >
        <p className="text-lg">
          Thank you, {a.fullName.split(" ")[0]}. {site.owner} will read your answers and get in touch with ideas that fit. Keep your reference handy in case you need to call.
        </p>
        {isDemo && <Notice>This is a demonstration, so no email has been sent. Your enquiry is now waiting in the <Link href="/admin/enquiries" className="font-semibold underline underline-offset-4">owner’s dashboard</Link> in this browser.</Notice>}
        {holidaySections(a).map((s) => <ReviewSection key={s.title} title={s.title} rows={s.rows} />)}
      </Confirmation>
    );
  }

  const nights = v.departDate && v.returnDate ? dayNumber(v.returnDate) - dayNumber(v.departDate) : 0;
  const knownAirport = v.departureAirport === "" || (airports as readonly string[]).includes(v.departureAirport) || v.departureAirport === "No preference";

  return (
    <WizardShell heading="Plan your holiday" steps={steps} index={index} onBack={wizard.back} onNext={next} onSubmit={submit}
      submitLabel="Send my enquiry" submitting={submitting} returning={wizard.returning} banner={banner} ready={ready}>
      {index === 0 && <>
        <div>
          <label htmlFor="f-destinations" className="mb-1.5 block font-semibold text-navy-900">Destinations</label>
          <div className="flex gap-2.5">
            <input
              id="f-destinations" className="field" maxLength={80} placeholder="A country, city, island or resort" value={typing}
              aria-invalid={errors.destinations ? true : undefined} aria-describedby={errors.destinations ? "e-destinations" : undefined}
              onChange={(e) => setTyping(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && typing.trim()) { e.preventDefault(); addPlace(typing); } }}
            />
            <button type="button" onClick={() => addPlace(typing)} disabled={!typing.trim()} className={buttonClass("outline", "!px-4")}><Plus aria-hidden className="size-4" /> Add</button>
          </div>
          <FieldError id="e-destinations">{errors.destinations}</FieldError>
          {v.destinations.length > 0 && (
            <ul aria-label="Chosen destinations" className="mt-4 flex flex-wrap gap-2">
              {v.destinations.map((d) => (
                <li key={d} className="flex items-center rounded-full bg-navy-900 pl-4 text-white">
                  {d}
                  <button type="button" onClick={() => patch({ destinations: v.destinations.filter((x) => x !== d) })} aria-label={`Remove ${d}`} className="grid size-11 place-items-center"><X className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {ideas.filter((i) => !v.destinations.includes(i)).map((i) => (
              <button key={i} type="button" onClick={() => addPlace(i)} className="min-h-11 rounded-full border border-[#b9b5ab] bg-white px-4 text-navy-900 hover:border-navy-900">{i}</button>
            ))}
          </div>
        </div>
        <CheckLine name="openToSuggestions" checked={v.openToSuggestions} onChecked={(openToSuggestions) => patch({ openToSuggestions })}>
          <span className="font-medium text-navy-900">I’m open to suggestions</span>
        </CheckLine>
        <SelectField name="departureAirport" label="Which airport would you like to fly from?" value={knownAirport ? v.departureAirport : otherAirport}
          onValue={(departureAirport) => patch({ departureAirport })} error={errors.departureAirport}>
          <option value="" disabled>Choose an airport</option>
          {airports.map((a) => <option key={a}>{a}</option>)}
          <option>No preference</option>
          <option>{otherAirport}</option>
        </SelectField>
      </>}

      {index === 1 && <>
        <div>
          <div className="mb-5 grid grid-cols-2 gap-3">
            {([["departDate", "Leaving", v.departDate], ["returnDate", "Coming home", v.returnDate]] as const).map(([name, label, date]) => (
              <div key={name} id={`f-${name}`} tabIndex={-1} className={`rounded-md border bg-white px-4 py-3 outline-none ${errors[name] ? "border-bad" : "border-line"}`}>
                <p className="text-[0.9375rem] text-muted">{label}</p>
                <p className="font-semibold text-navy-900">{date ? formatDate(date) : "Choose a date"}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-line bg-white p-3 sm:p-5">
            <RangeCalendar from={v.departDate} to={v.returnDate} month={month ?? (v.departDate || today()).slice(0, 7)} onMonth={setMonth} onPick={pickDate} />
          </div>
          <p aria-live="polite" className="mt-3 min-h-7 text-muted">{nights > 0 ? plural(nights, "night") : v.departDate ? "Now choose the day you’d come home." : ""}</p>
          <FieldError id="e-departDate">{errors.departDate ?? errors.returnDate}</FieldError>
        </div>
        <Choices name="datesFlexible" legend="Are your dates flexible?" options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No, they’re fixed" }]}
          value={v.datesFlexible ? "yes" : "no"} onToggle={(x) => patch({ datesFlexible: x === "yes", ...(x === "no" && { flexibility: null }) })} />
        {v.datesFlexible && (
          <Choices name="flexibility" legend="How flexible are you?" options={flexibilityOptions} value={v.flexibility}
            onToggle={(x) => patch({ flexibility: x as FlexibilityValue })} error={errors.flexibility} />
        )}
      </>}

      {index === 2 && <>
        <div className="rounded-md border border-line bg-white px-5">
          <Stepper name="adults" label="Adults" hint="18 and over" min={1} max={20} value={v.adults} onValue={(adults) => patch({ adults })} error={errors.adults} />
          <Stepper name="children" label="Children" hint="17 and under" min={0} max={12} value={v.children}
            onValue={(children) => patch({ children, childAges: Array.from({ length: children }, (_, i) => v.childAges[i] ?? -1) })} error={errors.children} />
          <Stepper name="rooms" label="Rooms" min={1} max={12} value={v.rooms} onValue={(rooms) => patch({ rooms })} error={errors.rooms} />
        </div>
        {v.children > 0 && (
          <fieldset id="f-childAges" tabIndex={-1} className="outline-none">
            <legend className="font-semibold text-navy-900">Children’s ages</legend>
            <p className="mb-3 text-[0.9375rem] text-muted">Their age on the day you travel home.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {v.childAges.map((age, i) => (
                <label key={i} className="text-[0.9375rem]">
                  <span className="mb-1 block text-muted">Child {i + 1}</span>
                  <select className="field" value={age} aria-invalid={errors.childAges && age < 0 ? true : undefined}
                    onChange={(e) => patch({ childAges: v.childAges.map((a, j) => (j === i ? Number(e.target.value) : a)) })}>
                    <option value={-1} disabled>Age</option>
                    {Array.from({ length: 18 }, (_, n) => <option key={n} value={n}>{n === 0 ? "Under 1" : n}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <FieldError>{errors.childAges}</FieldError>
          </fieldset>
        )}
      </>}

      {index === 3 && <>
        <Choices name="preferences" multiple legend="Style of trip" options={asOptions(stylePreferences)} value={v.preferences} onToggle={toggle} columns="grid-cols-1 xs:grid-cols-2 sm:grid-cols-3" error={errors.preferences} />
        {v.preferences.includes("Other") && (
          <TextField name="preferenceOther" label="What do you have in mind?" maxLength={200} value={v.preferenceOther} onValue={(preferenceOther) => patch({ preferenceOther })} error={errors.preferenceOther} />
        )}
        <Choices name="board" multiple legend="Meals" options={asOptions(boardPreferences)} value={v.preferences} onToggle={toggle} columns="grid-cols-1 xs:grid-cols-2" />
      </>}

      {index === 4 && <>
        <Choices name="budget" hideLegend legend="Total holiday budget" options={budgetOptions} value={v.budget} onToggle={(x) => patch({ budget: x as BudgetValue })} error={errors.budget} />
        <Choices name="budgetFlexible" legend="Could you stretch it for the right holiday?" options={[{ value: "yes", label: "Yes, a little" }, { value: "no", label: "No, that’s the limit" }]}
          value={v.budgetFlexible ? "yes" : "no"} onToggle={(x) => patch({ budgetFlexible: x === "yes" })} />
        <p className="text-muted">Total budget for {plural(v.adults + v.children, "traveller")}{nights > 0 && `, ${plural(nights, "night")}`}, including flights and accommodation.</p>
      </>}

      {index === 5 && <>
        <ContactFields value={v} patch={patch} errors={errors} />
        <CheckLine name="wantsTransfer" checked={v.wantsTransfer} onChecked={(wantsTransfer) => patch({ wantsTransfer })}>
          <span className="font-medium text-navy-900">I’d like a lift to and from the airport too</span>
          <span className="block text-[0.9375rem] text-muted">We’ll include it when we reply.</span>
        </CheckLine>
        <TextArea name="requirements" label="Additional requirements" optional hint="Dietary needs, access, room type, a celebration." maxLength={1000} value={v.requirements} onValue={(requirements) => patch({ requirements })} error={errors.requirements} />
        <TextArea name="anythingElse" label={`Anything else ${site.owner} should know?`} optional maxLength={1000} rows={3} value={v.anythingElse} onValue={(anythingElse) => patch({ anythingElse })} error={errors.anythingElse} />
      </>}

      {index === 6 && <>
        <div className="grid gap-4">
          {holidaySections(v as HolidayInput).map((s, i) => <ReviewSection key={s.title} title={s.title} rows={s.rows} onEdit={() => go(i)} />)}
        </div>
        <Consent checked={v.consent} onChecked={(consent) => patch({ consent })} error={errors.consent} purpose="reply to this enquiry" />
      </>}
    </WizardShell>
  );
}
