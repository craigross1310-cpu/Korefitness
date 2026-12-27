import { formatDate } from "@/lib/dates";
import { budgetOptions, flexibilityOptions, journeyTypes, labelFor, luggageOptions } from "@/lib/options";
import type { HolidayInput, TransferInput } from "@/lib/types";

/* One description of each form's answers, used by the review page, the
   confirmation page and the owner's dashboard, so they always agree. */
export type Rows = [string, string][];
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const yesNo = (v: boolean) => (v ? "Yes" : "No");

export const destinationText = (e: Pick<HolidayInput, "destinations" | "openToSuggestions">) =>
  e.destinations.length ? e.destinations.join(", ") : "Open to suggestions";
export const travellerText = (e: Pick<HolidayInput, "adults" | "children">) =>
  plural(e.adults, "adult") + (e.children ? `, ${plural(e.children, "child", "children")}` : "");

export function holidaySections(e: Omit<HolidayInput, "consent">): { title: string; rows: Rows }[] {
  return [
    { title: "Destination", rows: [
      ["Destinations", e.destinations.join(", ") || "None named"],
      ["Open to suggestions", yesNo(e.openToSuggestions)],
      ["Departing from", e.departureAirport],
    ] },
    { title: "Travel dates", rows: [
      ["Departure", e.departDate && formatDate(e.departDate)],
      ["Return", e.returnDate && formatDate(e.returnDate)],
      ["Flexible", e.datesFlexible ? labelFor(flexibilityOptions, e.flexibility) : "No, fixed dates"],
    ] },
    { title: "Travellers", rows: [
      ["Adults", String(e.adults)],
      ["Children", String(e.children)],
      ["Children’s ages", e.childAges.map((a) => (a === 0 ? "Under 1" : a)).join(", ")],
      ["Rooms", String(e.rooms)],
    ] },
    { title: "Preferences", rows: [
      ["Looking for", e.preferences.join(", ")],
      ["Other", e.preferences.includes("Other") ? e.preferenceOther : ""],
    ] },
    { title: "Budget", rows: [
      ["Total for the trip", labelFor(budgetOptions, e.budget)],
      ["Flexible", yesNo(e.budgetFlexible)],
    ] },
    { title: "Contact details", rows: [
      ["Name", e.fullName],
      ["Email", e.email],
      ["Phone", e.phone],
      ["Airport transfer", e.wantsTransfer ? "Yes, include a quote" : "Not needed"],
      ["Requirements", e.requirements],
      ["Anything else", e.anythingElse],
    ] },
  ];
}

export function transferSections(b: Omit<TransferInput, "consent">): { title: string; rows: Rows }[] {
  const isReturn = b.journeyType === "return_transfer";
  const flight = b.journeyType !== "chauffeur";
  return [
    { title: "Journey", rows: [
      ["Type", labelFor(journeyTypes, b.journeyType)],
      ["Hire time", b.journeyType === "chauffeur" && b.hours ? plural(b.hours, "hour") : ""],
      ["Occasion", b.occasion],
    ] },
    { title: "Route", rows: [
      ["Pickup", b.pickup],
      ["Destination", b.destination],
      ["Return", isReturn ? `${b.destination} to ${b.pickup}` : ""],
    ] },
    { title: "Date and time", rows: [
      [isReturn ? "Outward pickup" : "Pickup", b.date && b.time ? `${formatDate(b.date)} at ${b.time}` : ""],
      ["Return pickup", isReturn && b.returnDate && b.returnTime ? `${formatDate(b.returnDate)} at ${b.returnTime}` : ""],
    ] },
    { title: "Passengers and luggage", rows: [
      ["Passengers", String(b.passengers)],
      ["Child seats", b.childSeats ? String(b.childSeats) : "None"],
      ["Luggage", labelFor(luggageOptions, b.luggage)],
      ["Flight number", flight ? b.flightNumber : ""],
      ["Return flight", isReturn ? b.returnFlightNumber : ""],
      ["Requirements", b.requirements],
    ] },
    { title: "Contact details", rows: [
      ["Name", b.fullName],
      ["Email", b.email],
      ["Phone", b.phone],
    ] },
  ];
}
