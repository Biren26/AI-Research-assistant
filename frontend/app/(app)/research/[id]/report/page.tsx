import { ReportView } from "@/components/research/report-view";

export default async function ReportPage({ params }: PageProps<"/research/[id]/report">) {
  const { id } = await params;
  return <ReportView id={id} />;
}
