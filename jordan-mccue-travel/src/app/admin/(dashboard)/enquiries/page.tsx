import { EnquiryList } from "@/components/admin/enquiries";

export default async function Page({ searchParams }: PageProps<"/admin/enquiries">) {
  const { status } = await searchParams;
  const initial = typeof status === "string" ? status : "";
  return <EnquiryList key={initial} initialStatus={initial} />;
}
