import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { SnippetCard } from "@/components/snippets/SnippetCard";
import { Badge } from "@/components/ui/Badge";
import { getTagBySlug } from "@/data/db";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) {
    return {};
  }

  return {
    title: `${tag.label} snippets`,
    description: tag.description ?? undefined,
  };
}

export default async function TagDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "tags" });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-8">
        <div className="flex items-center gap-3 text-sm text-foreground-muted">
          <Badge variant={tag.type === "language" ? "accent" : "outline"}>{tag.label}</Badge>
          <span>{t("usage", { count: tag.snippets.length })}</span>
        </div>
        <h1 className="text-3xl font-semibold text-foreground">{tag.label}</h1>
        {tag.description && <p className="text-sm text-foreground-muted">{tag.description}</p>}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {tag.snippets.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-foreground-muted md:col-span-3">
            {t("detailEmpty")}
          </p>
        ) : (
          tag.snippets.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} locale={locale} ctaLabel={t("cardCta")} />
          ))
        )}
      </div>
    </div>
  );
}

