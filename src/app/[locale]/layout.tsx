import { NextIntlClientProvider } from "next-intl";
import { getMessages, unstable_setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

import { SiteShell } from "@/components/layout/SiteShell";
import { locales } from "@/i18n/locales";

const supportedLocales = new Set<string>(locales);

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = supportedLocales.has(locale)
    ? (locale as (typeof locales)[number])
    : "en";

  unstable_setRequestLocale(resolvedLocale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={resolvedLocale} messages={messages}>
      <SiteShell locale={resolvedLocale}>{children}</SiteShell>
    </NextIntlClientProvider>
  );
}
