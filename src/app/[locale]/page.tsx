import type { Metadata } from "next";


import { getTranslations } from "next-intl/server";

import { SnippetCard } from "@/components/snippets/SnippetCard";

import {
  getRecentSnippets,
  getTrendingTags,
  listFeaturedSnippets,
  listSnippets,
} from "@/data/db";
import type { TagWithUsage } from "@/data/types";
import Link from "next/link";

export const metadata: Metadata = {
  description:
    "Discover, share, and analyze code snippets with instant complexity estimates.",
};

export default async function LocaleHomePage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });

  const [featuredSnippets, trendingTags, recentSnippets, allSnippets] =
    await Promise.all([
      listFeaturedSnippets(3),
      getTrendingTags(8),
      getRecentSnippets(4),
      listSnippets({}),
    ]);

  const metrics = [
    {
      label: t("metrics.snippets"),
      value: allSnippets.length,
    },
    {
      label: t("metrics.languages"),
      value: new Set(allSnippets.map((snippet) => snippet.language)).size,
    },
    {
      label: t("metrics.creators"),
      value: new Set(allSnippets.map((snippet) => snippet.author.id)).size,
    },
  ];

  return (
    <div className="flex flex-col gap-16">
      <section className="grid gap-10 rounded-[var(--radius-card)] bg-surface-contrast/70 p-8 shadow-elevated md:grid-cols-[2fr_1fr] md:p-12">
        <div className="flex flex-col gap-6">
          <span className="w-max rounded-full bg-accent/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {t("hero.eyebrow")}
          </span>
          <h1 className="text-3xl font-semibold text-foreground sm:text-5xl">
            {t("hero.title")}
          </h1>
          <p className="text-base text-foreground-muted sm:text-lg">
            {t("hero.description")}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/${locale}/snippets/new`}
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground shadow-sm transition hover:bg-accent/90"
            >
              {t("hero.primaryAction")}
            </Link>
            <Link
              href={`/${locale}/snippets`}
              className="inline-flex h-12 items-center justify-center rounded-full border border-border px-6 text-sm font-semibold text-foreground transition hover:bg-surface-muted"
            >
              {t("hero.secondaryAction")}
            </Link>
          </div>
          <dl className="grid gap-4 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-border/80 bg-surface px-4 py-5"
              >
                <dt className="text-xs uppercase tracking-wide text-foreground-muted">
                  {metric.label}
                </dt>
                <dd className="text-2xl font-semibold text-foreground">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border/60 bg-surface px-6 py-8">
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">
              {t("side.highlightTitle")}
            </h2>
            <p className="text-sm text-foreground-muted">
              {t("side.highlightSubtitle")}
            </p>
          </div>
          <div className="flex flex-col gap-3 text-sm text-foreground-muted">
            <span>{t("side.calloutOne")}</span>
            <span>{t("side.calloutTwo")}</span>
            <span>{t("side.calloutThree")}</span>
          </div>
          <Link
            href={`/${locale}/tags`}
            className="inline-flex items-center gap-2 text-sm font-medium text-accent transition hover:text-accent/80"
          >
            {t("side.cta")}
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              {t("featured.title")}
            </h2>
            <p className="text-sm text-foreground-muted">
              {t("featured.subtitle")}
            </p>
          </div>
          <Link
            href={`/${locale}/snippets`}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition hover:bg-surface-muted"
          >
            {t("featured.cta")}
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {featuredSnippets.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-center text-sm text-foreground-muted md:col-span-3">
              {t("featured.empty")}
            </p>
          ) : (
            featuredSnippets.map((snippet) => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                locale={locale}
                ctaLabel={t("featured.cardCta")}
              />
            ))
          )}
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <TrendingTags locale={locale} tags={trendingTags} />
        <RecentSnippets locale={locale} snippets={recentSnippets} />
      </section>
    </div>
  );
}

async function TrendingTags({
  tags,
  locale,
}: {
  tags: TagWithUsage[];
  locale: string;
}) {
  const t = await getTranslations({ locale, namespace: "home.trending" });

  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            {t("title")}
          </h3>
          <p className="text-sm text-foreground-muted">{t("subtitle")}</p>
        </div>
        <Link
          href={`/${locale}/tags`}
          className="text-sm font-medium text-accent transition hover:text-accent/80"
        >
          {t("viewAll")}
        </Link>
      </div>
      <div className="flex flex-wrap gap-3">
        {tags.length === 0 ? (
          <p className="text-sm text-foreground-muted">{t("empty")}</p>
        ) : (
          tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/${locale}/tags/${tag.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-surface-muted"
            >
              <span>{tag.label}</span>
              <span className="text-xs text-foreground-muted">{tag.usage}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

async function RecentSnippets({
  snippets,
  locale,
}: {
  snippets: Awaited<ReturnType<typeof getRecentSnippets>>;
  locale: string;
}) {
  const t = await getTranslations({ locale, namespace: "home.recent" });

  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{t("title")}</h3>
        <p className="text-sm text-foreground-muted">{t("subtitle")}</p>
      </div>
      <ul className="flex flex-col gap-4">
        {snippets.length === 0 ? (
          <li className="text-sm text-foreground-muted">{t("empty")}</li>
        ) : (
          snippets.map((snippet) => (
            <li
              key={snippet.id}
              className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-surface px-4 py-4"
            >
              <Link
                href={`/${locale}/snippets/${snippet.slug}`}
                className="text-base font-semibold text-foreground transition hover:text-accent"
              >
                {snippet.title}
              </Link>
              <p className="text-sm text-foreground-muted line-clamp-2">
                {snippet.description}
              </p>
              <div className="flex items-center gap-3 text-xs text-foreground-muted">
                <span>{snippet.language}</span>
                <span>•</span>
                <span>
                  {new Date(snippet.updatedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
