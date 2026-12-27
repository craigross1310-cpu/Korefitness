"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { journeyTypes } from "@/lib/options";
import { buttonClass } from "../ui";

/** Two short starters that carry their answers into the right booking form. */
export function QuickStart() {
  const router = useRouter();
  const [place, setPlace] = useState("");
  const [journey, setJourney] = useState("airport_dropoff");
  const label = "mb-1.5 block text-[0.9375rem] font-semibold text-navy-900";
  return (
    <div className="grid rounded-lg bg-white shadow-[0_24px_60px_-28px_rgb(10_21_36/0.45)] lg:grid-cols-2">
      <form
        className="grid items-end gap-3 p-5 sm:grid-cols-[1fr_auto] sm:p-7"
        onSubmit={(e) => { e.preventDefault(); router.push(`/holidays/plan${place.trim() ? `?to=${encodeURIComponent(place.trim())}` : ""}`); }}
      >
        <div>
          <label className={label} htmlFor="qs-place">Where would you like to go?</label>
          <input id="qs-place" className="field" maxLength={80} placeholder="Santorini, or somewhere warm" value={place} onChange={(e) => setPlace(e.target.value)} />
        </div>
        <button className={buttonClass("navy", "!min-h-[3.25rem]")}>Plan it</button>
      </form>
      <form
        className="grid items-end gap-3 border-line p-5 max-lg:border-t sm:grid-cols-[1fr_auto] sm:p-7 lg:border-l"
        onSubmit={(e) => { e.preventDefault(); router.push(`/airport-transfers/book?type=${journey}`); }}
      >
        <div>
          <label className={label} htmlFor="qs-journey">What kind of journey?</label>
          <select id="qs-journey" className="field" value={journey} onChange={(e) => setJourney(e.target.value)}>
            {journeyTypes.map((j) => <option key={j.value} value={j.value}>{j.label}</option>)}
          </select>
        </div>
        <button className={buttonClass("navy", "!min-h-[3.25rem]")}>See times</button>
      </form>
    </div>
  );
}
