import { Editor } from "@/components/admin/catalog/Editor";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Editor slug={(await params).slug} />;
}
