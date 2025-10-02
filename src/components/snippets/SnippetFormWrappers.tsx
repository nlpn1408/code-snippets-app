"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createSnippetAction, updateSnippetAction } from "@/app/actions/snippets";
import type { TagWithUsage } from "@/data/types";
import type { SnippetFormValues } from "@/lib/validation";
import { SnippetForm } from "./SnippetForm";

type BaseProps = {
  locale: string;
  tags: TagWithUsage[];
  submitLabel: string;
  pendingLabel: string;
};

export function CreateSnippetForm({ locale, tags, submitLabel, pendingLabel }: BaseProps) {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async (values: SnippetFormValues) => {
    setError(undefined);
    const result = await createSnippetAction(values, locale);
    if (!result.success || !result.slug) {
      setError(result.error ?? "Unable to create snippet");
      return;
    }
    router.push(`/${locale}/snippets/${result.slug}`);
  };

  return (
    <SnippetForm
      availableTags={tags}
      submitLabel={submitLabel}
      pendingLabel={pendingLabel}
      onSubmit={handleSubmit}
      errorMessage={error}
    />
  );
}

type EditProps = BaseProps & {
  snippetId: string;
  defaultValues: Partial<SnippetFormValues>;
  redirectSlug: string;
};

export function EditSnippetForm({
  locale,
  tags,
  submitLabel,
  pendingLabel,
  snippetId,
  defaultValues,
  redirectSlug,
}: EditProps) {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async (values: SnippetFormValues) => {
    setError(undefined);
    const result = await updateSnippetAction(snippetId, values, locale);
    if (!result.success || !result.slug) {
      setError(result.error ?? "Unable to update snippet");
      return;
    }

    const targetSlug = result.slug ?? redirectSlug;
    router.push(`/${locale}/snippets/${targetSlug}`);
  };

  return (
    <SnippetForm
      availableTags={tags}
      defaultValues={defaultValues}
      submitLabel={submitLabel}
      pendingLabel={pendingLabel}
      onSubmit={handleSubmit}
      errorMessage={error}
    />
  );
}
