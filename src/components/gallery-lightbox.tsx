"use client";

import { ChevronLeft, ChevronRight, Code2, XIcon } from "@/components/animated-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import {
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { ImageSlide } from "@/components/image-slide";
import type { ImageFlight } from "@/lib/use-image-flight";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

const FLIGHT_SHADOW = {
  light: {
    from: "0 0 0 0px rgba(0, 0, 0, 0), 0 2px 8px -2px rgba(0, 0, 0, 0.04)",
    to: "0 0 0 1px rgba(0, 0, 0, 0.08), 0 18px 40px -14px rgba(0, 0, 0, 0.22)",
  },
  dark: {
    from: "0 0 0 0px rgba(255, 255, 255, 0), 0 2px 8px -2px rgba(0, 0, 0, 0.12)",
    to: "0 0 0 1px rgba(255, 255, 255, 0.1), 0 22px 50px -12px rgba(0, 0, 0, 0.65)",
  },
} as const;

export interface GalleryLightboxProps {
  open: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  images: ReadonlyArray<{ src: string; alt: string }>;
  index: number;
  direction: number;
  onSelectIndex: (nextIndex: number, direction: number) => void;
  actions?: ReactNode;
  imageRef: RefObject<HTMLImageElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  flight: ImageFlight | null;
  revealed: boolean;
  onFlightComplete: () => void;
  en: boolean;
  flightObjectCover?: boolean;
}

