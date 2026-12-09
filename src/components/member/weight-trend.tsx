import { formatDate } from "@/lib/format";

/** Minimal single-series line: body weight across check-ins. Latest value labelled directly. */
export function WeightTrend({ points }: { points: { week: string; kg: number }[] }) {
  const W = 320, H = 110, P = { t: 14, r: 44, b: 22, l: 6 };
  const ys = points.map((p) => p.kg);
  const min = Math.floor(Math.min(...ys) - 0.5), max = Math.ceil(Math.max(...ys) + 0.5);
  const x = (i: number) => P.l + (i / Math.max(points.length - 1, 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - min) / (max - min || 1)) * (H - P.t - P.b);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.kg).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const change = last.kg - points[0].kg;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Body weight from ${points[0].kg} kg to ${last.kg} kg`}>
        {[min, max].map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="#e7e2da" strokeWidth="1" />
            <text x={W - P.r + 6} y={y(v) + 3.5} fontSize="10" fill="#9a958d">{v}</text>
          </g>
        ))}
        <path d={d} fill="none" stroke="#111111" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={p.week} cx={x(i)} cy={y(p.kg)} r={i === points.length - 1 ? 4 : 2.5} fill={i === points.length - 1 ? "#111111" : "#ffffff"} stroke="#111111" strokeWidth="1.5">
            <title>{`${formatDate(p.week)}: ${p.kg} kg`}</title>
          </circle>
        ))}
        <text x={x(points.length - 1)} y={y(last.kg) - 9} fontSize="11" fontWeight="600" textAnchor="end" fill="#111111">{last.kg} kg</text>
        <text x={P.l} y={H - 4} fontSize="10" fill="#9a958d">{formatDate(points[0].week)}</text>
        <text x={W - P.r} y={H - 4} fontSize="10" fill="#9a958d" textAnchor="end">{formatDate(last.week)}</text>
      </svg>
      <figcaption className="mt-1 text-[12px] text-mute">
        {change === 0 ? "No change" : `${change > 0 ? "+" : "−"}${Math.abs(change).toFixed(1)} kg`} since {formatDate(points[0].week)}
      </figcaption>
    </figure>
  );
}
