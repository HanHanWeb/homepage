"use client";

import { ArrowUpRight, Code2, Component, SquarePlay, Terminal } from "@/components/animated-icons";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";

import { GalleryLightbox } from "@/components/gallery-lightbox";
import { useLanguage } from "@/components/language-provider";
import { ScrollTextReveal } from "@/components/scroll-text-reveal";
import { SectionHeading } from "@/components/section-heading";
import { FilterTabs } from "@/components/filter-tabs";
import { Badge } from "@/components/ui/badge";
import { useImageFlight } from "@/lib/use-image-flight";
import { cn } from "@/lib/utils";

const BILIBILI_BVID = "BV1KWhJ67EYm";
const panelClass = "relative min-w-0 overflow-hidden rounded-xl border border-border/60 bg-muted/40";

export function Focus() {
  const { t, locale } = useLanguage();
  const zh = locale === "zh";
  const [development, design, visual] = t.services.items;
  const [category, setCategory] = useState("0");
  const [showAll, setShowAll] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [screenshotIndex, setScreenshotIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const previewTrigger = useRef<HTMLButtonElement | null>(null);
  const previewImage = useRef<HTMLImageElement | null>(null);
  const galleryTrackRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const {
    flight: previewFlight,
    revealed: previewRevealed,
    begin: beginPreviewFlight,
    settle: settlePreviewFlight,
  } = useImageFlight(previewOpen, reducedMotion, previewImage);
  const collections = "collections" in design ? design.collections : [];
  const images = "collections" in design
    ? design.collections.flatMap((collection, collectionIndex) => collection.images.map((image) => ({
        ...image,
        category: collection.hint,
        categoryId: String(collectionIndex),
        cropTop: "crop" in collection && collection.crop === "top",
      })))
    : [];
  const projects = Array.from(new Set(images.map((image) => image.projectId))).map((projectId) => {
    const screenshots = images.filter((image) => image.projectId === projectId);
    const cover = screenshots[0];
    return {
      ...cover,
      title: t.services.workTitles[projectId as keyof typeof t.services.workTitles] ?? cover.alt,
      screenshots,
    };
  });
  const filteredProjects = projects.filter((project) => project.categoryId === category);
  const visibleProjects = showAll ? filteredProjects : filteredProjects.slice(0, 4);
  const selectedProject = projects.find((project) => project.projectId === selectedProjectId);


  const openPreview = (projectId: string, src: string, cropTop: boolean, button: HTMLButtonElement) => {
    // The acrylic card also contains a blurred background image; only measure
    // the marked foreground cover so the flight starts from the right element.
    const rect = button.querySelector("[data-preview-cover]")?.getBoundingClientRect();
    const source = rect && rect.width > 1 && rect.height > 1 ? { src, rect, cropTop } : null;

    beginPreviewFlight(source);
    setScreenshotIndex(0);
    setSlideDirection(1);
    previewTrigger.current = button;
    setSelectedProjectId(projectId);
    setPreviewOpen(true);
  };

  const closePreview = () => {
    settlePreviewFlight();
    setPreviewOpen(false);
  };

  return (
    <>
    <section id="focus" className="w-full min-w-0 scroll-mt-20 py-12 sm:py-16">
      <SectionHeading title={t.services.title} tag="#FOCUS" />
      <div className="mt-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <ScrollTextReveal
          className="max-w-lg text-xl leading-relaxed tracking-tight sm:text-2xl"
          lines={zh
            ? ["把想法变成看得见的作品。", "在技术、设计与影像之间，持续探索。"]
            : ["Turning ideas into things you can see.", "Exploring code, design, and visual stories."]}
        />
        <Link href="/projects" className="cursor-spotlight inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-muted px-4 text-sm transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          {zh ? "查看项目" : "See projects"}
          <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      <div className="mt-10 flex flex-col gap-4">
        <article className={`${panelClass} p-6 sm:p-7`}>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-medium tracking-tight sm:text-2xl">{design.title}</h3>
            <Component aria-hidden className="size-5 shrink-0 text-muted-foreground opacity-60" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <FilterTabs
              ariaLabel={zh ? "设计作品分类" : "Design categories"}
              value={category}
              onValueChange={(value) => {
                setCategory(value);
                setShowAll(false);
                if (galleryTrackRef.current) galleryTrackRef.current.scrollLeft = 0;
              }}
              items={collections.map((collection, index) => ({
                value: String(index),
                label: collection.hint,
                count: projects.filter((project) => project.categoryId === String(index)).length,
              }))}
            />
            {filteredProjects.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                aria-expanded={showAll}
                aria-controls="focus-design-gallery"
                className="cursor-spotlight inline-flex min-h-10 items-center gap-2 rounded-full bg-muted px-4 text-sm transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {showAll ? (zh ? "收起" : "Show less") : (zh ? "浏览全部" : "Browse all")}
                <ArrowUpRight aria-hidden className="size-3.5" />
              </button>
            )}
          </div>
          <div
            ref={galleryTrackRef}
            id="focus-design-gallery"
            className="-mx-6 mt-5 flex snap-x snap-mandatory scroll-px-6 items-start gap-3.5 overflow-x-auto px-6 pt-0.5 pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-4"
          >
            {visibleProjects.map((image) => (
              <button
                type="button"
                key={image.src}
                onClick={(event) => openPreview(image.projectId, image.src, image.cropTop, event.currentTarget)}
                aria-label={zh ? `查看作品：${image.title}` : `View work: ${image.title}`}
                aria-haspopup="dialog"
                className={cn(
                  "cursor-spotlight group block min-w-0 cursor-pointer rounded-xl border border-border/70 bg-card p-3 text-left shadow-xs transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                  visibleProjects.length > 1
                    ? "w-[82%] max-w-[300px] shrink-0 snap-start sm:w-full sm:max-w-none"
                    : "w-full"
                )}
              >
                <div className={cn("relative overflow-hidden rounded-lg border border-border/40 bg-muted/40", image.projectId === "acrylic-cd" ? "aspect-square" : "aspect-[4/3]")}>
                  {image.projectId === "acrylic-cd" && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={image.src} alt="" aria-hidden loading="lazy" className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-25 blur-xl" />
                  )}
                  <div className={cn("absolute inset-3 flex items-center justify-center", image.projectId === "acrylic-cd" && "inset-5")}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-preview-cover src={image.src} alt={image.alt} loading="lazy" className={cn("block max-h-full max-w-full rounded-md shadow-md", image.cropTop ? "size-full object-cover object-top" : "h-auto w-auto object-contain")} />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-sm font-medium leading-5">{image.title}</h4>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{image.category}</p>
                  </div>
                  <span aria-hidden className="cursor-spotlight flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/70 text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-foreground"><ArrowUpRight className="size-3.5" /></span>
                </div>
              </button>
            ))}
          </div>
          {"note" in design && <p className="mt-4 text-xs leading-5 text-muted-foreground">{design.note}</p>}
        </article>

        <div className="grid items-stretch gap-4 md:grid-cols-2">
        <article id="development" className={`${panelClass} flex flex-col`}>
          <div className="px-6 pt-6 pb-6 sm:px-7 sm:pt-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-medium tracking-tight sm:text-2xl">{development.title}</h3>
              <Code2 aria-hidden className="size-5 shrink-0 text-muted-foreground opacity-60" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {development.options.map((option) => <Badge key={option} variant="outline" className="cursor-spotlight h-7 px-3">{option}</Badge>)}
            </div>
          </div>
          <div data-focus-terminal className="mt-auto ml-6 min-h-48 overflow-hidden rounded-tl-lg border-t border-l border-border/60 bg-background sm:ml-7">
            <div className="flex items-center gap-2 border-b border-border/50 px-4 py-2.5 text-xs text-muted-foreground">
              <Terminal aria-hidden className="size-3.5" />
              <span className="font-mono">workspace / homepage</span>
              <div aria-hidden className="ml-auto flex gap-1.5"><span className="size-1.5 rounded-full bg-foreground/15" /><span className="size-1.5 rounded-full bg-foreground/15" /><span className="size-1.5 rounded-full bg-foreground/15" /></div>
            </div>
            <div className="flex flex-col gap-2 px-4 py-4 font-mono text-xs leading-5">
              <p><span className="text-muted-foreground">$ </span>pnpm dev</p>
              <p className="text-muted-foreground">Next.js · React · TypeScript</p>
              <p className="flex items-center gap-2"><span aria-hidden className="size-1.5 rounded-full bg-ring" />localhost:3000</p>
            </div>
          </div>
        </article>

        <article className={panelClass}>
          <div className="px-6 pt-6 sm:px-7 sm:pt-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-medium tracking-tight sm:text-2xl">{visual.title}</h3>
              <SquarePlay aria-hidden className="size-5 shrink-0 text-muted-foreground opacity-60" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {visual.options.map((option) => <Badge key={option} variant="outline" className="cursor-spotlight h-7 px-3">{option}</Badge>)}
            </div>
          </div>
          <div className="mx-4 mt-5 overflow-hidden rounded-lg border border-border/60 bg-background">
            <iframe
              src={`https://player.bilibili.com/player.html?bvid=${BILIBILI_BVID}&autoplay=0&high_quality=1`}
              title={visual.title}
              allow="fullscreen"
              allowFullScreen
              loading="lazy"
              className="aspect-video w-full"
            />
          </div>
          {"note" in visual && <p className="px-6 pt-3 pb-5 text-xs leading-5 text-muted-foreground sm:px-7">{visual.note}</p>}
        </article>
        </div>
      </div>
    </section>
    <GalleryLightbox
      open={previewOpen && Boolean(selectedProject)}
      onClose={closePreview}
      onExitComplete={() => setSelectedProjectId(null)}
      title={selectedProject?.title ?? ""}
      badge={selectedProject?.category}
      images={selectedProject?.screenshots.map((img) => ({ src: img.src, alt: img.alt })) ?? []}
      index={screenshotIndex}
      direction={slideDirection}
      onSelectIndex={(nextIndex, dir) => {
        setSlideDirection(dir);
        setScreenshotIndex(nextIndex);
      }}
      imageRef={previewImage}
      triggerRef={previewTrigger}
      flight={previewFlight}
      revealed={previewRevealed}
      onFlightComplete={settlePreviewFlight}
      en={!zh}
      flightObjectCover
    />
    </>
  );
}
