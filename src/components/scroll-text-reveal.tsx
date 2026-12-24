"use client";

import type { CSSProperties } from "react";

import { useLanguage } from "@/components/language-provider";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const segmenters = typeof Intl.Segmenter === "function" ? {
  zh: new Intl.Segmenter("zh", { granularity: "word" }),
  en: new Intl.Segmenter("en", { granularity: "word" }),
} : undefined;

function splitWords(text: string, locale: Locale) {
  if (!segmenters) return text.match(/\s+|\S+/gu) ?? [];

  const parts: string[] = [];
  for (const { segment, isWordLike } of segmenters[locale].segment(text)) {
    // Keep punctuation next to the preceding word in the same reveal step.
    if (!isWordLike && segment.trim() && parts.at(-1)?.trim()) {
      parts[parts.length - 1] += segment;
    } else {
      parts.push(segment);
    }
  }
  return parts;
}

export type TextHighlight = {
  text: string;
  className: string;
};

function splitHighlights(line: string, highlights?: readonly TextHighlight[]) {
  if (!highlights?.length) return [{ text: line }];

  let segments: Array<{ text: string; className?: string }> = [{ text: line }];
  for (const highlight of highlights) {
    if (!highlight.text) continue;
    segments = segments.flatMap((segment) => {
      if (segment.className || !segment.text.includes(highlight.text)) return [segment];
      const parts = segment.text.split(highlight.text);
      const next: Array<{ text: string; className?: string }> = [];
      parts.forEach((part, index) => {
        if (part) next.push({ text: part });
        if (index < parts.length - 1) next.push({ text: highlight.text, className: highlight.className });
      });
      return next;
    });
  }
  return segments;
}

export function ScrollTextReveal({
  lines,
  className,
  highlights,
}: {
  lines: readonly string[];
  className?: string;
  highlights?: readonly TextHighlight[];
}) {
  const { locale } = useLanguage();
  let wordCount = 0;
  const content = lines.map((line, lineIndex) => (
    <span key={lineIndex} className={lineIndex === 0 ? undefined : "block text-muted-foreground"}>
      {splitHighlights(line, highlights).flatMap((segment, segIndex) =>
        segment.className ? (
          <span
            key={`${segIndex}-hl`}
            className={cn("scroll-text-reveal-word", segment.className)}
            style={{ "--text-reveal-index": wordCount++ } as CSSProperties}
          >
            {segment.text}
          </span>
        ) : (
          splitWords(segment.text, locale).map((part, index) =>
            part.trim() ? (
              <span
                key={`${segIndex}-${index}`}
                className="scroll-text-reveal-word"
                style={{ "--text-reveal-index": wordCount++ } as CSSProperties}
              >
                {part}
              </span>
            ) : (
              part
            )
          )
        )
      )}
    </span>
  ));

  return (
    <p className={cn("scroll-text-reveal", className)} style={{ "--text-reveal-count": wordCount } as CSSProperties}>
      {content}
    </p>
  );
}
