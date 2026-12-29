import { ResearchWorkspace } from "@/components/research/research-workspace";

export default async function ResearchPage({ params }: PageProps<"/research/[id]">) {
  const { id } = await params;
  return <ResearchWorkspace id={id} />;
}
