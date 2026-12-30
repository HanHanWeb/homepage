"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { KubaiIconComponent } from "kubai-icons-react";
import { AtSign, Code, Component, GraduationCap } from "kubai-icons-react/line";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import Image from "next/image";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

import { GlassLayer, followGlass } from "@/components/liquid-glass/glass-layer";
import GradientASCII from "@/components/ui/gradient-ascii";
import {
  RotatingWords,
  type RotatingWordsChangeMeta,
  type RotatingWordsHandle,
} from "@/components/ui/rotating-words";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

const ROLE_ICONS = [GraduationCap, Code, Component, AtSign] as const;

const ICON_MASK =
  "linear-gradient(to bottom, transparent, #000 0.1em, #000 calc(100% - 0.1em), transparent)";
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.55, 0, 0.75, 0.2] as const;

const GRADIENT_COLORS = {
  light: ["#4f8ff7", "#e8f0ff", "#b4d0ff", "#7cb4fb"],
  dark: ["#12305f", "#2b7fff", "#a5d8ff", "#f6f8ff"],
} as const;

const BOTTOM_FADE_MASK = "linear-gradient(to bottom, black 65%, transparent 98%)";
const SIDE_FADE_MASK = {
  light: "linear-gradient(to right, rgb(0 0 0 / 0.3) 0%, rgb(0 0 0 / 0.65) 50%, black 100%)",
  dark: "linear-gradient(to right, transparent 0%, rgb(0 0 0 / 0.3) 50%, black 100%)",
} as const;

function RoleBadgeIcon({ icon: Icon }: { icon: KubaiIconComponent }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const startId = window.setTimeout(() => setPlaying(true), 220);
    const stopId = window.setTimeout(() => setPlaying(false), 1020);
    return () => {
      window.clearTimeout(startId);
      window.clearTimeout(stopId);
    };
  }, []);

  return (
    <Icon
      size="100%"
      color="currentColor"
      strokeWidth={2}
      trigger="none"
      hover={playing}
      focusable="false"
      className="pointer-events-none size-full select-none outline-none focus:outline-none"
    />
  );
}

function RolePill({
  words,
  glassKey,
  className,
  onWidthImpact,
}: {
  words: readonly string[];
  glassKey?: string;
  className?: string;
  onWidthImpact: (delta: number) => void;
}) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const hostRef = useRef<HTMLButtonElement>(null);
  const rotatingRef = useRef<RotatingWordsHandle>(null);
  const pressPosRef = useRef<{ x: number; y: number } | null>(null);
  const RoleIcon = ROLE_ICONS[roleIndex % ROLE_ICONS.length];

  const handleRoleChange = useCallback(
    (nextIndex: number, meta: RotatingWordsChangeMeta) => {
      setRoleIndex(nextIndex);
      const { delta } = meta;
      if (Math.abs(delta) < 2) return;

      onWidthImpact(delta);
      setPulseCount((count) => count + 1);
      if (hostRef.current) followGlass(hostRef.current);
    },
    [onWidthImpact],
  );

  return (
    <button
      ref={hostRef}
      type="button"
      data-glass-host=""
      onPointerDown={(event) => {
        pressPosRef.current = { x: event.clientX, y: event.clientY };
      }}
      onClick={(event) => {
        const down = pressPosRef.current;
        pressPosRef.current = null;
        if (event.detail !== 0 && down && Math.hypot(event.clientX - down.x, event.clientY - down.y) >= 8) {
          return;
        }
        rotatingRef.current?.next();
      }}
      className={cn(
        "inline-flex cursor-pointer items-center rounded-full border border-black/12 bg-black/[0.04] px-4 py-2 text-[26px] leading-[1.15] tracking-[0.02em] text-[#2b7fff] select-none outline-none backdrop-blur-md active:cursor-grabbing [&:focus-visible]:!outline-none sm:px-5 sm:py-2.5 sm:text-[32px] dark:border-white/15 dark:bg-white/[0.07] dark:text-[#3898ff]",
        className,
      )}
      style={{ fontWeight: 600 }}
    >
      {glassKey && (
        <GlassLayer
          key={glassKey}
          material="clear"
          surface="hybrid"
          live
          swell
          pull
          pulse={pulseCount}
          pulseHold={0.14}
        />
      )}
      <span
        className="inline-flex items-center gap-2 sm:gap-2.5"
        style={{ scale: "var(--glass-bend, 1)" }}
      >
        <span
          className="relative inline-flex size-[1.12em] shrink-0 items-center justify-center"
          style={{
            paddingTop: "0.14em",
            paddingBottom: "0.2em",
            marginTop: "-0.14em",
            marginBottom: "-0.2em",
            boxSizing: "content-box",
            WebkitMaskImage: ICON_MASK,
            maskImage: ICON_MASK,
          }}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={roleIndex}
              className="absolute inset-x-0 top-[0.14em] flex size-[1.12em] items-center justify-center will-change-transform"
              initial={{ y: "105%", opacity: 0 }}
              animate={{
                y: "0%",
                opacity: 1,
                transition: {
                  y: { duration: 0.56, ease: EASE_OUT, delay: 0.1 },
                  opacity: { duration: 0.28, ease: "linear", delay: 0.1 },
                },
              }}
              exit={{
                y: "-105%",
                opacity: 0,
                transition: {
                  y: { duration: 0.32, ease: EASE_IN },
                  opacity: { duration: 0.24, ease: "linear", delay: 0.04 },
                },
              }}
            >
              <RoleBadgeIcon icon={RoleIcon} />
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="inline-flex items-center">
          <RotatingWords ref={rotatingRef} words={words} interval={2200} onChange={handleRoleChange} />
        </span>
      </span>
    </button>
  );
}

