import { TransferList } from "@/components/admin/transfers";

export default async function Page({ searchParams }: PageProps<"/admin/transfers">) {
  const { status } = await searchParams;
  const initial = typeof status === "string" ? status : "";
  return <TransferList key={initial} initialStatus={initial} />;
}
