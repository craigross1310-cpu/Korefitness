import type { BookingStatus, BudgetValue, EnquiryStatus, FlexibilityValue, JourneyType, LuggageValue } from "./options";

export type Contact = { fullName: string; email: string; phone: string };

export type HolidayInput = Contact & {
  destinations: string[];
  openToSuggestions: boolean;
  departureAirport: string;
  departDate: string;
  returnDate: string;
  datesFlexible: boolean;
  flexibility: FlexibilityValue | null;
  adults: number;
  children: number;
  childAges: number[];
  rooms: number;
  preferences: string[];
  preferenceOther: string;
  budget: BudgetValue;
  budgetFlexible: boolean;
  requirements: string;
  anythingElse: string;
  wantsTransfer: boolean;
  consent: boolean;
};

export type TransferInput = Contact & {
  journeyType: JourneyType;
  occasion: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  hours: number | null;
  returnDate: string;
  returnTime: string;
  passengers: number;
  childSeats: number;
  luggage: LuggageValue;
  flightNumber: string;
  returnFlightNumber: string;
  requirements: string;
  consent: boolean;
};

export type MessageInput = Contact & { topic: string; message: string; consent: boolean };

export type Note = { id: string; body: string; createdAt: string };

type Record_ = { id: string; reference: string; createdAt: string; customerId: string; notes: Note[]; isSample: boolean };

export type Enquiry = Record_ & Omit<HolidayInput, "consent"> & { status: EnquiryStatus };
export type Booking = Record_ & Omit<TransferInput, "consent"> & { status: BookingStatus };
export type Message = Omit<Record_, "notes" | "reference"> &
  Omit<MessageInput, "consent"> & { handled: boolean };

/** A stretch of time on one day, in minutes from midnight (to may pass 1440). */
export type Window = { date: string; from: number; to: number };
export type Block = Window & { id: string; reason: string };
/** One row per weekday, 0 = Monday. */
export type DayHours = { weekday: number; open: boolean; from: number; to: number };

export type Availability = { hours: DayHours[]; busy: Window[] };

export type AdminData = {
  enquiries: Enquiry[];
  bookings: Booking[];
  messages: Message[];
  blocks: Block[];
  hours: DayHours[];
};
