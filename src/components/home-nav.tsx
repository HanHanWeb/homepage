"use client";

import { Menu, Monitor, Moon, Search, Sun, XIcon } from "@/components/animated-icons";
import type { KubaiIconComponent } from "kubai-icons-react";
import { Clock, Contact, Focus, ScanUser } from "kubai-icons-react/line";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/language-provider";
import OptionWheel from "@/components/ui/option-wheel";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { cn, scrollBehavior } from "@/lib/utils";

const navLink = "inline-flex min-h-9 items-center justify-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-[color,background-color,border-color,box-shadow] duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";
const navOffset = "0.5rem";
const navHeight = "3.5rem";
const navBlurHeight = `calc(${navOffset} + max(10vh, ${navHeight} + 1.5rem) + 0.5rem)`;
const settingsRow = "flex min-h-11 items-center justify-between gap-3 px-2.5 py-1";
const settingsSegments = "flex shrink-0 items-center gap-0.5 rounded-full bg-muted p-0.5";
const wheelEdgeMask =
  "linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.15) 4%, rgb(0 0 0 / 0.5) 9%, rgb(0 0 0 / 0.85) 14%, black 20%, black 80%, rgb(0 0 0 / 0.85) 86%, rgb(0 0 0 / 0.5) 91%, rgb(0 0 0 / 0.15) 96%, transparent 100%)";
const wheelIconVariants = {
  enter: (dir: number) => ({ opacity: 0, y: dir * 18, scale: 0.92, filter: "blur(8px)" }),
  center: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  exit: (dir: number) => ({ opacity: 0, y: dir * -18, scale: 0.92, filter: "blur(8px)" }),
};

/** 菜单对侧图标：挂载入场时自动触发一次 Kubai 原生微动效，并支持悬停重播；
 * 颜色保持不透明、整体透明度作用于 <svg> 元素，避免路径相交处透明度叠加发亮/发暗。 */
function MenuSectionIcon({
  icon: Icon,
  hovered,
  reducedMotion,
}: {
  icon: KubaiIconComponent;
  hovered: boolean;
  reducedMotion: boolean | null;
}) {
  const [introPlaying, setIntroPlaying] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const playTimer = window.setTimeout(() => setIntroPlaying(true), 80);
    const settleTimer = window.setTimeout(() => setIntroPlaying(false), 1350);
    return () => {
      window.clearTimeout(playTimer);
      window.clearTimeout(settleTimer);
    };
  }, [reducedMotion]);

  return (
    <Icon
      size={136}
      color="currentColor"
      strokeWidth={1.25}
      trigger="none"
      hover={reducedMotion ? false : introPlaying || hovered}
      aria-hidden
    />
  );
}

