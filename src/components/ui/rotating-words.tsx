"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue } from "motion/react";

import { cn } from "@/lib/utils";

export interface RotatingWordsChangeMeta {
  prevIndex: number;
  prevWidth: number;
  nextWidth: number;
  delta: number;
}

export interface RotatingWordsHandle {
  next: () => void;
}

export interface RotatingWordsProps {
  words: readonly string[];
  interval?: number;
  width?: "fit" | "longest";
  className?: string;
  onChange?: (index: number, meta: RotatingWordsChangeMeta) => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.55, 0, 0.75, 0.2] as const;
const EXPAND_SPRING = { type: "spring", stiffness: 250, damping: 14, mass: 0.9 } as const;
// 收窄时用更高阻尼，避免宽度过冲小于文字实宽导致 mask 裁切末字。
const SHRINK_SPRING = { type: "spring", stiffness: 280, damping: 24, mass: 0.9 } as const;
const PAD_TOP = "0.14em";
const PAD_BOTTOM = "0.2em";
const FADE = "0.1em";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function subscribeReduced(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function subscribeVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

function letters(word: string) {
  return Array.from(word).map((char) => (char === " " ? "\u00a0" : char));
}

function Letters({ word }: { word: string }) {
  return letters(word).map((char, i) => (
    <span key={i} className="inline-block">
      {char}
    </span>
  ));
}

export const RotatingWords = React.forwardRef<RotatingWordsHandle, RotatingWordsProps>(
  function RotatingWords({ words, interval = 2600, width = "fit", className, onChange }, ref) {
    const rootRef = React.useRef<HTMLSpanElement>(null);
    const measureRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
    const [widths, setWidths] = React.useState<number[] | null>(null);
    const [{ step, prev }, setTurn] = React.useState({ step: 0, prev: 0 });
    const widthMv = useMotionValue<number | string>("auto");
    const stepRef = React.useRef(0);
    const indexRef = React.useRef(0);
    const widthModeRef = React.useRef(width);

    const reduce = React.useSyncExternalStore(
      subscribeReduced,
      () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      () => false,
    );
    const visible = React.useSyncExternalStore(
      subscribeVisibility,
      () => document.visibilityState === "visible",
      () => false,
    );
    const inView = useInView(rootRef, { margin: "-10% 0px" });

    const count = words.length;
    const index = count ? step % count : 0;
    const word = words[index] ?? "";

    React.useEffect(() => {
      stepRef.current = step;
      indexRef.current = index;
      widthModeRef.current = width;
    }, [step, index, width]);

    const key = words.join("\u0000");
    useIsomorphicLayoutEffect(() => {
      const nodes = measureRefs.current.slice(0, count);
      const sizes = nodes.map(() => 0);
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const i = nodes.indexOf(entry.target as HTMLSpanElement);
          if (i !== -1) {
            const measured = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
            if (measured > 0) sizes[i] = measured;
          }
        }
        if (!sizes.every((size) => size > 0)) return;
        const target =
          widthModeRef.current === "longest"
            ? Math.max(...sizes)
            : (sizes[indexRef.current] ?? sizes[0]);
        if (widthMv.get() === "auto") {
          widthMv.jump(target);
        }
        setWidths([...sizes]);
      });
      nodes.forEach((node) => node && observer.observe(node));
      return () => observer.disconnect();
    }, [key, count, widthMv]);

    const advance = React.useCallback(() => {
      if (!widths || count <= 1) return;
      const cur = stepRef.current;
      const nextStep = cur + 1;
      const prevIndex = cur % count;
      const nextIndex = nextStep % count;
      const prevWidth = widths[prevIndex] ?? 0;
      const nextWidth = widths[nextIndex] ?? 0;
      stepRef.current = nextStep;
      setTurn({ step: nextStep, prev: prevIndex });
      onChange?.(nextIndex, {
        prevIndex,
        prevWidth,
        nextWidth,
        delta: nextWidth - prevWidth,
      });
    }, [widths, count, onChange]);

    React.useImperativeHandle(ref, () => ({ next: advance }), [advance]);

    const running = !reduce && visible && inView && count > 1 && widths !== null;

    React.useEffect(() => {
      if (!running) return;
      const id = window.setTimeout(advance, interval);
      return () => window.clearTimeout(id);
    }, [running, step, interval, advance]);

    const longest = widths ? Math.max(...widths) : 0;
    const current = widths ? (width === "longest" ? longest : widths[index]) : 0;
    const before = widths
      ? width === "longest"
        ? longest
        : (widths[prev % count] ?? current)
      : 0;

    React.useEffect(() => {
      if (!widths || current <= 0) return;
      if (step === 0 || reduce || typeof widthMv.get() !== "number") {
        widthMv.jump(current);
        return;
      }
      if (Math.abs(current - before) < 0.5) {
        widthMv.jump(current);
        return;
      }
      const shrinking = current < before;
      const controls = animate(widthMv, current, {
        ...(shrinking ? SHRINK_SPRING : EXPAND_SPRING),
        delay: shrinking ? 0.11 : 0,
      });
      return () => controls.stop();
    }, [widths, current, before, step, reduce, widthMv]);

    const mask = `linear-gradient(to bottom, transparent, #000 ${FADE}, #000 calc(100% - ${FADE}), transparent)`;

    return (
      <motion.span
        ref={rootRef}
        className={cn("relative inline-block whitespace-nowrap", className)}
        style={{
          width: widths ? widthMv : undefined,
          paddingTop: PAD_TOP,
          paddingBottom: PAD_BOTTOM,
          marginTop: `-${PAD_TOP}`,
          marginBottom: `-${PAD_BOTTOM}`,
          verticalAlign: "baseline",
          ...(widths && {
            WebkitMaskImage: mask,
            maskImage: mask,
          }),
        }}
      >
        <span className="sr-only">{word}</span>

        <span
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 whitespace-nowrap"
        >
          {words.map((w, i) => (
            <span
              key={`${w}-${i}`}
              ref={(node) => {
                measureRefs.current[i] = node;
              }}
              className="absolute top-0 left-0"
            >
              <Letters word={w} />
            </span>
          ))}
        </span>

        {widths === null ? (
          <span aria-hidden="true">
            <Letters word={word} />
          </span>
        ) : (
          <>
            <span aria-hidden="true" className="invisible">
              {"\u200b"}
            </span>
            <AnimatePresence initial={false}>
              <span
                key={step}
                aria-hidden="true"
                className="absolute left-0"
                style={{ top: PAD_TOP }}
              >
                {letters(word).map((char, i) => (
                  <motion.span
                    key={i}
                    className="inline-block will-change-transform"
                    initial={{ y: "105%", opacity: 0 }}
                    animate={{
                      y: "0%",
                      opacity: 1,
                      transition: {
                        y: { duration: 0.62, ease: EASE_OUT, delay: 0.16 + i * 0.026 },
                        opacity: { duration: 0.3, ease: "linear", delay: 0.16 + i * 0.026 },
                      },
                    }}
                    exit={{
                      y: "-105%",
                      opacity: 0,
                      transition: {
                        y: { duration: 0.34, ease: EASE_IN, delay: i * 0.014 },
                        opacity: { duration: 0.26, ease: "linear", delay: 0.06 + i * 0.014 },
                      },
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            </AnimatePresence>
          </>
        )}
      </motion.span>
    );
  },
);
