"use client";

import type { ReactNode } from "react";
import { TooltipProvider } from "@cloudflare/kumo";
import { Toaster } from "sonner";
import { ThemeProvider, useTheme } from "./ThemeProvider";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme}
      position="bottom-right"
      richColors
      closeButton
    />
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        {children}
        <ThemedToaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}
