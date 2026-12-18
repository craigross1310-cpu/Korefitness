"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import type { BiomarkerCategory } from "@/content/blood";
import { cn } from "@/lib/cn";

export function BiomarkerExplorer({ categories }: { categories: BiomarkerCategory[] }) {
  const [activeId, setActiveId] = useState(categories[0].id);
  const [query, setQuery] = useState("");
  const [openMarker, setOpenMarker] = useState<string | null>(null);
  const baseId = useId();

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return null;
    return categories
      .map((c) => ({ ...c, markers: c.markers.filter((m) => m.name.toLowerCase().includes(q)) }))
      .filter((c) => c.markers.length > 0);
  }, [categories, q]);

  const active = categories.find((c) => c.id === activeId)!;
  const shown = results ?? [active];
  const matchCount = results?.reduce((n, c) => n + c.markers.length, 0) ?? 0;

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % categories.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + categories.length) % categories.length;
    else return;
    e.preventDefault();
    setActiveId(categories[next].id);
    setOpenMarker(null);
    document.getElementById(`${baseId}-tab-${categories[next].id}`)?.focus();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Category list */}
      <div className="min-w-0 lg:col-span-4">
        <label className="relative block">
          <span className="sr-only">Search biomarkers</span>
          <Search className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-white/40" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpenMarker(null);
            }}
            placeholder="Search a biomarker, e.g. Ferritin"
            className="w-full rounded-full border border-white/15 bg-white/5 py-4 pr-12 pl-12 text-sm text-white placeholder:text-white/35 focus:border-blood focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-4 grid size-7 -translate-y-1/2 place-items-center rounded-full text-white/50 hover:bg-white/10 hover:text-white"
              aria-label="Clear search"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </label>

        <div
          role="tablist"
          aria-label="Biomarker categories"
          aria-orientation="vertical"
          className={cn(
            "-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0",
            results && "opacity-40",
          )}
        >
          {categories.map((c, i) => {
            const selected = !results && c.id === activeId;
            return (
              <button
                key={c.id}
                id={`${baseId}-tab-${c.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected || (results && i === 0) ? 0 : -1}
                onKeyDown={(e) => onTabKey(e, i)}
                onClick={() => {
                  setActiveId(c.id);
                  setQuery("");
                  setOpenMarker(null);
                }}
                className={cn(
                  "group flex shrink-0 items-center justify-between gap-6 rounded-2xl px-5 py-4 text-left transition-all duration-300",
                  selected ? "bg-blood text-white" : "bg-white/[0.03] text-white/70 hover:bg-white/[0.07] hover:text-white",
                )}
              >
                <span className="text-sm font-semibold whitespace-nowrap">{c.name}</span>
                <span
                  className={cn(
                    "display text-2xl tabular-nums",
                    selected ? "text-white" : "text-white/35 group-hover:text-white/60",
                  )}
                >
                  {String(c.count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel */}
      <div
        id={`${baseId}-panel`}
        role={results ? "region" : "tabpanel"}
        aria-labelledby={results ? undefined : `${baseId}-tab-${active.id}`}
        aria-label={results ? "Search results" : undefined}
        aria-live="polite"
        className="min-h-[32rem] min-w-0 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6 sm:p-10 lg:col-span-8"
      >
        {results && results.length === 0 && (
          <p className="py-16 text-center text-white/60">
            No biomarker matching &ldquo;{query}&rdquo; is listed in this panel.
          </p>
        )}
        {results && results.length > 0 && (
          <p className="mb-8 text-sm text-white/50">
            {matchCount} match{matchCount === 1 ? "" : "es"} for &ldquo;{query}&rdquo;
          </p>
        )}

        {shown.map((cat) => (
          <div key={cat.id} className="mb-10 last:mb-0">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="eyebrow text-blood">{cat.count} marker{cat.count === 1 ? "" : "s"}</p>
                <h3 className="display mt-3 text-5xl text-white lg:text-6xl">{cat.name}</h3>
              </div>
              {!results && <p className="max-w-xs text-sm leading-relaxed text-white/55">{cat.overview}</p>}
            </div>

            <ul className="mt-2 grid gap-x-8 md:grid-cols-2">
              {cat.markers.map((m, i) => {
                const key = `${cat.id}-${i}`;
                const open = openMarker === key;
                return (
                  <li key={key} className="border-b border-white/[0.07]">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`${baseId}-m-${key}`}
                      onClick={() => setOpenMarker(open ? null : key)}
                      className="group flex w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 shrink-0 rounded-full transition-all",
                            open ? "scale-150 bg-blood" : "bg-blood/60 group-hover:bg-blood",
                          )}
                        />
                        <span className={cn("text-[0.95rem] transition-colors", open ? "text-white" : "text-white/80 group-hover:text-white")}>
                          {m.name}
                        </span>
                      </span>
                      <ChevronDown
                        className={cn("size-4 shrink-0 text-white/40 transition-transform duration-300", open && "rotate-180 text-white")}
                        aria-hidden
                      />
                    </button>
                    <div
                      id={`${baseId}-m-${key}`}
                      className={cn(
                        "grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)]",
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                      )}
                    >
                      <div className="overflow-hidden" aria-hidden={!open}>
                        <p className="pb-5 pl-[1.125rem] text-sm leading-relaxed text-white/60">{m.about}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
