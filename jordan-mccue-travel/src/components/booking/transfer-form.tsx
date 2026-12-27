"use client";

import { ArrowUpDown, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { bookingWindows, journeyMinutes, slotsFor } from "@/lib/availability";
import { backend, SLOT_TAKEN } from "@/lib/backend";
import { airports, bookingRules, isDemo, MAX_PASSENGERS, site } from "@/lib/config";
import { formatDate } from "@/lib/dates";
import { chauffeurHours, journeyTypes, labelFor, luggageOptions, occasionOptions, type JourneyType, type LuggageValue } from "@/lib/options";
import type { Availability, TransferInput } from "@/lib/types";
import { transferErrors } from "@/lib/validation";
import { buttonClass, Choices, Notice, Stepper, TextArea, TextField } from "../ui";
import { Consent, ContactFields } from "./contact-fields";
import { SlotPicker } from "./slot-picker";
import { plural, transferSections } from "./summary";
import { Confirmation, ReviewSection, useDraft, useSteps, WizardShell, type Step } from "./wizard";

type Draft = Omit<TransferInput, "journeyType" | "luggage"> & { journeyType: JourneyType | ""; luggage: LuggageValue | "" };

const blank: Draft = {
  journeyType: "", occasion: "", pickup: "", destination: "", date: "", time: "", hours: null, returnDate: "", returnTime: "",
  passengers: 2, childSeats: 0, luggage: "", flightNumber: "", returnFlightNumber: "", requirements: "",
  fullName: "", email: "", phone: "", consent: false,
};
const steps: Step[] = [
  { title: "What do you need?", fields: ["journeyType", "hours", "occasion"] },
  { title: "Where are you going?", intro: "A postcode or street is ideal. A town is fine if you’re not sure yet.", fields: ["pickup", "destination"] },
  { title: "When should we be there?", intro: "Choose a free day, then a pickup time.", fields: ["date", "time", "returnDate", "returnTime"] },
  { title: "Who and what are we carrying?", fields: ["passengers", "childSeats", "luggage", "flightNumber", "returnFlightNumber", "requirements"] },
  { title: "How can we reach you?", fields: ["fullName", "email", "phone"] },
  { title: "Check your booking", intro: "Change anything that isn’t right, then send your request.", fields: ["consent"] },
];
const TIME_STEP = 2;

function AirportShortcuts({ onPick, label }: { onPick: (a: string) => void; label: string }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={label}>
      {airports.slice(0, 4).map((a) => (
        <button key={a} type="button" onClick={() => onPick(a)} className="min-h-11 rounded-full border border-[#b9b5ab] bg-white px-4 text-[0.9375rem] text-navy-900 hover:border-navy-900">
          {a.replace(" Airport", "").replace(/ \(.*/, "")}
        </button>
      ))}
    </div>
  );
}

export function TransferForm({ type }: { type?: JourneyType }) {
  const { value: v, patch, ready, clear } = useDraft<Draft>("jm-transfer-draft", blank, type ? { journeyType: type } : {});
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState("");
  const [done, setDone] = useState<{ reference: string; answers: TransferInput } | null>(null);

  const load = useCallback(async () => {
    try {
      setLoadError(false);
      setAvailability(await backend.getAvailability());
    } catch {
      setLoadError(true);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const isReturn = v.journeyType === "return_transfer";
  const isChauffeur = v.journeyType === "chauffeur";
  const length = journeyMinutes(v.journeyType || "other", v.hours);

  // The vehicle can't start the return while it is still on the way out.
  const returnAvailability = useMemo(
    () => availability && v.date && v.time
      ? { ...availability, busy: [...availability.busy, ...bookingWindows({ ...v, journeyType: "other" })] }
      : availability,
    [availability, v],
  );

  const check = useCallback((value: Draft, fields?: readonly string[]) => {
    const errors = transferErrors(value, fields);
    if (!fields || fields.includes("time")) {
      const free = (date: string, time: string) => !availability || slotsFor(date, length, availability).some((s) => s.time === time && s.available);
      if (value.date && value.time && !free(value.date, value.time)) errors.time = "That time is no longer free for this journey. Please choose another.";
      if (value.journeyType === "return_transfer" && value.returnDate && value.returnTime && !free(value.returnDate, value.returnTime))
        errors.returnTime = "That time is no longer free. Please choose another.";
    }
    return errors;
  }, [availability, length]);

  const wizard = useSteps(steps, v, check);
  const { index, errors, go } = wizard;

  const submit = async () => {
    if (!wizard.validate()) return;
    const problem = steps.findIndex((s) => Object.keys(check(v, s.fields)).length > 0);
    if (problem >= 0) return go(problem);
    setSubmitting(true);
    setBanner("");
    const answers = {
      ...v,
      ...(!isReturn && { returnDate: "", returnTime: "", returnFlightNumber: "" }),
      ...(!isChauffeur && { hours: null }),
      ...(isChauffeur && { flightNumber: "" }),
    } as TransferInput;
    const result = await backend.submitBooking(answers);
    setSubmitting(false);
    if (!result.ok) {
      setBanner(result.error);
      if (result.error === SLOT_TAKEN) {
        patch({ time: "", returnTime: "" });
        await load();
        go(TIME_STEP);
      }
      return;
    }
    clear();
    setDone({ reference: result.reference, answers });
  };

  if (done) {
    return (
      <Confirmation
        title="Your request is with us"
        reference={done.reference}
        actions={<>
          <Link href="/" className={buttonClass("navy")}>Back to the homepage</Link>
          <Link href="/holidays" className={buttonClass("outline")}>Explore holidays</Link>
        </>}
      >
        <p className="text-lg">
          Thank you, {done.answers.fullName.split(" ")[0]}. Your time is being held, and {site.owner} will personally confirm the booking with you. It isn’t final until you hear back, and there’s nothing to pay now.
        </p>
        {isDemo && <Notice>This is a demonstration, so no email has been sent and no vehicle is booked. Your request is now waiting in the <Link href="/admin/transfers" className="font-semibold underline underline-offset-4">owner’s dashboard</Link> in this browser.</Notice>}
        {transferSections(done.answers).map((s) => <ReviewSection key={s.title} title={s.title} rows={s.rows} />)}
      </Confirmation>
    );
  }

  const summary: [string, string][] = [
    ["Journey", v.journeyType ? labelFor(journeyTypes, v.journeyType) + (isChauffeur && v.hours ? `, ${plural(v.hours, "hour")}` : "") : ""],
    ["From", v.pickup],
    ["To", v.destination],
    [isReturn ? "Outward" : "Pickup", v.date ? `${formatDate(v.date)}${v.time && ` at ${v.time}`}` : ""],
    ["Return", isReturn && v.returnDate ? `${formatDate(v.returnDate)}${v.returnTime && ` at ${v.returnTime}`}` : ""],
    ["Passengers", index >= 3 ? String(v.passengers) : ""],
  ];
  const filled = summary.filter(([, x]) => x);
  const summaryList = (
    <dl className="grid gap-3">
      {filled.map(([k, x]) => <div key={k}><dt className="text-[0.9375rem] text-muted">{k}</dt><dd className="break-words font-medium text-navy-900">{x}</dd></div>)}
    </dl>
  );

  return (
    <WizardShell heading="Book your journey" steps={steps} index={index} onBack={wizard.back} onNext={() => { setBanner(""); wizard.next(); }} onSubmit={submit}
      submitLabel="Send my request" submitting={submitting} returning={wizard.returning} banner={banner} ready={ready}
      aside={
        <aside aria-label="Your booking so far" className="sticky top-28 rounded-lg border border-line bg-white p-6 max-lg:hidden">
          <h2 className="title mb-4 text-2xl text-navy-900">Your booking</h2>
          {filled.length ? summaryList : <p className="text-muted">Your choices will appear here as you go.</p>}
          <p className="mt-5 border-t border-line pt-4 text-[0.9375rem] text-muted">Nothing to pay now. {site.owner} confirms every booking personally.</p>
        </aside>
      }>
      {index > 0 && index < steps.length - 1 && filled.length > 0 && (
        <details className="group -mb-2 rounded-md border border-line bg-white lg:hidden">
          <summary className="flex min-h-12 list-none items-center justify-between px-4 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">Your booking so far <ChevronDown aria-hidden className="size-5 transition-transform group-open:rotate-180" /></summary>
          <div className="border-t border-line p-4">{summaryList}</div>
        </details>
      )}

      {index === 0 && <>
        <Choices name="journeyType" hideLegend legend="Journey type" options={journeyTypes} value={v.journeyType} columns="" error={errors.journeyType}
          onToggle={(x) => patch({ journeyType: x as JourneyType, ...(x === "chauffeur" ? { hours: v.hours ?? 4 } : {}) })} />
        {isChauffeur && (
          <Choices name="hours" legend="How long do you need the vehicle?" columns="grid-cols-2 sm:grid-cols-3" value={String(v.hours ?? "")} error={errors.hours}
            options={chauffeurHours.map((h) => ({ value: String(h), label: `${h} hours` }))} onToggle={(h) => patch({ hours: Number(h) })} />
        )}
        <Choices name="occasion" legend="What’s it for? (optional)" columns="grid-cols-1 xs:grid-cols-2" value={v.occasion} options={occasionOptions.map((o) => ({ value: o, label: o }))} onToggle={(occasion) => patch({ occasion })} />
      </>}

      {index === 1 && <>
        <div>
          <TextField name="pickup" label="Pickup location" autoComplete="off" maxLength={160} value={v.pickup} onValue={(pickup) => patch({ pickup })} error={errors.pickup} />
          {v.journeyType === "airport_pickup" && <AirportShortcuts label="Airports for pickup" onPick={(pickup) => patch({ pickup })} />}
        </div>
        <button type="button" onClick={() => patch({ pickup: v.destination, destination: v.pickup })} className="-my-3 inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-navy-900"><ArrowUpDown aria-hidden className="size-4" /> Swap</button>
        <div>
          <TextField name="destination" label={isChauffeur ? "Main destination or stops" : "Destination"} autoComplete="off" maxLength={160} value={v.destination} onValue={(destination) => patch({ destination })} error={errors.destination} />
          {(v.journeyType === "airport_dropoff" || isReturn) && <AirportShortcuts label="Airports for destination" onPick={(destination) => patch({ destination })} />}
        </div>
        {isReturn && <p className="text-muted">We’ll bring you back the same way on the return.</p>}
      </>}

      {index === TIME_STEP && (loadError ? (
        <Notice tone="bad">We couldn’t load the calendar. <button type="button" onClick={load} className="font-semibold underline">Try again</button></Notice>
      ) : !availability ? (
        <div role="status" className="h-96 animate-pulse rounded-md bg-navy-900/6"><span className="sr-only">Loading the calendar</span></div>
      ) : <>
        <SlotPicker key="out" legend={isReturn ? "Outward journey" : "Date and time"} availability={availability} length={length} date={v.date} time={v.time}
          dateName="date" timeName="time" dateError={errors.date} timeError={errors.time}
          onPick={(date, time) => patch({ date, time, ...(v.returnDate && date > v.returnDate ? { returnDate: "", returnTime: "" } : {}) })} />
        {isReturn && v.date && v.time && (
          <SlotPicker key={`back-${v.date}`} legend="Return journey" availability={returnAvailability!} length={length} date={v.returnDate} time={v.returnTime} minDate={v.date}
            dateName="returnDate" timeName="returnTime" dateError={errors.returnDate} timeError={errors.returnTime}
            onPick={(returnDate, returnTime) => patch({ returnDate, returnTime })} />
        )}
        {isReturn && !(v.date && v.time) && <p className="text-muted">Choose your outward time and the return calendar will appear here.</p>}
        <p className="text-[0.9375rem] text-muted">Online booking needs at least {bookingRules.minNoticeHours} hours’ notice. For anything sooner, <a className="font-semibold text-navy-900 underline underline-offset-4" href={site.phone.href}>call {site.phone.display}</a>.</p>
      </>)}

      {index === 3 && <>
        <div className="rounded-md border border-line bg-white px-5">
          <Stepper name="passengers" label="Passengers" hint={`Up to ${MAX_PASSENGERS}, including children`} min={1} max={MAX_PASSENGERS} value={v.passengers}
            onValue={(passengers) => patch({ passengers, childSeats: Math.min(v.childSeats, passengers) })} error={errors.passengers} />
          <Stepper name="childSeats" label="Child or booster seats" min={0} max={v.passengers} value={v.childSeats} onValue={(childSeats) => patch({ childSeats })} error={errors.childSeats} />
        </div>
        <Choices name="luggage" legend="Luggage" options={luggageOptions} value={v.luggage} onToggle={(x) => patch({ luggage: x as LuggageValue })} error={errors.luggage} />
        {!isChauffeur && (
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-5">
            <TextField name="flightNumber" label={isReturn ? "Outward flight number" : "Flight number"} optional maxLength={12} autoCapitalize="characters" autoComplete="off" value={v.flightNumber} onValue={(x) => patch({ flightNumber: x.toUpperCase() })} error={errors.flightNumber} />
            {isReturn && <TextField name="returnFlightNumber" label="Return flight number" optional maxLength={12} autoCapitalize="characters" autoComplete="off" value={v.returnFlightNumber} onValue={(x) => patch({ returnFlightNumber: x.toUpperCase() })} error={errors.returnFlightNumber} />}
          </div>
        )}
        <TextArea name="requirements" label="Additional requirements" optional hint="Extra stops, wheelchair or mobility needs, seat sizes." maxLength={1000} value={v.requirements} onValue={(requirements) => patch({ requirements })} error={errors.requirements} />
      </>}

      {index === 4 && <ContactFields value={v} patch={patch} errors={errors} />}

      {index === 5 && <>
        <div className="grid gap-4">
          {transferSections(v as TransferInput).map((s, i) => <ReviewSection key={s.title} title={s.title} rows={s.rows} onEdit={() => go(i)} />)}
        </div>
        <Consent checked={v.consent} onChecked={(consent) => patch({ consent })} error={errors.consent} purpose="arrange this journey" />
      </>}
    </WizardShell>
  );
}
