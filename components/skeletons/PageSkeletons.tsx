import { LayerCard, Surface } from "@cloudflare/kumo";

function SkeletonBar({ className = "h-4 w-32" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton rounded-md bg-kumo-fill ${className}`}
    />
  );
}

export function PageShellSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-kumo-canvas">
      <div className="sticky top-0 z-40 h-16 border-b border-kumo-line bg-kumo-base">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <SkeletonBar className="size-8 rounded-lg" />
            <SkeletonBar className="h-5 w-36" />
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <SkeletonBar className="h-8 w-16" />
            <SkeletonBar className="h-8 w-16" />
            <SkeletonBar className="h-8 w-24" />
            <SkeletonBar className="h-8 w-16" />
          </div>
          <div className="flex items-center gap-2">
            <SkeletonBar className="h-8 w-24" />
            <SkeletonBar className="h-8 w-14" />
            <SkeletonBar className="size-8" />
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <StylesGallerySkeleton />
      </div>
    </div>
  );
}

export function StylesGallerySkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="grid gap-2">
        <SkeletonBar className="h-8 w-48" />
        <SkeletonBar className="h-4 w-80 max-w-full" />
      </div>

      <Surface className="flex flex-col gap-4 rounded-xl bg-kumo-base px-5 py-4 ring-1 ring-kumo-line">
        <div className="flex flex-col gap-3 sm:flex-row">
          <SkeletonBar className="h-9 flex-1" />
          <SkeletonBar className="h-9 w-28" />
        </div>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBar key={i} className="h-8 w-20" />
          ))}
        </div>
      </Surface>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <LayerCard key={i} className="flex flex-col gap-4 px-5 py-4">
            <SkeletonBar className="h-52 w-full rounded-lg" />
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <SkeletonBar className="h-5 w-36" />
                <SkeletonBar className="h-5 w-16" />
              </div>
              <SkeletonBar className="h-4 w-full" />
              <SkeletonBar className="h-4 w-4/5" />
            </div>
            <div className="flex gap-2 border-t border-kumo-line pt-3">
              <SkeletonBar className="h-8 w-20" />
              <SkeletonBar className="h-8 w-16" />
              <SkeletonBar className="h-8 w-20" />
            </div>
          </LayerCard>
        ))}
      </div>
    </div>
  );
}

export function ComponentsGallerySkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="grid gap-2">
        <SkeletonBar className="h-8 w-44" />
        <SkeletonBar className="h-4 w-72 max-w-full" />
      </div>

      <Surface className="flex flex-col gap-4 rounded-xl bg-kumo-base px-5 py-4 ring-1 ring-kumo-line">
        <SkeletonBar className="h-9 w-full" />
        <div className="flex gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBar key={i} className="h-7 w-24" />
          ))}
        </div>
      </Surface>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <LayerCard key={i} className="flex flex-col gap-4 px-5 py-4">
            <SkeletonBar className="h-52 w-full rounded-lg" />
            <div className="grid gap-2">
              <SkeletonBar className="h-5 w-40" />
              <SkeletonBar className="h-4 w-full" />
            </div>
            <div className="flex items-center justify-between border-t border-kumo-line pt-3">
              <SkeletonBar className="h-5 w-20" />
              <SkeletonBar className="h-8 w-24" />
            </div>
          </LayerCard>
        ))}
      </div>
    </div>
  );
}

export function ComponentDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <SkeletonBar className="h-5 w-64" />
      <div className="grid gap-2">
        <SkeletonBar className="h-8 w-56" />
        <SkeletonBar className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <LayerCard key={i} className="flex flex-col gap-4 px-5 py-4">
            <SkeletonBar className="h-64 w-full rounded-lg" />
            <SkeletonBar className="h-5 w-36" />
            <div className="flex gap-2 border-t border-kumo-line pt-3">
              <SkeletonBar className="h-8 w-24" />
              <SkeletonBar className="h-8 w-20" />
              <SkeletonBar className="h-8 w-20" />
            </div>
          </LayerCard>
        ))}
      </div>
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <div className="flex h-screen flex-col bg-kumo-canvas" aria-busy="true">
      <div className="flex h-14 items-center justify-between border-b border-kumo-line bg-kumo-base px-4">
        <div className="flex items-center gap-3">
          <SkeletonBar className="h-8 w-24" />
          <SkeletonBar className="h-5 w-40" />
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBar className="h-8 w-28" />
          <SkeletonBar className="h-8 w-24" />
          <SkeletonBar className="h-8 w-24" />
        </div>
      </div>
      <div className="flex-1 p-3">
        <SkeletonBar className="h-full w-full rounded-lg" />
      </div>
    </div>
  );
}
