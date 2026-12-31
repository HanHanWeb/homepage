"use client";

import { ArrowUpRight, Code2, GithubIcon } from "@/components/animated-icons";
import { useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import { FilterTabs } from "@/components/filter-tabs";
import { GalleryLightbox } from "@/components/gallery-lightbox";
import { useLanguage } from "@/components/language-provider";
import { ProjectTestimonials } from "@/components/project-testimonials";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { useImageFlight } from "@/lib/use-image-flight";
import { cn } from "@/lib/utils";
import { FEATURED_PROJECT, PROJECTS, type Project } from "@/lib/projects";

const STAT_ICONS = [
  <>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </>,
  <>
    <path d="M8 2v4M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
    <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
  </>,
  <>
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4M10 10h4M10 14h4M10 18h4" />
  </>,
  <>
    <path d="M18 21a8 8 0 0 0-16 0" />
    <circle cx="10" cy="8" r="5" />
    <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
  </>,
];

/** 界面生态精选项目暂时注释掉，恢复时改为 true。 */
const SHOW_FEATURED_PROJECT = false;

function ProjectLinks({
  project,
  en,
  size = "sm",
}: {
  project: Project;
  en: boolean;
  size?: "sm" | "md";
}) {
  const isGitHub = project.url?.startsWith("https://github.com/");
  const githubUrl = project.githubUrl ?? (isGitHub ? project.url : undefined);
  const websiteUrl = isGitHub ? undefined : project.url;
  if (!githubUrl && !websiteUrl) return null;
  const large = size === "md";
  return (
    <div className="flex shrink-0 items-center gap-2">
      {githubUrl && (
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.nameEn} · GitHub`}
          title="GitHub"
          className={cn(
            "cursor-spotlight inline-flex items-center justify-center rounded-full bg-muted transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            large ? "size-10" : "size-8",
          )}
        >
          <GithubIcon className={large ? "size-[18px]" : "size-4"} />
        </a>
      )}
      {websiteUrl && (
        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "cursor-spotlight inline-flex items-center gap-1.5 rounded-full bg-muted transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            large ? "h-10 px-4 text-sm" : "min-h-8 px-3 text-xs",
          )}
        >
          {en ? "Visit" : "访问"}
          <ArrowUpRight aria-hidden className={large ? "size-4" : "size-3.5"} />
        </a>
      )}
    </div>
  );
}

export function Projects() {
  const { t, locale } = useLanguage();
  const en = locale === "en";
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const [shotIndex, setShotIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const dialogImage = useRef<HTMLImageElement | null>(null);
  const reducedMotion = useReducedMotion();
  const {
    flight,
    revealed,
    begin: beginFlight,
    settle: settleFlight,
  } = useImageFlight(open, reducedMotion, dialogImage);
  const featured = FEATURED_PROJECT;
  const roles = en
    ? [featured.roleEn, "Planning", "Design", "Promotion", "Development"]
    : [featured.roleZh, "策划", "设计", "宣传", "开发"];
  const stats = [
    { value: "500+", label: en ? "Registered users" : "注册用户" },
    { value: "360+", label: en ? "Days in operation" : "运营天数" },
    { value: "5+", label: en ? "Supporting services" : "附属设施" },
    { value: "10+", label: en ? "Team members" : "团队人数" },
  ];
  const activeCount = PROJECTS.filter((project) => project.status === "active").length;
  const archiveCount = PROJECTS.length - activeCount;
  const visible = PROJECTS.filter((project) => filter === "all" || (project.status === "archived") === (filter === "archive"));


  const openProject = (project: Project, button: HTMLButtonElement) => {
    const cover = project.images?.[0];
    const rect = button.querySelector("img")?.getBoundingClientRect();
    const source = cover && rect && rect.width > 1 && rect.height > 1 ? { src: cover.src, rect } : null;

    beginFlight(source);
    setShotIndex(0);
    setSlideDirection(1);
    trigger.current = button;
    setSelected(project);
    setOpen(true);
  };

  const closeProject = () => {
    settleFlight();
    setOpen(false);
  };

  return (
    <section id="projects" className="min-w-0 pb-8">
      <SectionHeading title={t.projects.title} tag="#PROJECTS" level={1} />

      {SHOW_FEATURED_PROJECT && (
      <article className="mt-7 overflow-hidden rounded-xl border border-border/60 bg-muted/40 sm:mt-10">
        <div className="grid items-start gap-5 p-4 min-[375px]:p-5 sm:gap-8 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
          <div className="flex min-w-0 flex-col items-start">
            <h2 className="text-2xl font-medium tracking-tight sm:text-4xl">{en ? featured.nameEn : featured.name}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
              {roles.map((role) => (
                <Badge key={role} variant="outline" className="cursor-spotlight h-6 px-2 sm:px-3">{role}</Badge>
              ))}
            </div>
            <p className="mt-4 max-w-prose text-sm leading-6 text-pretty text-muted-foreground sm:mt-5 sm:leading-7">{en ? featured.descEn : featured.descZh}</p>
            <dl className="mt-5 grid w-full grid-cols-2 gap-2 sm:gap-2.5">
              {stats.map(({ value, label }, index) => (
                <div key={label} className="cursor-spotlight flex min-w-0 flex-col rounded-lg border border-border/60 bg-card px-3 pt-3 pb-2 sm:px-3.5">
                  <dt className="mt-1 flex items-center justify-between gap-2 text-xs leading-5 text-muted-foreground">
                    <span className="truncate">{label}</span>
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-3.5 shrink-0 opacity-40"
                    >
                      {STAT_ICONS[index]}
                    </svg>
                  </dt>
                  <dd className="stat-number order-first text-2xl leading-none font-medium tracking-tight tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ProjectTestimonials quotes={featured.quotes} en={en} />
        </div>
      </article>
      )}

      <div className={cn(SHOW_FEATURED_PROJECT ? "mt-12" : "mt-4", "flex flex-wrap items-center justify-between gap-4")}>
        <FilterTabs
          ariaLabel={en ? "Project collection" : "项目分类"}
          value={filter}
          onValueChange={setFilter}
          items={[
            { value: "all", label: en ? "All" : "全部", count: PROJECTS.length },
            { value: "active", label: en ? "Development" : "开发", count: activeCount },
            { value: "archive", label: en ? "Archive" : "归档", count: archiveCount },
          ]}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => {
          const cover = project.images?.[0];
          const archived = project.status === "archived";
          return (
            <article key={project.name} className="cursor-spotlight group flex min-w-0 flex-col rounded-xl border border-border/70 bg-card p-3 shadow-xs transition-shadow hover:shadow-md">
              <button type="button" aria-label={en ? `View ${project.nameEn}` : `查看项目：${project.name}`} aria-haspopup="dialog" className="flex min-w-0 flex-1 cursor-pointer flex-col text-left focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" onClick={(event) => openProject(project, event.currentTarget)}>
                <div className="relative w-full overflow-hidden rounded-lg border border-border/40 bg-muted/40 aspect-[4/3]">
                  {cover ? <div className="absolute inset-4 flex items-center justify-center sm:inset-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cover.src} alt={en ? cover.altEn : cover.altZh} loading="lazy" className="block h-auto max-h-full w-auto max-w-full rounded-md shadow-md" />
                  </div> : <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"><Code2 aria-hidden className="size-7 text-muted-foreground opacity-40" /><span className="font-mono text-xl tracking-tight text-foreground/75">{en ? project.nameEn : project.name}</span></div>}
                </div>
                <div className="mt-4 flex w-full items-start justify-between gap-3 px-1">
                  <h2 className="min-w-0 text-base font-medium tracking-tight">{en ? project.nameEn : project.name}</h2>
                  <Badge variant="outline" className="cursor-spotlight">
                    {archived && en ? "Archive" : en ? project.tagEn : project.tagZh}
                  </Badge>
                </div>
                <p className="mt-2 px-1 text-sm leading-6 text-muted-foreground">{en ? project.descEn : project.descZh}</p>
              </button>
              {(project.url || project.githubUrl) && (
                <div className="mt-4 flex min-h-8 items-center justify-end gap-2 px-1">
                  <ProjectLinks project={project} en={en} />
                </div>
              )}
            </article>
          );
        })}
      </div>

      <GalleryLightbox
        open={open && selected !== null}
        onClose={closeProject}
        onExitComplete={() => setSelected(null)}
        title={selected ? (en ? selected.nameEn : selected.name) : ""}
        subtitle={selected ? (en ? selected.descEn : selected.descZh) : undefined}
        badge={selected ? (selected.status === "archived" && en ? "Archive" : en ? selected.tagEn : selected.tagZh) : undefined}
        images={selected?.images?.map((img) => ({ src: img.src, alt: en ? img.altEn : img.altZh })) ?? []}
        index={shotIndex}
        direction={slideDirection}
        onSelectIndex={(nextIndex, dir) => {
          setSlideDirection(dir);
          setShotIndex(nextIndex);
        }}
        actions={selected ? <ProjectLinks project={selected} en={en} size="md" /> : undefined}
        imageRef={dialogImage}
        triggerRef={trigger}
        flight={flight}
        revealed={revealed}
        onFlightComplete={settleFlight}
        en={en}
      />
    </section>
  );
}