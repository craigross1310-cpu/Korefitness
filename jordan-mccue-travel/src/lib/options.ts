export const flexibilityOptions = [
  { value: "3_days", label: "A few days either side" },
  { value: "1_week", label: "Up to a week either side" },
  { value: "2_weeks", label: "Up to two weeks either side" },
  { value: "month", label: "Any time that month" },
] as const;

export const boardPreferences = ["All-inclusive", "Half-board", "Bed & breakfast", "Self-catering"] as const;
export const stylePreferences = [
  "Luxury",
  "Family holiday",
  "Couples holiday",
  "Adventure",
  "City break",
  "Beach holiday",
  "Cruise",
  "Other",
] as const;
export const allPreferences = [...boardPreferences, ...stylePreferences] as const;

export const budgetOptions = [
  { value: "under_1000", label: "Under £1,000" },
  { value: "1000_2000", label: "£1,000–£2,000" },
  { value: "2000_3000", label: "£2,000–£3,000" },
  { value: "3000_5000", label: "£3,000–£5,000" },
  { value: "5000_7500", label: "£5,000–£7,500" },
  { value: "7500_plus", label: "£7,500+" },
] as const;

export const journeyTypes = [
  { value: "airport_dropoff", label: "Airport drop-off", hint: "From your door to departures" },
  { value: "airport_pickup", label: "Airport pickup", hint: "Met when you land" },
  { value: "return_transfer", label: "Return transfer", hint: "Both ways, booked together" },
  { value: "chauffeur", label: "Private chauffeur hire", hint: "Vehicle and driver by the hour" },
  { value: "other", label: "Other journey", hint: "Anywhere else you need to be" },
] as const;

export const occasionOptions = ["Business travel", "Special occasion", "Private travel", "Group transfer"] as const;
export const chauffeurHours = [2, 3, 4, 6, 8, 10] as const;

export const luggageOptions = [
  { value: "hand", label: "Hand luggage only" },
  { value: "one_each", label: "About one case each" },
  { value: "more", label: "More than one case each" },
  { value: "bulky", label: "Bulky items (golf clubs, skis, pushchair)" },
] as const;

export const enquiryStatuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quote_sent", label: "Quote Sent" },
  { value: "booked", label: "Booked" },
  { value: "not_proceeding", label: "Not Proceeding" },
] as const;

export const bookingStatuses = [
  { value: "requested", label: "Requested" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "declined", label: "Declined" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export type FlexibilityValue = (typeof flexibilityOptions)[number]["value"];
export type BudgetValue = (typeof budgetOptions)[number]["value"];
export type JourneyType = (typeof journeyTypes)[number]["value"];
export type LuggageValue = (typeof luggageOptions)[number]["value"];
export type EnquiryStatus = (typeof enquiryStatuses)[number]["value"];
export type BookingStatus = (typeof bookingStatuses)[number]["value"];

/** Which status changes the owner can make from each booking status. */
export const bookingTransitions: Record<BookingStatus, BookingStatus[]> = {
  requested: ["confirmed", "declined"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  declined: ["requested"],
  cancelled: ["requested"],
};

/** Statuses that hold the vehicle, so nobody else can take the time. */
export const holdingStatuses: BookingStatus[] = ["requested", "confirmed", "completed"];

export function labelFor(options: readonly { value: string; label: string }[], value: string | null | undefined) {
  return options.find((o) => o.value === value)?.label ?? value ?? "";
}
