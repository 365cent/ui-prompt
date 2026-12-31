"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@cloudflare/kumo";
import { detectPreferredUrlLang } from "@/lib/i18n/config";

export function LanguageRedirect({ targetSubPath = "" }: { targetSubPath?: string }) {
  const router = useRouter();

  useEffect(() => {
    const lang = detectPreferredUrlLang();
    const search = window.location.search || "";
    const normalized = targetSubPath
      ? targetSubPath.startsWith("/")
        ? targetSubPath
        : `/${targetSubPath}`
      : "";
    router.replace(`/${lang}${normalized}${search}`);
  }, [router, targetSubPath]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-kumo-canvas">
      <Loader />
    </div>
  );
}
