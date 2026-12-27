import { EnquiryDetail } from "@/components/admin/enquiries";

export default async function Page({ params }: PageProps<"/admin/enquiries/[id]">) {
  return <EnquiryDetail id={(await params).id} />;
}
