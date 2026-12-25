"use client";

import type { KubaiIconComponent } from "kubai-icons-react";
import {
  ArrowUp as KubaiArrowUp,
  ArrowUpRight as KubaiArrowUpRight,
  Calendar as KubaiCalendar,
  Check as KubaiCheck,
  ChevronDown as KubaiChevronDown,
  ChevronLeft as KubaiChevronLeft,
  ChevronRight as KubaiChevronRight,
  ChevronUp as KubaiChevronUp,
  Clock as KubaiClock,
  Code as KubaiCode,
  Component as KubaiComponent,
  Copy as KubaiCopy,
  FileText as KubaiFileText,
  FolderGit as KubaiFolderGit,
  GitBranch as KubaiGitBranch,
  ImageDown as KubaiImageDown,
  Languages as KubaiLanguages,
  Link2 as KubaiLink2,
  Mail as KubaiMail,
  Monitor as KubaiMonitor,
  Moon as KubaiMoon,
  Pause as KubaiPause,
  Play as KubaiPlay,
  QrCode as KubaiQrCode,
  Quote as KubaiQuote,
  Rss as KubaiRss,
  Search as KubaiSearch,
  Sliders as KubaiSliders,
  Sparkles as KubaiSparkles,
  SquarePlay as KubaiSquarePlay,
  Sun as KubaiSun,
  Target as KubaiTarget,
  Terminal as KubaiTerminal,
  Trophy as KubaiTrophy,
  User as KubaiUser,
  X as KubaiX,
} from "kubai-icons-react/line";
import { useEffect, useRef, useState, type ComponentType, type MouseEvent, type Ref, type SVGProps } from "react";
import type { Animation, UseAnimationsProps } from "react-useanimations";

import { cn } from "@/lib/utils";

type IconProps = Omit<SVGProps<SVGSVGElement>, "color" | "ref"> & {
  size?: number | string;
  color?: string;
};
type AnimationLoader = () => Promise<{ default: Animation }>;
type IconPlayer = { Player: ComponentType<UseAnimationsProps>; animation: Animation };

const iconTriggers = "button, a, [role^='menuitem'], [role='option'], [role='radio'], [cmdk-item], [data-slot='badge']";

/** 统一包装 Kubai Line 图标：绑定最近交互控件的悬停/聚焦来触发原生动效，支持减少动态效果。 */
function createKubaiWrapper(Icon: KubaiIconComponent) {
  return function AnimatedKubaiIcon({
    size = 24,
    color = "currentColor",
    strokeWidth = 1.75,
    className,
    ...props
  }: IconProps) {
    const iconRef = useRef<SVGSVGElement>(null);
    const [active, setActive] = useState(false);

    useEffect(() => {
      const element = iconRef.current;
      if (!element) return;

      const trigger = element.closest(iconTriggers) ?? element;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let hovered = false;
      let focused = false;

      function sync() {
        setActive(!reducedMotion.matches && (hovered || focused) && Boolean(element?.getClientRects().length));
      }

      function enter(event: Event) {
        if ((event as PointerEvent).pointerType === "touch") return;
        hovered = true;
        sync();
      }

      function leave() {
        hovered = false;
        sync();
      }

      function focus() {
        focused = trigger.matches(":focus-visible");
        sync();
      }

      function blur() {
        focused = false;
        sync();
      }

      trigger.addEventListener("pointerenter", enter);
      trigger.addEventListener("pointerleave", leave);
      trigger.addEventListener("focusin", focus);
      trigger.addEventListener("focusout", blur);
      reducedMotion.addEventListener("change", sync);
      hovered = window.matchMedia("(hover: hover)").matches && trigger.matches(":hover");
      focus();

      return () => {
        trigger.removeEventListener("pointerenter", enter);
        trigger.removeEventListener("pointerleave", leave);
        trigger.removeEventListener("focusin", focus);
        trigger.removeEventListener("focusout", blur);
        reducedMotion.removeEventListener("change", sync);
      };
    }, []);

    const numericStroke = typeof strokeWidth === "number" ? strokeWidth : Number(strokeWidth) || 1.75;
    return (
      <Icon
        ref={iconRef}
        size={size}
        color={color}
        strokeWidth={numericStroke}
        trigger="none"
        hover={active}
        aria-hidden={props["aria-label"] || props["aria-labelledby"] ? undefined : true}
        {...props}
        className={cn("shrink-0", className)}
      />
    );
  };
}

