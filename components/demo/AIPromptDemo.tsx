"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Badge, Button, Surface, Text } from "@cloudflare/kumo";
import {
  ArrowCounterClockwise,
  Check,
  Pause,
  Play,
  TerminalWindow,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getCurrentStage } from "@/lib/utils/cyberpunkTimeline";

const CyberpunkPreviewCanvas = dynamic(
  () =>
    import("./CyberpunkPreviewCanvas").then((m) => ({
      default: m.CyberpunkPreviewCanvas,
    })),
  { ssr: false }
);

const NEON_NOIR_PROMPTS = {
  "zh-CN": `请以「霓虹黑色电影」风格创建一个网页界面，融合赛博朋克和黑色电影美学。

设计特点：
• 深邃的黑色背景配合鲜艳的霓虹色彩（青色、品红、电光蓝）
• 高对比度的光影效果，模拟城市霓虹灯光
• 锐利的几何线条与发光边框
• 神秘而富有未来感的视觉氛围
• 模拟雨夜城市的视觉质感`,
  "en-US": `Create a webpage interface in "Neon Noir" style, blending cyberpunk and film noir aesthetics.

Design features:
• Deep black backgrounds with vivid neon colors (cyan, magenta, electric blue)
• High-contrast lighting effects simulating urban neon lights
• Sharp geometric lines with glowing borders
• Mysterious and futuristic visual atmosphere
• Simulated rainy night cityscape texture`,
};

const TYPING_DURATION_MS = 3500;
const GENERATION_DURATION_MS = 12000;
const FRAME_INTERVAL_MS = 50; // ~20fps: smooth visual progression with minimal main-thread work

