"use client";

import { useTheme } from "next-themes";
import { cloneElement, useState, type MouseEvent, type ReactElement } from "react";
import { GitHubCalendar } from "react-github-calendar";

import { useLanguage } from "@/components/language-provider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/** 热力图色阶取自 globals.css 的主题色变量，随 --ring 变化。 */
const calendarTheme = {
  light: ["var(--contribution-0)", "var(--contribution-1)", "var(--contribution-2)", "var(--contribution-3)", "var(--contribution-4)"],
  dark: ["var(--contribution-0)", "var(--contribution-1)", "var(--contribution-2)", "var(--contribution-3)", "var(--contribution-4)"],
};

function BlockTooltip({ block, label }: { block: ReactElement; label: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Tooltip open={open} onOpenChange={setOpen} disableHoverableContent>
      <TooltipTrigger asChild>
        {cloneElement(block as ReactElement<{ onClick?: (event: MouseEvent) => void }>, {
          // The tooltip ignores touch pointer moves, so tap the cell to toggle it.
          onClick: (event) => {
            if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
            event.preventDefault();
            setOpen((value) => !value);
          },
        })}
      </TooltipTrigger>
      {open && <TooltipContent className="pointer-events-none">{label}</TooltipContent>}
    </Tooltip>
  );
}

export function ContributionCalendar({ year, blockSize, blockMargin }: {
  year: number;
  blockSize: number;
  blockMargin: number;
}) {
  const { resolvedTheme } = useTheme();
  const { t, locale } = useLanguage();

  return (
    <TooltipProvider>
      <GitHubCalendar
        username="HanHanWeb"
        year={year}
        blockSize={blockSize}
        blockMargin={blockMargin}
        weekStart={0}
        theme={calendarTheme}
        fontSize={12}
        colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
        showTotalCount={false}
        throwOnError={false}
        errorMessage={locale === "en" ? "Could not load contribution data." : "暂时无法加载贡献数据。"}
        renderBlock={(block, activity) => (
          <BlockTooltip
            key={activity.date}
            block={block}
            label={activity.count === 0
              ? t.contributions.tooltipEmpty.replace("{date}", activity.date)
              : t.contributions.tooltipCount.replace("{count}", String(activity.count)).replace("{date}", activity.date)}
          />
        )}
      />
    </TooltipProvider>
  );
}