/** 汉堡菜单保留原有 react-useanimations 动效。 */
function createMenuIcon(name: string, load: AnimationLoader) {
  return function AnimatedMenuIcon({ size = 24, className, children, ...props }: IconProps) {
    const icon = useRef<SVGSVGElement>(null);
    const [active, setActive] = useState(false);
    const [motion, setMotion] = useState<IconPlayer | null>(null);

    useEffect(() => {
      const element = icon.current;
      if (!element) return;

      const trigger = element.closest(iconTriggers) ?? element;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let hovered = false;
      let focused = false;
      let requested = false;
      let mounted = true;

      function sync() {
        const next = !reducedMotion.matches && (hovered || focused) && Boolean(element?.getClientRects().length);
        setActive(next);
        if (!next || requested) return;

        requested = true;
        void Promise.all([import("react-useanimations"), load()])
          .then(([player, data]) => {
            if (mounted) setMotion({ Player: player.default, animation: data.default });
          })
          .catch(() => { requested = false; });
      }

      function enter(event: Event) {
        if ((event as PointerEvent).pointerType === "touch") return;
        hovered = true;
        sync();
      }

      function leave() { hovered = false; sync(); }
      function focus() { focused = trigger.matches(":focus-visible"); sync(); }
      function blur() { focused = false; sync(); }

      trigger.addEventListener("pointerenter", enter);
      trigger.addEventListener("pointerleave", leave);
      trigger.addEventListener("focusin", focus);
      trigger.addEventListener("focusout", blur);
      reducedMotion.addEventListener("change", sync);
      hovered = window.matchMedia("(hover: hover)").matches && trigger.matches(":hover");
      focus();

      return () => {
        mounted = false;
        trigger.removeEventListener("pointerenter", enter);
        trigger.removeEventListener("pointerleave", leave);
        trigger.removeEventListener("focusin", focus);
        trigger.removeEventListener("focusout", blur);
        reducedMotion.removeEventListener("change", sync);
      };
    }, []);

    useEffect(() => {
      const layer = icon.current?.querySelector(".site-icon-animation");
      if (!layer) return;

      function play() {
        if (!layer?.firstElementChild) return false;
        layer.dispatchEvent(new window.MouseEvent(active ? "mouseover" : "mouseout", { bubbles: true }));
        return true;
      }

      if (play()) return;
      const observer = new MutationObserver(() => { if (play()) observer.disconnect(); });
      observer.observe(layer, { childList: true });
      return () => observer.disconnect();
    }, [active, motion]);

    const Player = motion?.Player;
    return (
      <svg
        aria-hidden={props["aria-label"] || props["aria-labelledby"] ? undefined : true}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
        ref={icon}
        className={cn("site-icon", className)}
      >
        <use href={`/interface-icons.svg#${name}`} width="24" height="24" />
        {children}
        {Player && motion && (
          <Player
            animation={motion.animation}
            interaction="hover"
            render={(events, layer) => (
              <g
                aria-hidden
                className="site-icon-animation"
                data-useanimations=""
                fill="none"
                stroke="none"
                ref={layer.ref as unknown as Ref<SVGGElement>}
                onMouseEnter={(event) => events.onMouseEnter(event as unknown as MouseEvent<HTMLElement>)}
                onMouseLeave={(event) => events.onMouseLeave(event as unknown as MouseEvent<HTMLElement>)}
              />
            )}
          />
        )}
      </svg>
    );
  };
}

export const ArrowUp = createKubaiWrapper(KubaiArrowUp);
export const ArrowUpRight = createKubaiWrapper(KubaiArrowUpRight);
export const Calendar = createKubaiWrapper(KubaiCalendar);
export const Check = createKubaiWrapper(KubaiCheck);
export const CheckIcon = Check;
export const ChevronDown = createKubaiWrapper(KubaiChevronDown);
export const ChevronLeft = createKubaiWrapper(KubaiChevronLeft);
export const ChevronRight = createKubaiWrapper(KubaiChevronRight);
export const ChevronRightIcon = ChevronRight;
export const ChevronUp = createKubaiWrapper(KubaiChevronUp);
export const Clock = createKubaiWrapper(KubaiClock);
export const Code2 = createKubaiWrapper(KubaiCode);
export const Component = createKubaiWrapper(KubaiComponent);
export const Copy = createKubaiWrapper(KubaiCopy);
export const FileText = createKubaiWrapper(KubaiFileText);
export const FolderGit2 = createKubaiWrapper(KubaiFolderGit);
export const GithubIcon = createKubaiWrapper(KubaiGitBranch);
export const ImageDown = createKubaiWrapper(KubaiImageDown);
export const Languages = createKubaiWrapper(KubaiLanguages);
export const Link2 = createKubaiWrapper(KubaiLink2);
export const Mail = createKubaiWrapper(KubaiMail);
export const Menu = createMenuIcon("menu", () => import("react-useanimations/lib/menu"));
export const Monitor = createKubaiWrapper(KubaiMonitor);
export const Moon = createKubaiWrapper(KubaiMoon);
export const Pause = createKubaiWrapper(KubaiPause);
export const Play = createKubaiWrapper(KubaiPlay);
export const QrCode = createKubaiWrapper(KubaiQrCode);
export const Quote = createKubaiWrapper(KubaiQuote);
export const Rss = createKubaiWrapper(KubaiRss);
export const Search = createKubaiWrapper(KubaiSearch);
export const SearchIcon = Search;
export const SlidersHorizontal = createKubaiWrapper(KubaiSliders);
export const Sparkles = createKubaiWrapper(KubaiSparkles);
export const SquarePlay = createKubaiWrapper(KubaiSquarePlay);
export const Sun = createKubaiWrapper(KubaiSun);
export const Target = createKubaiWrapper(KubaiTarget);
export const Terminal = createKubaiWrapper(KubaiTerminal);
export const Trophy = createKubaiWrapper(KubaiTrophy);
export const User = createKubaiWrapper(KubaiUser);
export const XIcon = createKubaiWrapper(KubaiX);
