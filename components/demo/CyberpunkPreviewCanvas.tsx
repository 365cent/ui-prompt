"use client";

import { memo } from "react";
import {
  CyberBackground,
  CyberGrid,
  CyberScanLine,
} from "@/components/cyberpunk/BackgroundLayers";
import { CyberNavbar } from "@/components/cyberpunk/CyberNavbar";
import { CyberHero } from "@/components/cyberpunk/CyberHero";
import {
  CyberCards,
  CyberFooter,
  CyberTerminal,
} from "@/components/cyberpunk/ContentSections";
import { GlobalStyles } from "@/components/cyberpunk/GlobalStyles";

interface CyberpunkPreviewCanvasProps {
  progress: number;
  paused?: boolean;
}

export const CyberpunkPreviewCanvas = memo(function CyberpunkPreviewCanvas({
  progress,
  paused = false,
}: CyberpunkPreviewCanvasProps) {
  return (
    <>
      <GlobalStyles />
      <div
        className={paused ? "cyber-paused" : undefined}
        style={{
          minHeight: "100%",
          paddingBottom: "2rem",
          backgroundColor: "#0a0a0a",
        }}
      >
        <CyberBackground progress={progress} />
        <CyberGrid progress={progress} />
        <CyberScanLine progress={progress} />
        <div className="content-layer">
          <CyberNavbar progress={progress} />
          <CyberHero progress={progress} />
          <CyberCards progress={progress} />
          <CyberTerminal progress={progress} />
          <CyberFooter progress={progress} />
        </div>
      </div>
    </>
  );
});
