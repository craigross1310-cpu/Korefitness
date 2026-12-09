import { Badge } from "@/components/ui/badge";

type Sub = { status: string; cancel_at_period_end: boolean };

export function membershipStatus(sub: Sub): { label: string; tone: "ok" | "warn" | "bad" | "neutral" } {
  if (["active", "trialing"].includes(sub.status)) {
    return sub.cancel_at_period_end ? { label: "Ending", tone: "warn" } : { label: sub.status === "trialing" ? "Trial" : "Active", tone: "ok" };
  }
  if (["past_due", "unpaid"].includes(sub.status)) return { label: "Payment failed", tone: "bad" };
  if (sub.status === "incomplete") return { label: "Awaiting payment", tone: "warn" };
  if (sub.status === "paused") return { label: "Paused", tone: "warn" };
  return { label: "Inactive", tone: "neutral" };
}

export function MembershipStatusBadge({ membership, dark }: { membership: Sub; dark?: boolean }) {
  const s = membershipStatus(membership);
  if (dark) {
    const color = { ok: "bg-[#9fbfa6]", warn: "bg-[#d9b46a]", bad: "bg-[#e08a7b]", neutral: "bg-white/40" }[s.tone];
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white">
        <span className={`size-1.5 rounded-full ${color}`} /> {s.label}
      </span>
    );
  }
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
