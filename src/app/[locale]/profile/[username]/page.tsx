import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { SnippetCard } from "@/components/snippets/SnippetCard";
import { Badge } from "@/components/ui/Badge";
import { getUserByUsername } from "@/data/db";



export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = await getUserByUsername(username);
  if (!data) {
    return {};
  }

  return {
    title: `${data.profile.name} on SnippetSphere`,
    description: data.profile.bio || undefined,
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}) {
  const { locale, username } = await params;
  const data = await getUserByUsername(username);
  if (!data) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "profile" });
  const { profile, snippets } = data;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-6 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-6">
          <span className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-accent text-2xl font-semibold text-accent-foreground">
            {profile.name.charAt(0)}
          </span>
          <div className="flex flex-col gap-3">
            <div>
              <h1 className="text-3xl font-semibold text-foreground">{profile.name}</h1>
              <p className="text-sm text-foreground-muted">@{profile.username}</p>
            </div>
            {profile.bio && <p className="text-sm text-foreground-muted">{profile.bio}</p>}
            <div className="flex flex-wrap gap-3 text-xs text-foreground-muted">
              {profile.location && <Badge variant="outline">{profile.location}</Badge>}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                  {profile.website}
                </a>
              )}
              {profile.github && (
                <a
                  href={`https://github.com/${profile.github}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline-offset-2 hover:underline"
                >
                  GitHub
                </a>
              )}
              {profile.twitter && (
                <a
                  href={`https://twitter.com/${profile.twitter}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline-offset-2 hover:underline"
                >
                  X
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-6">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-semibold text-foreground">{snippets.length}</span>
            <span className="text-xs uppercase tracking-wide text-foreground-muted">{t("stats.snippets")}</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-xl font-semibold text-foreground">{t("snippets.title")}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {snippets.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-foreground-muted md:col-span-2 lg:col-span-3">
              {t("snippets.empty")}
            </p>
          ) : (
            snippets.map((snippet) => (
              <SnippetCard key={snippet.id} snippet={snippet} locale={locale} ctaLabel={t("snippets.cta")} />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
