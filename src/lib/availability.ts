export function availabilityLabel(s: { capacity: number; booked: number; waitlist: number }) {
  const remaining = Math.max(s.capacity - s.booked, 0);
  if (remaining === 0) return s.waitlist > 0 ? `Full · ${s.waitlist} waiting` : "Full";
  return `${remaining} / ${s.capacity} spaces remaining`;
}