export function HomeNav({ menu }: { menu?: ReactNode }) {
  const { locale, t, setLocale } = useLanguage();
  const { theme, setTheme } = useTheme();
  const zh = locale === "zh";
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [wheelState, setWheelState] = useState({ index: 1, dir: 1 });
  const [iconHovered, setIconHovered] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeMenuRef = useRef<HTMLButtonElement | null>(null);
  const wasMenuOpenRef = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const items = [
    { href: "/", label: zh ? "首页" : "Home" },
    { href: "/projects", label: t.projects.title },
    { href: "/friends", label: t.friends.title },
  ];
  const sections = useMemo(
    () => [
      { id: "about", label: t.about.title, icon: ScanUser },
      { id: "focus", label: t.services.title, icon: Focus },
      { id: "contributions", label: t.contributions.title, icon: Clock },
      { id: "contact", label: t.contact.title, icon: Contact },
    ] as const,
    [t.about.title, t.services.title, t.contributions.title, t.contact.title]
  );
  const sectionLabels = useMemo(() => sections.map((s) => s.label), [sections]);
  const activeSection = sections[wheelState.index] ?? sections[1];
  const themeOptions = [
    { value: "light", icon: Sun, label: zh ? "浅色" : "Light" },
    { value: "dark", icon: Moon, label: zh ? "深色" : "Dark" },
    { value: "system", icon: Monitor, label: zh ? "跟随系统" : "System" },
  ] as const;
  const isActive = (href: string) => href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    if (!menuOpen) {
      if (wasMenuOpenRef.current) {
        wasMenuOpenRef.current = false;
        menuTriggerRef.current?.focus();
      }
      return;
    }

    wasMenuOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = requestAnimationFrame(() => closeMenuRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const jumpToSection = (index: number) => {
    const section = sections[index];
    if (!section) return;
    document.body.style.overflow = "";
    setMenuOpen(false);
    if (pathname === "/") {
      requestAnimationFrame(() => {
        document.getElementById(section.id)?.scrollIntoView({
          behavior: scrollBehavior(),
          block: "start",
        });
      });
    } else {
      router.push(`/#${section.id}`);
    }
  };

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-40">
        <ProgressiveBlur position="top" height={navBlurHeight} />
      </div>
      <header style={{ top: navOffset }} className="fixed inset-x-0 z-[47]">
        <nav aria-label={zh ? "主导航" : "Main navigation"} style={{ height: navHeight }} className="site-container flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 lg:gap-10">
            <Link href="/" aria-label={zh ? "Han · 首页" : "Han · Home"} className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Image src="/icon.png" alt="" width={28} height={28} className="size-7 rounded-full object-cover" />
              Han
            </Link>
            <div className="hidden items-center gap-1 md:flex">
              {items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(navLink, active ? "nav-glass text-foreground" : "nav-pill")}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" aria-label={zh ? "搜索与快捷操作" : "Search and quick actions"} aria-haspopup="dialog" onClick={() => document.dispatchEvent(new Event("open-command-palette"))} className="inline-flex size-9 shrink-0 items-center justify-center gap-2 rounded-full nav-glass p-0 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto sm:min-w-36 sm:justify-start sm:px-3">
              <Search aria-hidden className="size-4" />
              <span className="hidden sm:inline">{zh ? "搜索" : "Search"}</span>
              <kbd aria-hidden className="ml-auto hidden pl-1 font-sans text-xs text-muted-foreground/70 sm:inline-flex">Ctrl K</kbd>
            </button>
            <button
              ref={menuTriggerRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="fullscreen-menu"
              aria-label={zh ? "打开导航菜单" : "Open navigation menu"}
              onClick={() => {
                setWheelState({ index: 1, dir: 1 });
                setIconHovered(false);
                setMenuOpen(true);
              }}
              className="flex size-9 shrink-0 items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Menu aria-hidden className="size-[18px]" />
            </button>
          </div>
        </nav>
      </header>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label={zh ? "全屏导航菜单" : "Navigation menu"}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-[60] flex flex-col bg-background/95 backdrop-blur-2xl"
          >
            <div style={{ paddingTop: navOffset }}>
              <div style={{ height: navHeight }} className="site-container flex items-center justify-between gap-2 md:gap-4">
                <div className="flex min-w-0 items-center gap-3 md:gap-6 lg:gap-10">
                  <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image src="/icon.png" alt="" width={28} height={28} className="size-7 rounded-full object-cover" />
                    Han
                  </Link>
                  <div className="flex items-center gap-0.5 md:gap-1">
                    {items.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMenuOpen(false)}
                          className={cn(navLink, "px-2.5 md:px-4", active ? "nav-glass text-foreground" : "nav-pill")}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
                <button
                  ref={closeMenuRef}
                  type="button"
                  aria-label={zh ? "关闭导航菜单" : "Close navigation menu"}
                  onClick={() => setMenuOpen(false)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full nav-glass text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon aria-hidden className="size-[18px]" />
                </button>
              </div>
            </div>

            <div className="site-container flex min-h-0 flex-1 items-center gap-8">
              <div
                className="relative h-full min-h-0 min-w-0 flex-1"
                style={{ maskImage: wheelEdgeMask, WebkitMaskImage: wheelEdgeMask }}
              >
                <OptionWheel
                  items={sectionLabels}
                  defaultSelected={1}
                  textColor="var(--muted-foreground)"
                  activeColor="var(--foreground)"
                  side="left"
                  fontSize={isDesktop ? 3 : 2}
                  inset={isDesktop ? 80 : 24}
                  onChange={(nextIndex) =>
                    setWheelState((prev) => ({
                      index: nextIndex,
                      dir: nextIndex >= prev.index ? 1 : -1,
                    }))
                  }
                  onSelect={jumpToSection}
                />
              </div>
              <div className="hidden shrink-0 items-center justify-center pr-8 md:flex lg:pr-16">
                <button
                  type="button"
                  aria-label={activeSection.label}
                  onPointerEnter={() => setIconHovered(true)}
                  onPointerLeave={() => setIconHovered(false)}
                  onFocus={() => setIconHovered(true)}
                  onBlur={() => setIconHovered(false)}
                  onClick={() => jumpToSection(wheelState.index)}
                  className="group relative flex size-52 cursor-pointer items-center justify-center rounded-3xl text-[#2b7fff] transition-colors hover:text-[#4d93ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:size-60"
                >
                  <AnimatePresence mode="wait" custom={wheelState.dir}>
                    <motion.span
                      key={activeSection.id}
                      custom={wheelState.dir}
                      variants={reducedMotion ? undefined : wheelIconVariants}
                      initial={reducedMotion ? { opacity: 1 } : "enter"}
                      animate={reducedMotion ? { opacity: 1 } : "center"}
                      exit={reducedMotion ? { opacity: 0 } : "exit"}
                      transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="relative flex items-center justify-center"
                    >
                      <MenuSectionIcon
                        icon={activeSection.icon}
                        hovered={iconHovered}
                        reducedMotion={reducedMotion}
                      />
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
            </div>

            <div className="site-container py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:flex md:items-center md:justify-between md:gap-8">
              <div className={cn(settingsRow, "px-0")}>
                <span className="text-sm font-normal">{zh ? "外观" : "Appearance"}</span>
                <div role="radiogroup" aria-label={zh ? "外观" : "Appearance"} className={settingsSegments}>
                  {themeOptions.map((option) => {
                    const checked = (theme ?? "system") === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        aria-label={option.label}
                        title={option.label}
                        onClick={() => setTheme(option.value)}
                        className={cn(
                          "inline-flex size-8 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          checked && "border-border bg-background text-foreground shadow-xs"
                        )}
                      >
                        <option.icon aria-hidden className="size-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className={cn(settingsRow, "px-0")}>
                <span className="text-sm font-normal">{zh ? "语言" : "Language"}</span>
                <div role="radiogroup" aria-label={zh ? "语言" : "Language"} className={settingsSegments}>
                  {([
                    { value: "zh", label: "中文" },
                    { value: "en", label: "English" },
                  ] as const).map((option) => {
                    const checked = locale === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => setLocale(option.value)}
                        className={cn(
                          "inline-flex h-8 items-center justify-center rounded-full border border-transparent px-3 text-sm font-normal text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          checked && "border-border bg-background text-foreground shadow-xs"
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {menu && <div className="fixed bottom-6 left-6 z-40 lg:hidden">{menu}</div>}
    </>
  );
}
