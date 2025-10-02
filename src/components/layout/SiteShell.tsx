import type { ReactNode } from "react";

import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function SiteShell({ children, locale }: { children: ReactNode; locale: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <SiteHeader locale={locale} />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8 md:py-16">
          {children}
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
