import type { Metadata } from "next";
import { AboutPageClient } from "@/components/about/AboutPageClient";

export const metadata: Metadata = {
  title: "About & Attribution",
  description:
    "About UI Design Prompt — Copyright, original author credentials (TonnyWong1052 / uiprompt.site), and design philosophy.",
  alternates: {
    languages: {
      en: "/en/about",
      zh: "/zh/about",
    },
  },
};

export default function AboutPage() {
  return <AboutPageClient />;
}
