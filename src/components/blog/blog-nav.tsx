import type { ReactNode } from "react";

import { HomeNav } from "@/components/home-nav";

export function BlogNav({ menu }: { menu?: ReactNode }) {
  return <HomeNav menu={menu} />;
}
