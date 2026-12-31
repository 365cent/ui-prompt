"use client";

import { useEffect, useRef, useState } from "react";
import { buildPreviewDocument } from "@/lib/data/catalogClient";
import type { Language } from "@/lib/data/types";

interface LazyIframePreviewProps {
  title: string;
  language: Language;
  loadContent: () => Promise<{ html: string; css: string }>;
  heightClass?: string;
  eager?: boolean;
}

export function LazyIframePreview({
  title,
  language,
  loadContent,
  heightClass = "h-52",
  eager = false,
}: LazyIframePreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(eager);
  const [srcDoc, setSrcDoc] = useState<string>("");
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [paintedKey, setPaintedKey] = useState<string>("");

  const requestKey = `${title}::${language}`;
  const isFetching = shouldLoad && loadedKey !== requestKey;
  const isIframePainted = Boolean(srcDoc) && paintedKey === requestKey;
  const showSkeleton = !shouldLoad || isFetching || (Boolean(srcDoc) && !isIframePainted);

  useEffect(() => {
    if (shouldLoad) return;
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  useEffect(() => {
    if (!shouldLoad) return;
    let active = true;
    loadContent()
      .then(({ html, css }) => {
        if (!active) return;
        if (!html && !css) {
          setSrcDoc("");
          setLoadedKey(requestKey);
          setPaintedKey(requestKey);
          return;
        }
        const doc = buildPreviewDocument({
          html,
          css,
          title,
          language,
          isMiniCard: true,
        });
        setSrcDoc(doc);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (active) {
          setLoadedKey(requestKey);
          setPaintedKey(requestKey);
        }
      });
    return () => {
      active = false;
    };
  }, [shouldLoad, title, language, loadContent, requestKey]);

  return (
    <div
      ref={containerRef}
      aria-busy={showSkeleton}
      className={`isolated-preview relative w-full overflow-hidden rounded-lg bg-kumo-recessed ring-1 ring-kumo-line ${heightClass}`}
    >
      {/* Kumo shimmer skeleton overlay until iframe finishes painting */}
      {showSkeleton && (
        <div
          aria-hidden="true"
          className="skeleton pointer-events-none absolute inset-0 z-10 flex flex-col justify-between bg-kumo-recessed p-4"
        >
          <div className="flex items-center justify-between">
            <div className="h-3 w-2/5 rounded bg-kumo-fill" />
            <div className="flex gap-1">
              <div className="size-2 rounded-full bg-kumo-fill" />
              <div className="size-2 rounded-full bg-kumo-fill" />
              <div className="size-2 rounded-full bg-kumo-fill" />
            </div>
          </div>
          <div className="grid gap-2">
            <div className="h-3 w-full rounded bg-kumo-fill" />
            <div className="h-3 w-4/5 rounded bg-kumo-fill" />
            <div className="h-3 w-3/5 rounded bg-kumo-fill" />
          </div>
          <div className="flex gap-2">
            <div className="h-6 w-16 rounded-md bg-kumo-fill" />
            <div className="h-6 w-14 rounded-md bg-kumo-fill" />
          </div>
        </div>
      )}

      {srcDoc ? (
        <iframe
          key={requestKey}
          title={title}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-same-origin"
          loading={eager ? "eager" : "lazy"}
          onLoad={() => setPaintedKey(requestKey)}
          className={`h-full w-full border-0 bg-white transition-opacity duration-200 motion-reduce:transition-none ${
            isIframePainted ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : !isFetching && shouldLoad ? (
        <div className="flex h-full items-center justify-center text-sm text-kumo-subtle">
          {title}
        </div>
      ) : null}
    </div>
  );
}
