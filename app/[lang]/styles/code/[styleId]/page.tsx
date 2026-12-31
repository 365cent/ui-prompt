import { Suspense } from "react";
import { StyleCodeEditorClient } from "@/components/styles/StyleCodeEditorClient";
import { WorkspaceSkeleton } from "@/components/skeletons/PageSkeletons";
import {
  findServerStyleById,
  getServerStyleInitialContent,
} from "@/lib/data/serverCatalog";

async function StyleCodeEditorInner({
  params,
}: {
  params: Promise<{ lang: string; styleId: string }>;
}) {
  const { styleId } = await params;
  const initialFamily = findServerStyleById(styleId);
  const initialContent = initialFamily
    ? getServerStyleInitialContent(initialFamily, 0)
    : undefined;

  return (
    <StyleCodeEditorClient
      styleId={styleId}
      initialFamily={initialFamily}
      initialContent={initialContent}
    />
  );
}

export default function StyleCodeEditorPage({
  params,
}: {
  params: Promise<{ lang: string; styleId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <StyleCodeEditorInner params={params} />
    </Suspense>
  );
}
