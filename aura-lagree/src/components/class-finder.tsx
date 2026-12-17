"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { classBySlug } from "@/data/classes";
import { sessions } from "@/data/timetable";
import { cn } from "@/lib/cn";

const experience = [
  { id: "new", label: "Never tried it" },
  { id: "some", label: "A few classes" },
  { id: "regular", label: "I'm a regular" },
] as const;

const focus = [
  { id: "all", label: "Everything" },
  { id: "lower", label: "Glutes & legs" },
  { id: "upper", label: "Arms & core" },
] as const;

type Exp = (typeof experience)[number]["id"];
type Focus = (typeof focus)[number]["id"];

function recommend(exp: Exp, f: Focus) {
  if (exp === "new") return { slug: "foundations", why: "Every first-timer starts with Foundations: slower transitions, machine setup and plenty of guidance. The studio recommends at least one before any other class." };
  if (f === "lower") return { slug: "abs-and-glutes", why: "Classic Lagree with the focus on glutes, quads and hamstrings, plus centre abs and obliques. The ultimate glute burner." };
  if (f === "upper") return { slug: "arms-and-abs", why: "The same slow, continuous method with the emphasis shifted to arms and core." };
  return { slug: "full-body", why: "The classic Lagree class: every muscle group, core engaged throughout, in 45 minutes." };
}

/** Two quick questions → one recommended class, with how often it runs on the published timetable. */
export function ClassFinder() {
  const [exp, setExp] = useState<Exp>("new");
  const [f, setF] = useState<Focus>("all");
  const rec = recommend(exp, f);
  const cls = classBySlug(rec.slug)!;
  const perWeek = sessions.filter((s) => s.classSlug === cls.slug).length;

  return (
    <div className="grid overflow-hidden bg-ivory text-ink lg:grid-cols-12">
      <div className="p-7 md:p-12 lg:col-span-6">
        <fieldset>
          <legend className="eyebrow text-ink/50">01 · Your Lagree experience</legend>
          <div className="mt-5 flex flex-wrap gap-2">
            {experience.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={exp === o.id}
                onClick={() => setExp(o.id)}
                className={cn(
                  "h-12 rounded-full border px-5 text-[15px] transition-all duration-500",
                  exp === o.id ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink/60",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-10">
          <legend className="eyebrow text-ink/50">02 · What do you want to feel?</legend>
          <div className="mt-5 flex flex-wrap gap-2">
            {focus.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={f === o.id}
                onClick={() => setF(o.id)}
                className={cn(
                  "h-12 rounded-full border px-5 text-[15px] transition-all duration-500",
                  f === o.id ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink/60",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-12 border-t border-ink/10 pt-8" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={cls.slug + exp}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="eyebrow text-umber">Your class</p>
              <p className="display mt-3 text-4xl md:text-5xl">{cls.name}</p>
              <p className="mt-5 max-w-md leading-relaxed text-ink/70">{rec.why}</p>
              {exp === "new" && f !== "all" && (
                <p className="mt-3 max-w-md text-sm text-ink/50">
                  Once you&apos;ve found your feet, {f === "lower" ? "Abs & Glutes" : "Arms & Abs"} is the one for you.
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link href={`#${cls.slug}`} className="group inline-flex items-center gap-2 eyebrow">
                  Read more <ArrowRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link href={`/timetable?class=${cls.slug}#schedule`} className="group inline-flex items-center gap-2 eyebrow text-umber">
                  {perWeek} {perWeek === 1 ? "class" : "classes"} on the timetable
                  <ArrowRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="relative min-h-[320px] lg:col-span-6">
        <AnimatePresence initial={false}>
          <motion.div
            key={cls.image}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image src={cls.image} alt={cls.imageAlt} fill sizes="(min-width:1024px) 50vw, 100vw" quality={70} className="object-cover" />
          </motion.div>
        </AnimatePresence>
        <span className="absolute left-6 top-6 bg-ink/70 px-3 py-2 eyebrow text-ivory backdrop-blur">{cls.level}</span>
      </div>
    </div>
  );
}
