"use client";

import {
  ArrowUpRight,
  FolderGit2,
  Languages,
  Link2,
  Mail,
  Moon,
  Search,
  Target,
  Trophy,
  User,
  XIcon,
} from "@/components/animated-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type SVGProps,
} from "react";

import { useLanguage } from "@/components/language-provider";
import { PROJECTS } from "@/lib/projects";
import { cn, scrollBehavior } from "@/lib/utils";

type SearchIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

type SearchItem = {
  id: string;
  label: string;
  sublabel?: string;
  keywords: string[];
  icon: SearchIcon;
  external?: boolean;
  onSelect: () => void;
};

type SearchGroup = {
  key: string;
  heading: string;
  items: SearchItem[];
};

function matchesQuery(item: SearchItem, q: string): boolean {
  if (!q) return true;
  if (item.label.toLowerCase().includes(q)) return true;
  if (item.sublabel?.toLowerCase().includes(q)) return true;
  return item.keywords.some((kw) => kw.toLowerCase().includes(q));
}

export function NavSearch() {
  const { locale, t, toggle: toggleLocale } = useLanguage();
  const zh = locale === "zh";
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const expanded = open || query.length > 0;
  const normalizedQuery = query.trim().toLowerCase();

  const groups = useMemo<SearchGroup[]>(() => {
    const jumpTo = (id: string) => {
      if (pathname === "/") {
        document.getElementById(id)?.scrollIntoView({
          behavior: scrollBehavior(),
          block: "start",
        });
      } else {
        router.push(`/#${id}`);
      }
    };

    const sectionItems: SearchItem[] = [
      {
        id: "section-about",
        label: t.about.title,
        keywords: ["about", "关于", "介绍", "技能", "工具", "nextstep", "界面生态", "intereco"],
        icon: User,
        onSelect: () => jumpTo("about"),
      },
      {
        id: "section-focus",
        label: t.services.title,
        keywords: ["focus", "专注", "设计", "开发", "运维", "影像", "摄影", "航拍"],
        icon: Target,
        onSelect: () => jumpTo("focus"),
      },
      {
        id: "section-projects",
        label: t.projects.title,
        keywords: ["projects", "项目", "作品", "github"],
        icon: FolderGit2,
        onSelect: () => router.push("/projects"),
      },
      {
        id: "section-contributions",
        label: t.contributions.title,
        keywords: ["contributions", "贡献", "github", "热力图"],
        icon: Trophy,
        onSelect: () => jumpTo("contributions"),
      },
      {
        id: "section-contact",
        label: t.contact.title,
        keywords: ["contact", "联系", "email", "邮箱", "bonjour", "afdian", "爱发电"],
        icon: Mail,
        onSelect: () => jumpTo("contact"),
      },
      {
        id: "section-friends",
        label: t.friends.title,
        keywords: ["friends", "友链", "友情链接"],
        icon: Link2,
        onSelect: () => router.push("/friends"),
      },
    ].filter((item) => matchesQuery(item, normalizedQuery));

    const projectItems: SearchItem[] = normalizedQuery
      ? PROJECTS.map<SearchItem>((project) => {
          const title = zh ? project.name : project.nameEn;
          const desc = zh ? project.descZh : project.descEn;
          return {
            id: `project-${project.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            label: title,
            sublabel: desc,
            keywords: [
              project.name,
              project.nameEn,
              project.descZh,
              project.descEn,
              project.tagZh,
              project.tagEn,
            ],
            icon: FolderGit2,
            external: Boolean(project.url),
            onSelect: () => {
              if (project.url) {
                window.open(project.url, "_blank", "noopener,noreferrer");
              } else {
                router.push("/projects");
              }
            },
          };
        })
          .filter((item) => matchesQuery(item, normalizedQuery))
          .slice(0, 5)
      : [];

    const actionItems: SearchItem[] = [
      {
        id: "action-theme",
        label: t.cmdk.toggleTheme,
        keywords: ["theme", "主题", "深色", "浅色", "dark", "light"],
        icon: Moon,
        onSelect: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "action-lang",
        label: t.cmdk.toggleLang,
        keywords: ["language", "语言", "中文", "english", "zh", "en"],
        icon: Languages,
        onSelect: () => toggleLocale(),
      },
    ].filter((item) => matchesQuery(item, normalizedQuery));

    const result: SearchGroup[] = [];
    if (sectionItems.length) {
      result.push({ key: "sections", heading: t.cmdk.nav, items: sectionItems });
    }
    if (projectItems.length) {
      result.push({ key: "projects", heading: t.projects.title, items: projectItems });
    }
    if (actionItems.length) {
      result.push({ key: "actions", heading: t.cmdk.actions, items: actionItems });
    }
    return result;
  }, [normalizedQuery, pathname, resolvedTheme, router, setTheme, t, toggleLocale, zh]);

  const { flatItems, indexedGroups } = useMemo(() => {
    const flat = groups.flatMap((group) => group.items);
    let offset = 0;
    const indexed = groups.map((group) => {
      const start = offset;
      offset += group.items.length;
      return { ...group, items: group.items.map((item, i) => ({ item, idx: start + i })) };
    });
    return { flatItems: flat, indexedGroups: indexed };
  }, [groups]);
  const safeIndex =
    activeIndex >= 0 && flatItems.length ? Math.min(activeIndex, flatItems.length - 1) : -1;
  const activeItem = safeIndex >= 0 ? flatItems[safeIndex] : undefined;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      if (document.activeElement === inputRef.current) {
        setOpen(false);
        inputRef.current?.blur();
      } else {
        setOpen(true);
        inputRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const runItem = useCallback((item: SearchItem) => {
    setQuery("");
    setActiveIndex(-1);
    setOpen(false);
    inputRef.current?.blur();
    item.onSelect();
  }, []);

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) setOpen(true);
      if (flatItems.length) {
        setActiveIndex((prev) => (prev < 0 ? 0 : (prev + 1) % flatItems.length));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      if (flatItems.length) {
        setActiveIndex((prev) => (prev < 0 ? flatItems.length - 1 : (prev - 1 + flatItems.length) % flatItems.length));
      }
    } else if (event.key === "Enter") {
      const target = activeItem ?? (query.trim() ? flatItems[0] : undefined);
      if (open && target) {
        event.preventDefault();
        runItem(target);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (query) {
        setQuery("");
        setActiveIndex(-1);
      } else {
        setOpen(false);
        setActiveIndex(-1);
        inputRef.current?.blur();
      }
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(event.relatedTarget as Node)) {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative" onBlur={handleBlur}>
      <div
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
        className={cn(
          "nav-glass flex h-9 items-center rounded-full text-sm text-muted-foreground transition-[width,padding] duration-200 ease-out focus-within:ring-2 focus-within:ring-ring",
          expanded
            ? "w-[min(12.5rem,calc(100vw-9.5rem))] gap-2 px-3 sm:w-64"
            : "size-9 cursor-pointer justify-center p-0 sm:w-44 sm:cursor-text sm:justify-start sm:gap-2 sm:px-3"
        )}
      >
        <Search aria-hidden className="size-4 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-label={zh ? "搜索板块、项目或操作" : "Search sections, projects, or actions"}
          aria-expanded={open}
          aria-controls="nav-search-listbox"
          aria-activedescendant={open && activeItem ? `nav-search-opt-${activeItem.id}` : undefined}
          placeholder={open ? t.cmdk.placeholder : zh ? "搜索" : "Search"}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            setActiveIndex(nextQuery.trim() ? 0 : -1);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          className={cn(
            "min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none",
            expanded ? "flex-1" : "w-0 opacity-0 sm:w-auto sm:flex-1 sm:opacity-100"
          )}
        />
        {query ? (
          <button
            type="button"
            aria-label={zh ? "清空搜索" : "Clear search"}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              setQuery("");
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
          >
            <XIcon aria-hidden className="size-3.5" />
          </button>
        ) : (
          !open && (
            <kbd
              aria-hidden
              className="hidden shrink-0 pl-1 font-sans text-xs text-muted-foreground/70 sm:inline-flex"
            >
              Ctrl K
            </kbd>
          )
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="nav-search-listbox"
            role="listbox"
            aria-label={zh ? "搜索结果" : "Search results"}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
            onMouseLeave={() => setActiveIndex(-1)}
            className="fixed inset-x-4 top-[4.5rem] z-50 overflow-hidden rounded-2xl border border-border/70 bg-popover/95 p-1.5 shadow-xl backdrop-blur-2xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-80"
          >
            <div className="max-h-[min(22rem,65dvh)] overflow-y-auto">
              {indexedGroups.length === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                  {t.cmdk.empty}
                </div>
              ) : (
                indexedGroups.map((group) => (
                  <div key={group.key} className="not-first:mt-1.5">
                    <div className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
                      {group.heading}
                    </div>
                    {group.items.map(({ item, idx }) => {
                      const active = idx === safeIndex;
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          id={`nav-search-opt-${item.id}`}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => runItem(item)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors",
                            active
                              ? "bg-muted text-foreground"
                              : "text-foreground/85 hover:bg-muted/70"
                          )}
                        >
                          <ItemIcon
                            aria-hidden
                            className="size-4 shrink-0 text-muted-foreground"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{item.label}</span>
                            {item.sublabel && (
                              <span className="block truncate text-xs text-muted-foreground">
                                {item.sublabel}
                              </span>
                            )}
                          </span>
                          {item.external && (
                            <ArrowUpRight
                              aria-hidden
                              className="size-3.5 shrink-0 text-muted-foreground"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
