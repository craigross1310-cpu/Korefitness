import { z } from "zod";
import { MAX_PASSENGERS } from "./config";
import { today } from "./dates";
import { allPreferences, budgetOptions, flexibilityOptions, journeyTypes, luggageOptions } from "./options";

const values = <T extends readonly { value: string }[]>(o: T) =>
  o.map((x) => x.value) as unknown as [T[number]["value"], ...T[number]["value"][]];

const isoDate = (message: string) =>
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message).refine((d) => !Number.isNaN(Date.parse(d)), message);
const time = (message: string) => z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, message);
const text = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters`);

const contact = {
  fullName: text(100).min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Please enter a valid email address")),
  phone: z
    .string()
    .trim()
    .max(30, "Please enter a valid phone number")
    .regex(/^[+()\d\s-]+$/, "Please enter a valid phone number")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Please enter a valid phone number"),
  consent: z.literal(true, "Please tick the box so we can use your details to reply"),
};

type Issue = [path: string, message: string];
type Rules = (v: any) => Issue[]; // eslint-disable-line @typescript-eslint/no-explicit-any

const holidayBase = z.object({
    destinations: z.array(text(80).min(1)).max(8, "Eight destinations is the most we can take"),
    openToSuggestions: z.boolean(),
    departureAirport: text(80).min(1, "Please choose a departure airport"),
    departDate: isoDate("Please choose a departure date"),
    returnDate: isoDate("Please choose a return date"),
    datesFlexible: z.boolean(),
    flexibility: z.enum(values(flexibilityOptions)).nullable(),
    adults: z.number().int().min(1, "At least one adult must travel").max(20),
    children: z.number().int().min(0).max(12),
    childAges: z.array(z.number().int().min(0, "Please add an age for each child").max(17)),
    rooms: z.number().int().min(1).max(12),
    preferences: z.array(z.enum(allPreferences)).min(1, "Please choose at least one"),
    preferenceOther: text(200),
    budget: z.enum(values(budgetOptions), "Please choose a budget range"),
    budgetFlexible: z.boolean(),
    ...contact,
    requirements: text(1000),
    anythingElse: text(1000),
    wantsTransfer: z.boolean(),
  });

const holidayRules: Rules = (v: z.infer<typeof holidayBase>) => {
  const issues: Issue[] = [];
  const issue = (path: string, message: string) => issues.push([path, message]);
    if (!v.openToSuggestions && v.destinations.length === 0)
      issue("destinations", "Add a destination, or tell us you’re open to suggestions");
    if (v.departDate && v.departDate < today()) issue("departDate", "Please choose a date in the future");
    if (v.departDate && v.returnDate && v.returnDate <= v.departDate)
      issue("returnDate", "Your return date needs to be after you leave");
    if (v.datesFlexible && !v.flexibility) issue("flexibility", "Please tell us how flexible you are");
    if (v.childAges.length !== v.children) issue("childAges", "Please add an age for each child");
    if (v.rooms > v.adults + v.children) issue("rooms", "That’s more rooms than travellers");
    if (v.preferences.includes("Other") && !v.preferenceOther)
      issue("preferenceOther", "Please tell us what you have in mind");
  return issues;
};

const transferBase = z.object({
    journeyType: z.enum(values(journeyTypes), "Please choose a journey type"),
    occasion: text(60),
    pickup: text(160).min(3, "Please enter a pickup location"),
    destination: text(160).min(3, "Please enter a destination"),
    date: isoDate("Please choose a date"),
    time: time("Please choose a pickup time"),
    hours: z.number().int().min(2).max(12).nullable(),
    returnDate: z.string(),
    returnTime: z.string(),
    passengers: z.number().int().min(1).max(MAX_PASSENGERS, `The vehicle carries up to ${MAX_PASSENGERS} passengers`),
    childSeats: z.number().int().min(0).max(MAX_PASSENGERS),
    luggage: z.enum(values(luggageOptions), "Please choose a luggage option"),
    flightNumber: text(12),
    returnFlightNumber: text(12),
    ...contact,
    requirements: text(1000),
  });

const transferRules: Rules = (v: z.infer<typeof transferBase>) => {
  const issues: Issue[] = [];
  const issue = (path: string, message: string) => issues.push([path, message]);
    if (v.journeyType === "chauffeur" && !v.hours) issue("hours", "Please choose how long you need the vehicle");
    if (v.pickup.trim() && v.pickup.trim().toLowerCase() === v.destination.trim().toLowerCase() && v.journeyType !== "chauffeur")
      issue("destination", "Pickup and destination are the same");
    if (v.childSeats > v.passengers) issue("childSeats", "That’s more child seats than passengers");
    if (v.journeyType === "return_transfer") {
      if (!isoDate("").safeParse(v.returnDate).success) issue("returnDate", "Please choose a return date");
      if (!time("").safeParse(v.returnTime).success) issue("returnTime", "Please choose a return pickup time");
      if (v.returnDate && v.returnTime && `${v.returnDate}T${v.returnTime}` <= `${v.date}T${v.time}`)
        issue("returnTime", "The return needs to be after your first journey");
    }
  return issues;
};

const withRules = <T extends z.ZodType>(base: T, rules: Rules) =>
  base.superRefine((v, ctx) => {
    for (const [path, message] of rules(v)) ctx.addIssue({ code: "custom", path: [path], message });
  });

export const holidaySchema = withRules(holidayBase, holidayRules);
export const transferSchema = withRules(transferBase, transferRules);

export const messageSchema = z.object({
  ...contact,
  topic: text(80).min(1, "Please choose a topic"),
  message: text(2000).min(10, "Please add a little more detail"),
});

export type FieldErrors = Record<string, string>;

/**
 * First problem for each field. Rules that compare fields run even while other
 * fields are still empty, so each step of a form can be checked on its own.
 */
function collect(schema: z.ZodType, rules: Rules | null, value: unknown, fields?: readonly string[]): FieldErrors {
  const result = schema.safeParse(value);
  const issues: Issue[] = result.success ? [] : result.error.issues.map((i) => [String(i.path[0] ?? "form"), i.message]);
  if (rules) issues.push(...rules(value));
  const errors: FieldErrors = {};
  for (const [key, message] of issues) if ((!fields || fields.includes(key)) && !errors[key]) errors[key] = message;
  return errors;
}

export const holidayErrors = (v: unknown, fields?: readonly string[]) => collect(holidayBase, holidayRules, v, fields);
export const transferErrors = (v: unknown, fields?: readonly string[]) => collect(transferBase, transferRules, v, fields);
export const messageErrors = (v: unknown) => collect(messageSchema, null, v);
