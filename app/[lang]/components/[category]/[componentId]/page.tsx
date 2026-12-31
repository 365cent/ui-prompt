import { Suspense } from "react";
import { MainShell } from "@/components/layout/MainShell";
import { ComponentDetailClient } from "@/components/components-gallery/ComponentDetailClient";
import { ComponentDetailSkeleton } from "@/components/skeletons/PageSkeletons";
import { findServerComponent } from "@/lib/data/serverCatalog";

async function ComponentDetailInner({
  params,
}: {
  params: Promise<{ lang: string; category: string; componentId: string }>;
}) {
  const { category, componentId } = await params;
  const { component, categoryName } = findServerComponent(category, componentId);

  return (
    <ComponentDetailClient
      category={category}
      componentId={componentId}
      initialComponent={component}
      initialCategoryName={categoryName}
    />
  );
}

export default function ComponentDetailPage({
  params,
}: {
  params: Promise<{ lang: string; category: string; componentId: string }>;
}) {
  return (
    <MainShell>
      <Suspense fallback={<ComponentDetailSkeleton />}>
        <ComponentDetailInner params={params} />
      </Suspense>
    </MainShell>
  );
}
