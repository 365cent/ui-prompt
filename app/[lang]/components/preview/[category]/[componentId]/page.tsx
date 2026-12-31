import { Suspense } from "react";
import { ComponentPreviewClient } from "@/components/components-gallery/ComponentPreviewClient";
import { WorkspaceSkeleton } from "@/components/skeletons/PageSkeletons";
import {
  findServerComponent,
  getServerComponentVariantContent,
} from "@/lib/data/serverCatalog";

async function ComponentPreviewInner({
  params,
}: {
  params: Promise<{ lang: string; category: string; componentId: string }>;
}) {
  const { category, componentId } = await params;
  const { component } = findServerComponent(category, componentId);
  const initialContent = component
    ? getServerComponentVariantContent(category, componentId, 0)
    : undefined;

  return (
    <ComponentPreviewClient
      category={category}
      componentId={componentId}
      initialComponent={component}
      initialContent={initialContent}
    />
  );
}

export default function ComponentPreviewPage({
  params,
}: {
  params: Promise<{ lang: string; category: string; componentId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <ComponentPreviewInner params={params} />
    </Suspense>
  );
}
