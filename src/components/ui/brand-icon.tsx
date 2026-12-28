import type { SimpleIcon } from "simple-icons";

import { cn } from "@/lib/utils";

export type BrandIconDef = {
  path: string;
  viewBox?: string;
  fillRule?: "nonzero" | "evenodd";
  clipRule?: "nonzero" | "evenodd";
};

export function BrandIcon({
  icon,
  className,
}: {
  icon: SimpleIcon | BrandIconDef;
  className?: string;
}) {
  const viewBox = "viewBox" in icon && icon.viewBox ? icon.viewBox : "0 0 24 24";
  const fillRule = "fillRule" in icon ? icon.fillRule : undefined;
  const clipRule = "clipRule" in icon ? icon.clipRule : undefined;
  return (
    <svg
      data-brand-icon=""
      viewBox={viewBox}
      aria-hidden="true"
      className={cn("size-3 shrink-0", className)}
      fill="currentColor"
    >
      <path d={icon.path} fillRule={fillRule} clipRule={clipRule} />
    </svg>
  );
}
