"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { locales } from "@/i18n/locales";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("language");

  return (
    <label className={cn("flex items-center gap-2 text-sm", className)}>
      <span className="text-foreground-muted font-medium">{t("label")}</span>
      <select
        className="rounded-full border border-border bg-surface-contrast px-3 py-1 text-sm"
        value={locale}
        onChange={(event) => {
          const nextLocale = event.target.value;
          if (nextLocale === locale) return;

          const segments = pathname.split("/").filter(Boolean);
          if (segments.length > 0) {
            segments[0] = nextLocale;
          }
          const nextPath = `/${segments.join("/")}`;
          const query = searchParams.toString();

          router.push((query ? `${nextPath}?${query}` : nextPath) as Route);
        }}
      >
        {locales.map((item) => (
          <option key={item} value={item}>
            {t(item)}
          </option>
        ))}
      </select>
    </label>
  );
}
