import { Badge } from "@/components/ui/badge";

/** Churn-risk level badge: high / medium / low with the 0–100 score. */
export function RiskBadge({ level, score, showScore = true }: { level: string; score: number; showScore?: boolean }) {
  const tone = level === "high" ? "bad" : level === "medium" ? "warn" : "neutral";
  const label = level === "high" ? "High risk" : level === "medium" ? "Medium risk" : "Low risk";
  return <Badge tone={tone}>{label}{showScore ? ` · ${score}` : ""}</Badge>;
}
