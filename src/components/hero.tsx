"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

import GradientASCII from "@/components/ui/gradient-ascii";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import TechText from "@/components/ui/tech-text";
import { useLanguage } from "@/components/language-provider";
import { scrollBehavior } from "@/lib/utils";

const GRADIENT_COLORS = {
  light: ["#4f8ff7", "#e8f0ff", "#b4d0ff", "#7cb4fb"],
  dark: ["#12305f", "#2b7fff", "#a5d8ff", "#f6f8ff"],
} as const;

const BOTTOM_FADE_MASK = "linear-gradient(to bottom, black 65%, transparent 98%)";
const SIDE_FADE_MASK = {
  light: "linear-gradient(to right, rgb(0 0 0 / 0.3) 0%, rgb(0 0 0 / 0.65) 50%, black 100%)",
  dark: "linear-gradient(to right, transparent 0%, rgb(0 0 0 / 0.3) 50%, black 100%)",
} as const;

export function Hero() {
  const { t, locale } = useLanguage();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isLight = resolvedTheme === "light";
  const sideMask = isLight ? SIDE_FADE_MASK.light : SIDE_FADE_MASK.dark;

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
      <div className="relative z-10 flex w-full flex-col items-start justify-between gap-6 sm:flex-row sm:items-end sm:gap-8">
        <div className="flex w-full min-w-0 max-w-xl flex-1 flex-col items-start text-left">
          <h1 className="relative z-10 w-full">
            <TechText
              text={t.hero.title}
              align="left"
              fontSize={52}
              fontWeight={600}
              letterSpacing={0.04}
              strokeWidth={1}
              dashLength={3}
              dashGap={2}
              specks={0}
              bleed={{ x: 80, y: 110 }}
              accentColor="#2b7fff"
              intro="type"
              introDuration={0.65}
              sweep={false}
              className={locale === "zh" ? "font-sans h-20" : "font-serif-sc h-20"}
            />
          </h1>

          <p
            className="mt-2.5 max-w-md whitespace-pre-line text-lg leading-8 text-pretty text-muted-foreground sm:mt-2 sm:max-w-xl sm:text-xl sm:leading-8 animate-blur-in"
            style={{ "--blur-delay": "0.35s" } as React.CSSProperties}
          >
            {t.hero.description}
          </p>
        </div>

        <div
          className="flex shrink-0 items-center animate-blur-in"
          style={{ "--blur-delay": "0.5s" } as React.CSSProperties}
        >
          <ShimmerButton
            href="#about"
            background="var(--primary)"
            shimmerColor="var(--ring)"
            borderRadius="9999px"
            className="min-h-11 px-6 py-2.5 text-base text-primary-foreground sm:min-h-10 sm:px-5 sm:py-2 sm:text-sm"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById("about")?.scrollIntoView({
                behavior: scrollBehavior(),
                block: "start",
              });
            }}
          >
            {t.hero.ctaAbout}
          </ShimmerButton>
        </div>
      </div>
    </section>
  );
}