export function Hero() {
  const { t, locale } = useLanguage();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isLight = resolvedTheme === "light";
  const sideMask = isLight ? SIDE_FADE_MASK.light : SIDE_FADE_MASK.dark;
  const [hanScope, animateHan] = useAnimate<HTMLSpanElement>();
  const impactTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (impactTimerRef.current !== null) window.clearTimeout(impactTimerRef.current);
    };
  }, []);

  const handleWidthImpact = useCallback(
    (delta: number) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (impactTimerRef.current !== null) window.clearTimeout(impactTimerRef.current);
      const strength = Math.min(1.6, Math.max(0.35, Math.abs(delta) / 34));
      const expanding = delta > 0;
      impactTimerRef.current = window.setTimeout(() => {
        impactTimerRef.current = null;
        const el = hanScope.current;
        if (!el) return;
        void animateHan(
          el,
          expanding
            ? { y: [0, 3.2 * strength, -1.1 * strength, 0.3 * strength, 0], x: [0, 1.5 * strength, -0.5 * strength, 0] }
            : { y: [0, -2.4 * strength, 0.8 * strength, 0], x: [0, -1 * strength, 0.3 * strength, 0] },
          { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
        );
      }, expanding ? 55 : 130);
    },
    [animateHan, hanScope],
  );

  return (
    <section id="intro" className="relative flex min-h-dvh flex-col justify-end pt-28 pb-12 sm:pt-32 sm:pb-16">
      {/* 用 mask-image 直接对背景做渐隐，避免深色非纯黑背景上叠同色渐变产生 8-bit 竖向色阶带。 */}
      <div
        className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden"
        style={{ maskImage: BOTTOM_FADE_MASK, WebkitMaskImage: BOTTOM_FADE_MASK }}
      >
        {mounted && resolvedTheme && (
          <div className="size-full" style={{ maskImage: sideMask, WebkitMaskImage: sideMask }}>
            <GradientASCII
              colors={isLight ? [...GRADIENT_COLORS.light] : [...GRADIENT_COLORS.dark]}
              shape="horizon"
              lightMode={isLight}
              // 暂时隐藏 ASCII 字符、字符光晕与噪点，保留背景渐变流动；恢复时删掉下面四行即可。
              density={0}
              glyphOpacity={0}
              glow={0}
              grain={0}
            />
          </div>
        )}
      </div>
      <div className="relative z-10 flex w-full flex-col items-start text-left">
        <div className="flex w-full min-w-0 max-w-xl flex-col items-start text-left">
          <div className="relative z-10">
            <RolePill
              key={locale}
              glassKey={mounted && resolvedTheme ? resolvedTheme : undefined}
              words={t.hero.roles}
              className={locale === "zh" ? "font-sans" : "font-serif-sc"}
              onWidthImpact={handleWidthImpact}
            />
          </div>

          <h1
            className={cn(
              "relative z-20 mt-4 flex w-full items-center gap-3 text-[52px] leading-none tracking-[0.04em] text-foreground",
              locale === "zh" ? "font-sans" : "font-serif-sc",
            )}
            style={{ fontWeight: 600 }}
          >
            <Image
              src="/1f44b.png"
              alt=""
              aria-hidden
              width={46}
              height={46}
              priority
              className="size-[46px] shrink-0 select-none object-contain"
            />
            <motion.span ref={hanScope} className="inline-block will-change-transform">
              {t.hero.title}
            </motion.span>
          </h1>
        </div>
      </div>
    </section>
  );
}
