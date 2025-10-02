import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PageLoader } from "@/components/common/PageLoader";
import { getSnippetBySlug, listTagsWithUsage } from "@/data/db";
import { requireUser } from "@/lib/auth";

const EditSnippetForm = dynamic(
  () =>
    import("@/components/snippets/SnippetFormWrappers").then(
      (mod) => mod.EditSnippetForm
    ),
  {
    loading: () => <PageLoader label="Loading snippet editor..." />,
  }
);

export default async function EditSnippetPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const snippet = await getSnippetBySlug(slug);
  if (!snippet) {
    redirect(`/${locale}/snippets`);
  }

  const user = await requireUser({
    locale,
    redirectTo: `/${locale}/snippets/${slug}/edit`,
  });
  if (snippet.author.id !== user.id) {
    redirect(`/${locale}/snippets/${slug}`);
  }

  const t = await getTranslations({ locale, namespace: "snippetForm" });
  const tags = await listTagsWithUsage();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          {t("edit.title")}
        </h1>
        <p className="text-sm text-foreground-muted">
          {t("edit.subtitle", { title: snippet.title })}
        </p>
      </div>
      <EditSnippetForm
        locale={locale}
        tags={tags}
        snippetId={snippet.id}
        defaultValues={{
          title: snippet.title,
          description: snippet.description,
          language: snippet.language,
          topics: snippet.topics.join(", "),
          code: snippet.code,
          tagIds: snippet.tagIds,
          isPublic: snippet.isPublic,
        }}
        redirectSlug={snippet.slug}
        submitLabel={t("edit.submit")}
        pendingLabel={t("edit.pending")}
      />
    </div>
  );
}