export function AIPromptDemo() {
  const { t, language, urlLang } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const terminalRef = useRef<HTMLDivElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  const [charIndex, setCharIndex] = useState(0);
  const [totalProgress, setTotalProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [previewMounted, setPreviewMounted] = useState(false);

  const prevStageRef = useRef("");
  const elapsedRef = useRef(0);
  const lastScrolledCharsRef = useRef(0);

  const promptText = NEON_NOIR_PROMPTS[language];
  const isTypingDone = charIndex >= promptText.length;
  const isComplete = totalProgress >= 100;

  // Pause off-screen animation using contentvisibilityautostatechange + IntersectionObserver
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const handleVisibilityState = (event: Event) => {
      const skipped = (event as Event & { skipped?: boolean }).skipped;
      if (typeof skipped === "boolean") {
        setIsVisible(!skipped);
      }
    };

    el.addEventListener("contentvisibilityautostatechange", handleVisibilityState);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { rootMargin: "120px" }
    );
    observer.observe(el);

    return () => {
      el.removeEventListener(
        "contentvisibilityautostatechange",
        handleVisibilityState
      );
      observer.disconnect();
    };
  }, []);

  // Preload the lazy Cyberpunk preview chunk during idle time so it's ready before Phase 2
  useEffect(() => {
    const preload = () => {
      void import("./CyberpunkPreviewCanvas");
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preload, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(preload, 800);
    return () => window.clearTimeout(timer);
  }, []);

  // Single rAF-throttled animation loop (Phase 1 typing + Phase 2 generation)
  // Respects prefers-reduced-motion by jumping directly to the completed static state.
  useEffect(() => {
    if (!isVisible || isPaused || isComplete) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      const rafId = window.requestAnimationFrame(() => {
        elapsedRef.current = TYPING_DURATION_MS + GENERATION_DURATION_MS;
        setCharIndex(promptText.length);
        setTotalProgress(100);
        setPreviewMounted(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let rafId = 0;
    let lastTick = performance.now();
    let lastCommit = 0;

    const step = (now: number) => {
      const delta = Math.min(now - lastTick, 120);
      lastTick = now;
      elapsedRef.current += delta;

      const totalDuration = TYPING_DURATION_MS + GENERATION_DURATION_MS;
      const done = elapsedRef.current >= totalDuration;

      if (done || now - lastCommit >= FRAME_INTERVAL_MS) {
        lastCommit = now;
        const elapsed = Math.min(elapsedRef.current, totalDuration);

        if (elapsed <= TYPING_DURATION_MS) {
          const ratio = elapsed / TYPING_DURATION_MS;
          const nextChars = Math.min(
            promptText.length,
            Math.floor(ratio * promptText.length)
          );
          const nextProgress = ratio * 50;
          setCharIndex(nextChars);
          setTotalProgress(nextProgress);
          if (nextProgress >= 40) {
            setPreviewMounted(true);
          }
        } else {
          const genRatio =
            (elapsed - TYPING_DURATION_MS) / GENERATION_DURATION_MS;
          const nextProgress = Math.min(100, 50 + genRatio * 50);
          setCharIndex(promptText.length);
          setTotalProgress(nextProgress);
          setPreviewMounted(true);
        }
      }

      if (!done) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, isPaused, isComplete, promptText.length]);

  // Batch terminal auto-scroll cleanly inside rAF without per-character layout thrashing
  useEffect(() => {
    const el = terminalRef.current;
    if (!el) return;
    if (
      !isComplete &&
      charIndex - lastScrolledCharsRef.current < 8 &&
      charIndex !== promptText.length
    ) {
      return;
    }
    lastScrolledCharsRef.current = charIndex;
    const rafId = window.requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [charIndex, isComplete, promptText.length]);

  const actualProgress = useMemo(
    () => (totalProgress >= 50 ? ((totalProgress - 50) / 50) * 100 : 0),
    [totalProgress]
  );

  const currentStage = getCurrentStage(actualProgress);

  // Follow-along scroll inside the Cyberpunk preview container
  useEffect(() => {
    const container = previewScrollRef.current;
    if (!container || totalProgress < 50 || isPaused) return;

    if (totalProgress >= 100) {
      const tId = window.setTimeout(() => {
        container.scrollTo({ top: 0, behavior: "smooth" });
      }, 400);
      return () => window.clearTimeout(tId);
    }

    if (currentStage !== prevStageRef.current && currentStage !== "typing") {
      prevStageRef.current = currentStage;
      const tId = window.setTimeout(() => {
        const target = container.querySelector<HTMLElement>(
          `[data-stage="${currentStage}"]`
        );
        if (target) {
          const targetRect = target.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const relativeTop =
            targetRect.top - containerRect.top + container.scrollTop;
          container.scrollTo({
            top: Math.max(0, relativeTop - 20),
            behavior: "smooth",
          });
        }
      }, 180);
      return () => window.clearTimeout(tId);
    }
  }, [totalProgress, currentStage, isPaused]);

  const handleReplay = useCallback(() => {
    elapsedRef.current = 0;
    lastScrolledCharsRef.current = 0;
    prevStageRef.current = "";
    setIsPaused(false);
    setCharIndex(0);
    setTotalProgress(0);
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTop = 0;
    }
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const displayedText = promptText.slice(0, charIndex);

  return (
    <section ref={sectionRef} className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="primary">
            {urlLang === "zh" ? "实时演示" : "Live demo"}
          </Badge>
          <Text variant="secondary">
            {urlLang === "zh"
              ? "输入风格提示词，实时生成赛博朋克界面"
              : "Paste a style prompt and watch a cohesive UI materialize"}
          </Text>
        </div>
        <div className="flex items-center gap-2">
          {!isComplete && (
            <Button variant="secondary" size="sm" onClick={handleTogglePause}>
              {isPaused ? (
                <Play size={15} aria-hidden="true" />
              ) : (
                <Pause size={15} aria-hidden="true" />
              )}
              <span>
                {isPaused
                  ? urlLang === "zh"
                    ? "播放"
                    : "Play"
                  : urlLang === "zh"
                    ? "暂停"
                    : "Pause"}
              </span>
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleReplay}>
            <ArrowCounterClockwise size={15} aria-hidden="true" />
            <span>{urlLang === "zh" ? "重新演示" : "Replay demo"}</span>
          </Button>
        </div>
      </div>

      {/* Exact 30/70 split demo container */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-10 md:h-[600px]">
        {/* Left: AI Terminal (30%) */}
        <Surface className="isolated-preview flex h-[460px] flex-col overflow-hidden rounded-xl bg-[#0a0a0a] ring-1 ring-kumo-line md:col-span-3 md:h-full">
          <div className="flex items-center justify-between border-b border-emerald-500/30 bg-[#0f0f0f] px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-red-500" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-emerald-500" />
            </div>
            <span className="flex items-center gap-1.5 font-mono text-xs text-cyan-400">
              <TerminalWindow size={14} aria-hidden="true" />
              prompt.md
            </span>
          </div>

          <div
            ref={terminalRef}
            className="flex-1 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed text-[#00ff41]"
          >
            <pre className="mb-3 overflow-x-auto text-xs text-[#00ffff]">
{`  ▛███▜▌   ${t("aiDemo.version")}
▝▜█████▛▘  ${t("aiDemo.model")}
  ▘▘ ▝▝    ${t("aiDemo.workdir")}`}
            </pre>
            <div className="my-3 border-t border-[#00ff41]/30" />
            <div className="mb-2 text-xs font-medium text-[#00ffff]">
              {t("aiDemo.tryHint")}
            </div>
            <div className="my-3 border-t border-[#00ff41]/15" />

            <div className="whitespace-pre-wrap">
              {displayedText}
              <span
                aria-hidden="true"
                className={`ml-1 inline-block h-3.5 w-2 bg-[#00ff41] align-middle ${
                  isVisible && !isPaused ? "terminal-cursor-blink" : ""
                }`}
              />
            </div>

            {isTypingDone && !isComplete && (
              <div className="mt-4 text-xs font-medium text-[#00ffff]">
                ✻ {t("aiDemo.generatingMessage")} ({Math.round(actualProgress)}%)
              </div>
            )}

            {isComplete && (
              <div className="mt-4 space-y-1.5 text-xs">
                <div className="font-medium text-[#00ffff]">
                  ✻ {t("aiDemo.generatingMessage")}
                </div>
                <div className="flex items-center gap-1.5 font-medium text-[#00ff41]">
                  <Check size={14} weight="bold" aria-hidden="true" />
                  <span>{t("aiDemo.completeMessage")}</span>
                </div>
              </div>
            )}
          </div>
        </Surface>

        {/* Right: Cyberpunk Browser Preview (70%) */}
        <Surface className="isolated-preview flex h-[520px] flex-col overflow-hidden rounded-xl bg-kumo-base ring-1 ring-kumo-line md:col-span-7 md:h-full">
          <div className="flex items-center justify-between border-b border-kumo-line bg-kumo-elevated px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-red-400" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="rounded-md bg-kumo-control px-3 py-1 font-mono text-xs text-kumo-subtle ring-1 ring-kumo-line">
              https://neon-noir.preview.local
            </div>
            <Badge variant={isComplete ? "primary" : "secondary"}>
              {Math.round(totalProgress)}%
            </Badge>
          </div>

          <div className="relative flex-1 overflow-hidden bg-[#0a0a0a]">
            {/* Waiting overlay while typing */}
            <div
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-[#0b1020]"
              style={{
                opacity: totalProgress < 50 ? 1 : 0,
                transition: "opacity 0.4s ease-out",
                pointerEvents: totalProgress < 50 ? "auto" : "none",
              }}
            >
              <span className="font-mono text-xs text-cyan-400">
                {urlLang === "zh"
                  ? "正在解析设计风格提示词..."
                  : "Parsing style prompt tokens..."}
              </span>
            </div>

            {/* Live Cyberpunk preview stages — lazy-mounted to keep initial paint/hydration light */}
            <div
              ref={previewScrollRef}
              className="cyberpunk-container absolute inset-0 overflow-y-auto overflow-x-hidden"
              style={{
                opacity: totalProgress >= 50 ? 1 : 0,
                transition: "opacity 0.4s ease-out",
                pointerEvents: totalProgress >= 50 ? "auto" : "none",
              }}
            >
              {previewMounted && (
                <CyberpunkPreviewCanvas
                  progress={actualProgress}
                  paused={!isVisible || isPaused}
                />
              )}
            </div>
          </div>
        </Surface>
      </div>
    </section>
  );
}
