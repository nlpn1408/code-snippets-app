import dynamic from "next/dynamic";
import { getTranslations } from "next-intl/server";

import { PageLoader } from "@/components/common/PageLoader";
import { listTagsWithUsage } from "@/data/db";
import { requireUser } from "@/lib/auth";

const CreateSnippetForm = dynamic(
  () =>
    import("@/components/snippets/SnippetFormWrappers").then(
      (mod) => mod.CreateSnippetForm
    ),
  {
    loading: () => <PageLoader label="Loading snippet form..." />,
  }
);

export default async function NewSnippetPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = params;
  await requireUser({ locale, redirectTo: `/${locale}/snippets/new` });

  const t = await getTranslations({ locale, namespace: "snippetForm" });
  const tags = await listTagsWithUsage();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          {t("create.title")}
        </h1>
        <p className="text-sm text-foreground-muted">{t("create.subtitle")}</p>
      </div>
      <CreateSnippetForm
        locale={locale}
        tags={tags}
        submitLabel={t("create.submit")}
        pendingLabel={t("create.pending")}
      />
    </div>
  );
}
