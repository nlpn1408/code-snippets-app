import { getTranslations } from "next-intl/server";

import { getCurrentUser } from "@/lib/auth";
import { AuthMenu } from "./AuthMenu";
import { LanguageSwitcher } from "./LanguageSwitcher";
import Link from "next/link";

type SiteHeaderProps = {
  locale: string;
};

const navItems = [
  { key: "home", href: "" },
  { key: "snippets", href: "snippets" },
  { key: "tags", href: "tags" },
];

export async function SiteHeader({ locale }: SiteHeaderProps) {
  const [t, user] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getCurrentUser(),
  ]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 py-4 md:px-8">
        <Link href={`/${locale}`} className="flex items-center gap-2 text-lg font-semibold">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            SS
          </span>
          <span className="hidden sm:inline-block">SnippetSphere</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-foreground-muted md:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href ? `/${locale}/${item.href}` : `/${locale}`}
              className="rounded-full px-4 py-2 transition hover:bg-surface-muted hover:text-foreground"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <LanguageSwitcher className="hidden sm:flex" />
          <AuthMenu locale={locale} user={user} />
        </div>
      </div>
    </header>
  );
}
