import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { listTagsWithUsage } from "@/data/db";
import type { TagWithUsage } from "@/data/types";
import Link from "next/link";



export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tags" });
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function TagsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tags" });
  const tags = await listTagsWithUsage();

  const languages = tags.filter((tag) => tag.type === "language");
  const topics = tags.filter((tag) => tag.type === "topic");

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">{t("title")}</h1>
        <p className="text-sm text-foreground-muted">{t("subtitle")}</p>
      </div>

      <TagSection
        locale={locale}
        title={t("languages.title")}
        description={t("languages.subtitle")}
        emptyLabel={t("languages.empty")}
        tags={languages}
      />
      <TagSection
        locale={locale}
        title={t("topics.title")}
        description={t("topics.subtitle")}
        emptyLabel={t("topics.empty")}
        tags={topics}
      />
    </div>
  );
}

function TagSection({
  locale,
  title,
  description,
  emptyLabel,
  tags,
}: {
  locale: string;
  title: string;
  description: string;
  emptyLabel: string;
  tags: TagWithUsage[];
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-foreground-muted">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tags.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-center text-sm text-foreground-muted sm:col-span-2 lg:col-span-3">
            {emptyLabel}
          </p>
        ) : (
          tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/${locale}/tags/${tag.slug}`}
              className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-surface-contrast/80 p-5 transition hover:border-accent"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground">{tag.label}</span>
                <span className="text-foreground-muted">{tag.usage}</span>
              </div>
              <p className="text-xs text-foreground-muted">{tag.description}</p>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
