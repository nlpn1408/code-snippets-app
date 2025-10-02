import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SnippetCard } from "@/components/snippets/SnippetCard";
import { Input } from "@/components/ui/Input";
import { listLanguages, listSnippets, listTagsWithUsage } from "@/data/db";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";



export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: "snippets" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function SnippetsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: { q?: string; language?: string; tag?: string };
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "snippets" });

  const [snippets, languages, tags, user] = await Promise.all([
    listSnippets({
      query: searchParams.q,
      language: searchParams.language,
      tagSlug: searchParams.tag,
    }),
    listLanguages(),
    listTagsWithUsage(),
    getCurrentUser(),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">{t("title")}</h1>
          <p className="text-sm text-foreground-muted">{t("description")}</p>
        </div>
        {user && (
          <Link
            href={`/${locale}/snippets/new`}
            className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90"
          >
            {t("create")}
          </Link>
        )}
      </div>

      <form className="grid gap-4 rounded-2xl border border-border/60 bg-surface-contrast/80 p-6 md:grid-cols-4" method="get">
        <label className="flex flex-col gap-2 md:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
            {t("filters.searchLabel")}
          </span>
          <Input name="q" placeholder={t("filters.searchPlaceholder") ?? ""} defaultValue={searchParams.q ?? ""} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
            {t("filters.languageLabel")}
          </span>
          <select
            name="language"
            defaultValue={searchParams.language ?? ""}
            className="h-11 rounded-lg border border-border bg-surface-contrast px-3 text-sm"
          >
            <option value="">{t("filters.languageAll")}</option>
            {languages.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
            {t("filters.tagLabel")}
          </span>
          <select
            name="tag"
            defaultValue={searchParams.tag ?? ""}
            className="h-11 rounded-lg border border-border bg-surface-contrast px-3 text-sm"
          >
            <option value="">{t("filters.tagAll")}</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.slug}>
                {tag.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end justify-end gap-3">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90"
          >
            {t("filters.apply")}
          </button>
          <Link
            href={`/${locale}/snippets`}
            className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground transition hover:bg-surface-muted"
          >
            {t("filters.reset")}
          </Link>
        </div>
      </form>

      <div className="grid gap-6 md:grid-cols-3">
        {snippets.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-foreground-muted md:col-span-3">
            {t("empty")}
          </p>
        ) : (
          snippets.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} locale={locale} ctaLabel={t("card.cta")} />
          ))
        )}
      </div>
    </div>
  );
}
