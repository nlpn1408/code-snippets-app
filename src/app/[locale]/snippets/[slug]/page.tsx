import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { PageLoader } from "@/components/common/PageLoader";
import { ComplexityBadge } from "@/components/snippets/ComplexityBadge";
import { Badge } from "@/components/ui/Badge";
import { getSnippetBySlug, listSnippets } from "@/data/db";
import type { SnippetWithAuthor } from "@/data/types";
import { getCurrentUser } from "@/lib/auth";

const CodeBlock = dynamic(
  () => import("@/components/snippets/CodeBlock").then((mod) => mod.CodeBlock),
  {
    loading: () => <PageLoader label="Loading snippet preview..." />,
  }
);

const DeleteSnippetButton = dynamic(
  () =>
    import("@/components/snippets/DeleteSnippetButton").then(
      (mod) => mod.DeleteSnippetButton
    ),
  {
    loading: () => (
      <button
        type="button"
        disabled
        className="inline-flex items-center justify-center rounded-full border border-danger px-4 py-2 text-sm font-medium text-danger/60"
      >
        ...
      </button>
    ),
  }
);

const ShareButton = dynamic(
  () =>
    import("@/components/snippets/ShareButton").then((mod) => mod.ShareButton),
  {
    loading: () => (
      <button
        type="button"
        disabled
        className="inline-flex items-center justify-center rounded-full bg-accent/60 px-4 py-2 text-sm font-medium text-accent-foreground/80"
      >
        ...
      </button>
    ),
  }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const snippet = await getSnippetBySlug(slug);
  if (!snippet) {
    return {};
  }

  return {
    title: snippet.title,
    description: snippet.description,
  };
}

export default async function SnippetDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const snippet = await getSnippetBySlug(slug);

  if (!snippet) {
    notFound();
  }

  const [t, currentUser] = await Promise.all([
    getTranslations({ locale, namespace: "snippet" }),
    getCurrentUser(),
  ]);

  const isOwner = currentUser?.id === snippet.author.id;
  const shareUrl = `${
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  }/${locale}/snippets/${slug}`;

  const related = (
    await listSnippets({ tagSlug: snippet.tags[0]?.slug })
  ).filter((item) => item.id !== snippet.id);

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-6 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-8">
        <div className="flex flex-col gap-4">
          <Link
            href={`/${locale}/profile/${snippet.author.username}`}
            className="inline-flex w-max items-center gap-3 rounded-full border border-border px-4 py-2 text-sm text-foreground-muted transition hover:border-accent hover:text-accent"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted font-semibold text-foreground">
              {snippet.author.name.charAt(0)}
            </span>
            <span>@{snippet.author.username}</span>
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
                {snippet.title}
              </h1>
              <p className="mt-3 text-base text-foreground-muted">
                {snippet.description}
              </p>
            </div>
            <div className="flex flex-col items-start gap-2">
              <ComplexityBadge complexity={snippet.complexity} />
              <span className="text-xs text-foreground-muted">
                {t("lastAnalyzed", {
                  date: new Date(snippet.lastAnalyzedAt).toLocaleDateString(
                    locale,
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }
                  ),
                })}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {snippet.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant={tag.type === "language" ? "accent" : "outline"}
              >
                {tag.label}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-foreground-muted">
            <span>{t("authoredBy", { name: snippet.author.name })}</span>
            <span>*</span>
            <span>
              {new Date(snippet.createdAt).toLocaleDateString(locale, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            {isOwner && (
              <>
                <Link
                  href={`/${locale}/snippets/${slug}/edit`}
                  className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-muted"
                >
                  {t("actions.edit")}
                </Link>
                <DeleteSnippetButton
                  snippetId={snippet.id}
                  locale={locale}
                  confirmMessage={t("actions.deleteConfirm")}
                  label={t("actions.delete")}
                  pendingLabel={t("actions.deleting")}
                  errorLabel={t("actions.deleteError")}
                />
              </>
            )}
            <ShareButton
              url={shareUrl}
              label={t("actions.copyLink")}
              copiedLabel={t("actions.copied")}
            />
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-6">
        <h2 className="text-xl font-semibold text-foreground">
          {t("sections.code")}
        </h2>
        <CodeBlock code={snippet.code} language={snippet.language} />
      </section>

      <section className="grid gap-6 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold text-foreground">
            {t("sections.explanation.title")}
          </h3>
          <p className="text-sm text-foreground-muted">
            {snippet.complexity.explanation}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold text-foreground">
            {t("sections.signals.title")}
          </h3>
          <ul className="list-disc space-y-2 pl-5 text-sm text-foreground-muted">
            {snippet.complexity.signals.map((signal) => (
              <li key={signal}>{signal}</li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-foreground">
            {t("sections.related")}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {related.slice(0, 2).map((item) => (
              <RelatedSnippetCard
                key={item.id}
                snippet={item}
                locale={locale}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function RelatedSnippetCard({
  snippet,
  locale,
}: {
  snippet: SnippetWithAuthor;
  locale: string;
}) {
  return (
    <Link
      href={`/${locale}/snippets/${snippet.slug}`}
      className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-surface-contrast/70 p-5 transition hover:border-accent"
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-foreground-muted">
        <span>{snippet.language}</span>
        <span>*</span>
        <span>{snippet.author.name}</span>
      </div>
      <h3 className="text-lg font-semibold text-foreground">{snippet.title}</h3>
      <p className="text-sm text-foreground-muted line-clamp-2">
        {snippet.description}
      </p>
    </Link>
  );
}
