import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { addDaysKey, formatDate, formatDateTime } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { CheckInReplyForm } from "@/app/admin/check-ins/reply-form";
import { cn } from "@/lib/cn";
import { checkInFlags, formatSteps } from "@/lib/check-in";

export type AdminCheckIn = {
  id: string; user_id: string; week_start: string; energy: number | null; sleep: number | null; mood: number | null;
  avg_daily_steps: number | null; protein_days: number | null; water_litres: number | null; sessions_completed: number | null;
  body_weight_kg: number | null; wins: string | null; struggles: string | null;
  coach_reply: string | null; coach_replied_at: string | null; created_at: string;
  profiles?: { full_name: string; email: string } | null;
  goal_progress: { value: number; member_goals: { title: string; unit: string | null; target_value: number | null } | null }[];
};

function Metric({ label, value, warn }: { label: string; value: React.ReactNode; warn?: boolean }) {
  return (
    <div className="rounded-xl bg-paper px-3 py-2 text-center ring-1 ring-line">
      <p className="text-[11px] text-mute">{label}</p>
      <p className={cn("tabular font-semibold", warn && "text-bad")}>{value ?? "—"}</p>
    </div>
  );
}

/** One check-in as the coach sees it, with an inline reply form if unanswered. */
export function CheckInCard({ c, showMember = true }: { c: AdminCheckIn; showMember?: boolean }) {
  const flags = checkInFlags(c);
  const legacy = c.avg_daily_steps === null && c.energy !== null;
  return (
    <article className="rounded-3xl bg-white p-5 ring-1 ring-line shadow-soft sm:p-6">
      <div className="flex items-start justify-between gap-3">
        {showMember && c.profiles ? (
          <Link href={`/admin/members/${c.user_id}`} className="flex min-w-0 items-center gap-3 hover:opacity-80">
            <Avatar name={c.profiles.full_name || c.profiles.email} className="size-10 text-[13px]" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{c.profiles.full_name || c.profiles.email}</p>
              <p className="text-[12px] text-mute">Week of {formatDate(c.week_start)} – {formatDate(addDaysKey(c.week_start, 6))}</p>
            </div>
          </Link>
        ) : (
          <p className="text-sm font-semibold">Week of {formatDate(c.week_start)} – {formatDate(addDaysKey(c.week_start, 6))}</p>
        )}
        {flags.length > 0 && !c.coach_reply && <span className="shrink-0 rounded-full bg-warn-soft px-2.5 py-1 text-[11px] font-semibold text-warn">{flags.join(" · ")}</span>}
      </div>
      {legacy ? (
        <div className="mt-4 grid grid-cols-4 gap-2">
          <Metric label="Energy" value={<>{c.energy}<span className="text-mute">/5</span></>} warn={(c.energy ?? 5) <= 2} />
          <Metric label="Sleep" value={<>{c.sleep}<span className="text-mute">/5</span></>} warn={(c.sleep ?? 5) <= 2} />
          <Metric label="Mood" value={<>{c.mood}<span className="text-mute">/5</span></>} warn={(c.mood ?? 5) <= 2} />
          <Metric label="Weight" value={c.body_weight_kg} />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <Metric label="Steps / day" value={c.avg_daily_steps !== null ? formatSteps(c.avg_daily_steps) : null} warn={(c.avg_daily_steps ?? 99999) < 5000} />
          <Metric label="Protein days" value={c.protein_days !== null ? <>{c.protein_days}<span className="text-mute">/7</span></> : null} warn={(c.protein_days ?? 7) <= 2} />
          <Metric label="Water / day" value={c.water_litres !== null ? `${c.water_litres} L` : null} warn={(c.water_litres ?? 9) < 1.5} />
          <Metric label="Sessions" value={c.sessions_completed} warn={c.sessions_completed === 0} />
          <Metric label="Weight" value={c.body_weight_kg ? `${c.body_weight_kg} kg` : null} />
        </div>
      )}
      {c.goal_progress.length > 0 && (
        <ul className="mt-4 space-y-1 text-[14px]">
          {c.goal_progress.map((g, i) => g.member_goals && (
            <li key={i}><span className="text-mute">{g.member_goals.title}:</span> <span className="font-semibold">{g.value}{g.member_goals.unit ? ` ${g.member_goals.unit}` : ""}</span>{g.member_goals.target_value !== null && <span className="text-mute"> / {g.member_goals.target_value}</span>}</li>
          ))}
        </ul>
      )}
      {(c.wins || c.struggles) && (
        <div className="mt-4 space-y-1.5 text-[14px] leading-relaxed">
          {c.wins && <p><span className="font-medium">Wins: </span>{c.wins}</p>}
          {c.struggles && <p><span className="font-medium">Finding tough: </span>{c.struggles}</p>}
        </div>
      )}
      <div className="mt-5 border-t border-line pt-4">
        {c.coach_reply ? (
          <div className="flex gap-2.5 text-[14px]">
            <MessageSquareText className="mt-0.5 size-4 shrink-0 text-mute" />
            <div><p>{c.coach_reply}</p><p className="mt-1 text-[12px] text-mute">Replied {c.coach_replied_at ? formatDateTime(c.coach_replied_at) : ""}</p></div>
          </div>
        ) : <CheckInReplyForm checkInId={c.id} />}
      </div>
    </article>
  );
}

export const CHECK_IN_SELECT = "id, user_id, week_start, energy, sleep, mood, avg_daily_steps, protein_days, water_litres, sessions_completed, body_weight_kg, wins, struggles, coach_reply, coach_replied_at, created_at, profiles!check_ins_user_id_fkey(full_name, email), goal_progress(value, member_goals(title, unit, target_value))";
