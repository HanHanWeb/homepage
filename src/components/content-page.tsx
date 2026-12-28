import type { ReactNode } from "react";

import { CursorSpotlight } from "@/components/cursor-spotlight";

export function ContentPage({ children }: { children: ReactNode }) {
  return (
    <CursorSpotlight className="site-container home-content relative z-10 flex flex-1 flex-col pt-24 pb-16">
      {children}
    </CursorSpotlight>
  );
}
