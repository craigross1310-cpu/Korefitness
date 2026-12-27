import { TransferDetail } from "@/components/admin/transfers";

export default async function Page({ params }: PageProps<"/admin/transfers/[id]">) {
  return <TransferDetail id={(await params).id} />;
}