export function GalleryLightbox({
  open,
  onClose,
  onExitComplete,
  title,
  subtitle,
  badge,
  images,
  index,
  direction,
  onSelectIndex,
  actions,
  imageRef,
  triggerRef,
  flight,
  revealed,
  onFlightComplete,
  en,
  flightObjectCover = false,
}: GalleryLightboxProps) {
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const flightShadow = resolvedTheme === "dark" ? FLIGHT_SHADOW.dark : FLIGHT_SHADOW.light;
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);
  const wasOpenRef = useRef(false);
  const sources = useMemo(() => images.map((item) => item.src), [images]);
  const hasMultiple = images.length > 1;
  const activeImage = images[index];

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, triggerRef]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (hasMultiple && event.key === "ArrowLeft") {
        event.preventDefault();
        onSelectIndex((index - 1 + images.length) % images.length, -1);
      } else if (hasMultiple && event.key === "ArrowRight") {
        event.preventDefault();
        onSelectIndex((index + 1) % images.length, 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, index, images.length, hasMultiple, onClose, onSelectIndex]);

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    swipedRef.current = false;
    if (!hasMultiple) return;
    swipeStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleStagePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || !hasMultiple) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    swipedRef.current = true;
    if (dx < 0) {
      onSelectIndex((index + 1) % images.length, 1);
    } else {
      onSelectIndex((index - 1 + images.length) % images.length, -1);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <>
      <AnimatePresence onExitComplete={onExitComplete}>
        {open && (
          <motion.div
            key="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
            onClick={() => {
              if (swipedRef.current) {
                swipedRef.current = false;
                return;
              }
              onClose();
            }}
            className="fixed inset-0 z-[70] flex flex-col bg-background/85 backdrop-blur-2xl"
          >
            <div
              className="mx-auto flex w-full max-w-5xl shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-3 sm:px-8 sm:pt-6"
              onClick={(event) => event.stopPropagation()}
            >
              <motion.div
                className="min-w-0 flex-1"
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reducedMotion ? 0 : 0.08, duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base font-medium tracking-tight sm:text-lg">{title}</h2>
                  {badge && (
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                      {badge}
                    </span>
                  )}
                </div>
                {subtitle && (
                  <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </motion.div>

              <div className="flex shrink-0 items-center gap-2">
                {actions}
                <button
                  type="button"
                  aria-label={en ? "Close preview" : "关闭预览"}
                  onClick={onClose}
                  className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon aria-hidden className="size-[18px]" />
                </button>
              </div>
            </div>

            <div
              className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
              onPointerDown={handleStagePointerDown}
              onPointerUp={handleStagePointerUp}
            >
              {hasMultiple && (
                <button
                  type="button"
                  aria-label={en ? "Previous image" : "上一张"}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectIndex((index - 1 + images.length) % images.length, -1);
                  }}
                  className="absolute left-4 z-10 hidden size-11 cursor-pointer items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex"
                >
                  <ChevronLeft aria-hidden className="size-5" />
                </button>
              )}

              {activeImage ? (
                <div
                  className={cn("h-full w-full", revealed ? "visible" : "invisible")}
                  onClick={(event) => {
                    if (event.target instanceof HTMLImageElement) event.stopPropagation();
                  }}
                >
                  <ImageSlide
                    className="h-full"
                    src={activeImage.src}
                    alt={activeImage.alt}
                    direction={direction}
                    sources={sources}
                    imageRef={imageRef}
                  />
                </div>
              ) : (
                <div
                  className="flex max-w-md flex-col items-center gap-4 rounded-2xl nav-glass px-8 py-10 text-center"
                  onClick={(event) => event.stopPropagation()}
                >
                  <Code2 aria-hidden className="size-8 text-muted-foreground opacity-50" />
                  <div className="space-y-1.5">
                    <p className="text-lg font-medium tracking-tight">{title}</p>
                    {subtitle && <p className="text-sm leading-6 text-muted-foreground">{subtitle}</p>}
                  </div>
                </div>
              )}

              {hasMultiple && (
                <button
                  type="button"
                  aria-label={en ? "Next image" : "下一张"}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectIndex((index + 1) % images.length, 1);
                  }}
                  className="absolute right-4 z-10 hidden size-11 cursor-pointer items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex"
                >
                  <ChevronRight aria-hidden className="size-5" />
                </button>
              )}
            </div>

            {activeImage && hasMultiple && (
              <div
                className="mx-auto flex w-full max-w-4xl shrink-0 flex-col items-center gap-3 px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-6"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex w-full items-center justify-center gap-3">
                  <button
                    type="button"
                    aria-label={en ? "Previous image" : "上一张"}
                    onClick={() => onSelectIndex((index - 1 + images.length) % images.length, -1)}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
                  >
                    <ChevronLeft aria-hidden className="size-4" />
                  </button>

                  <span className="shrink-0 font-mono text-xs text-muted-foreground/80 tabular-nums">
                    {index + 1} / {images.length}
                  </span>

                  <button
                    type="button"
                    aria-label={en ? "Next image" : "下一张"}
                    onClick={() => onSelectIndex((index + 1) % images.length, 1)}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
                  >
                    <ChevronRight aria-hidden className="size-4" />
                  </button>
                </div>

                <div className="flex max-w-full items-center justify-center gap-2 overflow-x-auto py-1">
                  {images.map((item, itemIndex) => {
                    const active = itemIndex === index;
                    return (
                      <button
                        key={item.src}
                        type="button"
                        aria-label={`${en ? "Image" : "图片"} ${itemIndex + 1}`}
                        aria-current={active ? "true" : undefined}
                        onClick={() => onSelectIndex(itemIndex, itemIndex >= index ? 1 : -1)}
                        className={cn(
                          "h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-[#2b7fff] opacity-100 ring-2 ring-[#2b7fff]/40"
                            : "border-border/60 opacity-45 hover:opacity-85"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.src} alt="" aria-hidden className="size-full object-cover" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {open && flight && (
        <motion.img
          key="gallery-lightbox-flight"
          src={flight.src}
          alt=""
          aria-hidden
          draggable={false}
          className={cn(
            "pointer-events-none fixed z-[80] rounded-xl",
            flightObjectCover ? "object-cover" : "object-contain"
          )}
          style={{
            left: flight.to.left,
            top: flight.to.top,
            width: flight.to.width,
            height: flight.to.height,
            objectPosition: flightObjectCover ? (flight.cropTop ? "top" : "center") : undefined,
            transformOrigin: "top left",
          }}
          initial={
            flightObjectCover
              ? {
                  x: flight.from.left - flight.to.left,
                  y: flight.from.top - flight.to.top,
                  scaleX: flight.from.width / flight.to.width,
                  scaleY: flight.from.height / flight.to.height,
                  boxShadow: flightShadow.from,
                }
              : {
                  x: flight.from.left - flight.to.left,
                  y: flight.from.top - flight.to.top,
                  scale: flight.from.width / flight.to.width,
                  boxShadow: flightShadow.from,
                }
          }
          animate={
            flightObjectCover
              ? { x: 0, y: 0, scaleX: 1, scaleY: 1, boxShadow: flightShadow.to }
              : { x: 0, y: 0, scale: 1, boxShadow: flightShadow.to }
          }
          transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={onFlightComplete}
        />
      )}
    </>,
    document.body
  );
}
