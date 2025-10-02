import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";



export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("title"),
    description: t("intro"),
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-3xl font-semibold text-foreground">{t("title")}</h1>
      <p className="text-base text-foreground-muted">{t("intro")}</p>
      <div className="grid gap-4 rounded-[var(--radius-card)] border border-border/60 bg-surface-contrast/80 p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("mission.title")}</h2>
        <p className="text-sm text-foreground-muted">{t("mission.body")}</p>
      </div>
      <div className="grid gap-4 rounded-[var(--radius-card)] border border-border/60 bg-surface-contrast/80 p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("roadmap.title")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-foreground-muted">
          <li>{t("roadmap.item1")}</li>
          <li>{t("roadmap.item2")}</li>
          <li>{t("roadmap.item3")}</li>
        </ul>
      </div>
    </div>
  );
}
