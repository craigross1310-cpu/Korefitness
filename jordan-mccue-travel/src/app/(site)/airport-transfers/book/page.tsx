import type { Metadata } from "next";
import { TransferForm } from "@/components/booking/transfer-form";
import { journeyTypes } from "@/lib/options";

export const metadata: Metadata = { title: "Book Your Journey", description: "Choose a date and time and send your transfer or chauffeur request." };

export default async function Page({ searchParams }: PageProps<"/airport-transfers/book">) {
  const { type } = await searchParams;
  return <TransferForm type={journeyTypes.find((j) => j.value === type)?.value} />;
}
