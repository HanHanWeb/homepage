"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import dynamic from "next/dynamic";

import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { Spinner } from "@/components/ui/spinner";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

const blockSize = 12;

/** GitHub 贡献可切换的年份：近 3 年。 */
const YEARS = [2026, 2025, 2024] as const;

function weeksInYear(year: number) {
  const days = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  return Math.ceil((new Date(Date.UTC(year, 0, 1)).getUTCDay() + days) / 7);
}

/** 优先保持默认方块尺寸，放不下时按容器宽度缩小，尽量显示整年。 */
function fitFullYear(width: number, weeks: number) {
  if (width <= 0) return null;
  const sizeWith = (margin: number) => Math.floor((width - (weeks - 1) * margin) / weeks);
  const withRegularMargin = sizeWith(4);
  if (withRegularMargin >= 8) return { blockSize: Math.min(blockSize, withRegularMargin), blockMargin: 4 };
  return { blockSize: Math.max(2, Math.min(blockSize, sizeWith(2))), blockMargin: 2 };
}

function CalendarLoading() {
  const { locale } = useLanguage();
  return <Spinner label={locale === "en" ? "Loading contributions" : "正在加载贡献日历"} className="m-auto size-6 text-ring" />;
}

const ContributionCalendar = dynamic(() => import("@/components/contribution-calendar").then((module) => module.ContributionCalendar), {
  ssr: false,
  loading: CalendarLoading,
});

export function Contributions() {
  const { t } = useLanguage();
  const calendar = useRef<HTMLDivElement>(null);
  const nearViewport = useInView(calendar, { once: true, margin: "480px" });
  const [width, setWidth] = useState(0);
  const [year, setYear] = useState<number>(YEARS[0]);
  const wholeYearSize = fitFullYear(width, weeksInYear(year));

  useEffect(() => {
    const container = calendar.current;
    if (!nearViewport || !container) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [nearViewport]);

  return (
    <section id="contributions" className="scroll-mt-6 py-10">
      <Reveal delay="2.9s" direction="down">
        <SectionHeading title={t.contributions.title} tag="#CONTRIBUTIONS" />
      </Reveal>

      <Reveal delay="3.05s" direction="down">
        <div className="mt-4 grid w-full gap-6 rounded-xl border bg-muted/40 p-4 sm:p-6 lg:grid-cols-[88px_minmax(0,1fr)] lg:items-stretch lg:gap-8">
          <div className="flex min-w-0 flex-col gap-1">
            {YEARS.map((option) => {
              const active = year === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setYear(option)}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-2 text-left text-sm tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    active
                      ? "bg-ring font-medium text-white"
                      : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
          <div ref={calendar} className="contribution-calendar flex min-h-[150px] min-w-0 justify-end">
            {nearViewport && wholeYearSize ? (
              <ContributionCalendar
                year={year}
                blockSize={wholeYearSize.blockSize}
                blockMargin={wholeYearSize.blockMargin}
              />
            ) : <CalendarLoading />}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
