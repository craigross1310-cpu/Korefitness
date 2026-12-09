import type { Metadata } from "next";
import { Flame, MessageSquareText, Target } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { requireFeature } from "@/lib/tier";
import { getProgress, goalPercent } from "@/lib/data/progress";
import { formatDate, addDaysKey } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CheckInForm, CheckInSummary, GoalActions, NewGoalButton } from "./progress-ui";
import { WeightTrend } from "@/components/member/weight-trend";

export const metadata: Metadata = { title: "Progress" };

const CATEGORY: Record<string, string> = { strength: "Strength", fitness: "Fitness", body: "Body", habit: "Habit", other: "Goal" };

export default async function ProgressPage() {
  requireFeature("goals");
  const profile = await requireProfile("/progress");
  const p = await getProgress(profile.id);
  const active = p.goals.filter((g) => g.status === "active");
  const achieved = p.goals.filter((g) => g.status === "achieved");
  const history = p.checkIns.filter((c) => c.week_start !== p.thisWeekStart);
  const weights = [...p.checkIns].reverse().filter((c) => c.body_weight_kg !== null).map((c) => ({ week: c.week_start, kg: Number(c.body_weight_kg) }));

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader eyebrow="Progress" title="Your progress" description="Set goals, check in each week and hear back from your coach." action={<NewGoalButton />} />

      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-charcoal p-4 text-white sm:p-5">
          <Flame className="size-5 text-white/60" />
          <p className="mt-3 tabular font-display text-3xl font-semibold">{p.streakWeeks}</p>
          <p className="text-[12px] text-white/60">week{p.streakWeeks === 1 ? "" : "s"} in a row</p>
        </div>
        <div className="rounded-3xl bg-white p-4 ring-1 ring-line sm:p-5">
          <p className="eyebrow">This month</p>
          <p className="mt-3 tabular font-display text-3xl font-semibold">{p.classesThisMonth}</p>
          <p className="text-[12px] text-mute">classes</p>
        </div>
        <div className="rounded-3xl bg-white p-4 ring-1 ring-line sm:p-5">
          <p className="eyebrow">Goals</p>
          <p className="mt-3 tabular font-display text-3xl font-semibold">{active.length}</p>
          <p className="text-[12px] text-mute">{achieved.length} achieved</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Card id="check-in">
          <CardHeader
            title="This week's check-in"
            description={`Week of ${formatDate(p.thisWeekStart)} — takes a minute. Your coach reads every one.`}
          />
          <CardBody>
            {p.thisWeekCheckIn && p.thisWeekCheckIn.coach_reply
              ? <CheckInSummary checkIn={p.thisWeekCheckIn} goals={p.goals} />
              : <CheckInForm goals={active} existing={p.thisWeekCheckIn} />}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Goals" description="Update them in your weekly check-in." />
            <CardBody className="pt-3">
              {active.length === 0 && achieved.length === 0 ? (
                <EmptyState icon={Target} title="No goals yet" description="Strength, consistency, body composition — pick one or two to work towards." action={<NewGoalButton variant="primary" />} className="border-0 bg-transparent py-6" />
              ) : (
                <ul className="divide-y divide-line">
                  {[...active, ...achieved].map((g) => {
                    const pct = goalPercent(g);
                    return (
                      <li key={g.id} className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-mute">{CATEGORY[g.category] ?? "Goal"}{g.target_date ? ` · by ${formatDate(g.target_date)}` : ""}</p>
                            <p className="mt-0.5 font-semibold">{g.title}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {g.status === "achieved" ? <Badge tone="ok">Achieved</Badge> : null}
                            <GoalActions goal={g} />
                          </div>
                        </div>
                        {g.target_value !== null && (
                          <>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-bone" role="progressbar" aria-valuenow={pct ?? 0} aria-valuemin={0} aria-valuemax={100} aria-label={`${g.title} progress`}>
                              <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${pct ?? 0}%` }} />
                            </div>
                            <p className="mt-1.5 flex justify-between text-[12px] text-mute">
                              <span className="tabular">Now <span className="font-semibold text-ink">{g.current_value ?? g.start_value}{g.unit ? ` ${g.unit}` : ""}</span></span>
                              <span className="tabular">Target {g.target_value}{g.unit ? ` ${g.unit}` : ""}</span>
                            </p>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>

          {weights.length >= 2 && (
            <Card>
              <CardHeader title="Body weight" description="From your check-ins" />
              <CardBody className="pt-4"><WeightTrend points={weights} /></CardBody>
            </Card>
          )}
        </div>
      </div>

      <Card>
        <CardHeader title="Past check-ins" description="Your notes and your coach's replies." />
        <CardBody className="pt-3">
          {history.length ? (
            <ul className="space-y-4">
              {history.map((c) => (
                <li key={c.id} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">Week of {formatDate(c.week_start)} – {formatDate(addDaysKey(c.week_start, 6))}</p>
                    <p className="tabular text-[12px] text-mute">Energy {c.energy}/5 · Sleep {c.sleep}/5 · Mood {c.mood}/5{c.body_weight_kg ? ` · ${c.body_weight_kg} kg` : ""}</p>
                  </div>
                  {c.wins && <p className="mt-2 text-[14px]"><span className="text-mute">Wins: </span>{c.wins}</p>}
                  {c.struggles && <p className="mt-1 text-[14px]"><span className="text-mute">Tough: </span>{c.struggles}</p>}
                  {c.coach_reply ? (
                    <div className="mt-3 flex gap-2.5 rounded-xl bg-white p-3 ring-1 ring-line">
                      <MessageSquareText className="mt-0.5 size-4 shrink-0 text-mute" />
                      <p className="text-[14px]"><span className="font-semibold">Coach: </span>{c.coach_reply}</p>
                    </div>
                  ) : <p className="mt-3 text-[12px] text-mute">Waiting for your coach's reply.</p>}
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-center text-sm text-mute">Your past check-ins will appear here.</p>}
        </CardBody>
      </Card>
    </div>
  );
}
