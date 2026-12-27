import type { Metadata } from "next";
import { HolidayForm } from "@/components/booking/holiday-form";

export const metadata: Metadata = { title: "Plan Your Holiday", description: "A short questionnaire that helps us suggest the right holiday." };

export default async function Page({ searchParams }: PageProps<"/holidays/plan">) {
  const { to } = await searchParams;
  return <HolidayForm to={typeof to === "string" ? to.trim().slice(0, 80) || undefined : undefined} />;
}
