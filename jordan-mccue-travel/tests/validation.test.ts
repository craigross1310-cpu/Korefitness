import { describe, expect, it } from "vitest";
import { addDays, today } from "@/lib/dates";
import { holidayErrors, holidaySchema, messageSchema, transferErrors, transferSchema } from "@/lib/validation";

const contact = { fullName: "Test Person", email: "Test@Example.com ", phone: "07700 900123", consent: true };
const holiday = {
  ...contact, destinations: ["Crete"], openToSuggestions: false, departureAirport: "Glasgow", departDate: addDays(today(), 30), returnDate: addDays(today(), 37),
  datesFlexible: false, flexibility: null, adults: 2, children: 0, childAges: [], rooms: 1, preferences: ["Luxury"], preferenceOther: "",
  budget: "1000_2000", budgetFlexible: false, requirements: "", anythingElse: "", wantsTransfer: false,
};
const transfer = {
  ...contact, journeyType: "airport_dropoff", occasion: "", pickup: "Glasgow", destination: "Glasgow Airport", date: addDays(today(), 5), time: "09:00",
  hours: null, returnDate: "", returnTime: "", passengers: 2, childSeats: 0, luggage: "hand", flightNumber: "", returnFlightNumber: "", requirements: "",
};

describe("holiday questionnaire", () => {
  it("accepts a complete enquiry and tidies the email", () => {
    expect(holidaySchema.parse(holiday).email).toBe("test@example.com");
  });
  it.each([
    [{ destinations: [] }, "destinations"],
    [{ returnDate: holiday.departDate }, "returnDate"],
    [{ departDate: "2020-01-01" }, "departDate"],
    [{ datesFlexible: true }, "flexibility"],
    [{ children: 1, childAges: [-1] }, "childAges"],
    [{ rooms: 5 }, "rooms"],
    [{ preferences: ["Other"] }, "preferenceOther"],
    [{ budget: "" }, "budget"],
    [{ consent: false }, "consent"],
    [{ phone: "123" }, "phone"],
    [{ email: "nope" }, "email"],
  ])("rejects %j", (change, field) => {
    expect(Object.keys(holidayErrors({ ...holiday, ...change }))).toEqual([field]);
    expect(holidaySchema.safeParse({ ...holiday, ...change }).success).toBe(false);
  });
  it("checks one step while later steps are still empty", () => {
    const early = { ...holiday, destinations: [], email: "", budget: "" };
    expect(Object.keys(holidayErrors(early, ["destinations", "departureAirport"]))).toEqual(["destinations"]);
  });
  it("allows no destination when open to suggestions", () => {
    expect(holidayErrors({ ...holiday, destinations: [], openToSuggestions: true })).toEqual({});
  });
});

describe("transfer booking", () => {
  it("accepts a complete booking", () => expect(transferSchema.safeParse(transfer).success).toBe(true));
  it.each([
    [{ passengers: 9 }, "passengers"],
    [{ journeyType: "chauffeur" }, "hours"],
    [{ destination: "glasgow" }, "destination"],
    [{ childSeats: 3 }, "childSeats"],
    [{ luggage: "" }, "luggage"],
    [{ time: "25:00" }, "time"],
  ])("rejects %j", (change, field) => expect(Object.keys(transferErrors({ ...transfer, ...change }))).toEqual([field]));
  it("needs a later return for a return transfer", () => {
    const r = { ...transfer, journeyType: "return_transfer" };
    expect(Object.keys(transferErrors(r))).toEqual(["returnDate", "returnTime"]);
    expect(Object.keys(transferErrors({ ...r, returnDate: r.date, returnTime: "08:00" }))).toEqual(["returnTime"]);
    expect(transferErrors({ ...r, returnDate: addDays(r.date, 3), returnTime: "08:00" })).toEqual({});
  });
});

it("contact messages need some detail", () => {
  expect(messageSchema.safeParse({ ...contact, topic: "Holidays", message: "Hi" }).success).toBe(false);
});
