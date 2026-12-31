import { Suspense } from "react";
import { StylePreviewClient } from "@/components/styles/StylePreviewClient";
import { WorkspaceSkeleton } from "@/components/skeletons/PageSkeletons";
import {
  findServerStyleById,
  getServerStyleInitialContent,
} from "@/lib/data/serverCatalog";

async function StylePreviewInner({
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
    <StylePreviewClient
      styleId={styleId}
      initialFamily={initialFamily}
      initialContent={initialContent}
    />
  );
}

export default function StylePreviewPage({
  params,
}: {
  params: Promise<{ lang: string; styleId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <StylePreviewInner params={params} />
    </Suspense>
  );
}
