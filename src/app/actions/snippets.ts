"use server";

import { revalidatePath } from "next/cache";

import { createSnippet, deleteSnippet, getSnippetById, updateSnippet } from "@/data/db";
import type { SnippetFormValues } from "@/lib/validation";
import { snippetFormSchema } from "@/lib/validation";
import { requireUser } from "@/lib/auth";

type SnippetActionResult = {
  success: boolean;
  error?: string;
  slug?: string;
};

function parseTopics(topics?: string | null) {
  if (!topics) return [] as string[];
  return topics
    .split(",")
    .map((topic) => topic.trim())
    .filter(Boolean);
}

export async function createSnippetAction(
  values: SnippetFormValues,
  locale: string,
): Promise<SnippetActionResult> {
  const parsed = snippetFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid snippet data",
    };
  }

  const user = await requireUser({ locale, redirectTo: `/${locale}/snippets/new` });

  try {
    const snippet = await createSnippet(
      {
        title: parsed.data.title,
        description: parsed.data.description,
        language: parsed.data.language,
        topics: parseTopics(parsed.data.topics),
        code: parsed.data.code,
        tagIds: parsed.data.tagIds,
        isPublic: parsed.data.isPublic,
      },
      user.id,
    );

    revalidatePath(`/${locale}/snippets`);
    revalidatePath(`/${locale}/tags`);
    revalidatePath(`/${locale}/profile/${user.username}`);

    return {
      success: true,
      slug: snippet.slug,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create snippet";
    return { success: false, error: message };
  }
}

export async function updateSnippetAction(
  snippetId: string,
  values: SnippetFormValues,
  locale: string,
): Promise<SnippetActionResult> {
  const parsed = snippetFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid snippet data",
    };
  }

  const existing = await getSnippetById(snippetId);
  if (!existing) {
    return { success: false, error: "Snippet not found" };
  }

  const user = await requireUser({
    locale,
    redirectTo: `/${locale}/snippets/${existing.slug}/edit`,
  });

  if (existing.author.id !== user.id) {
    return { success: false, error: "You do not own this snippet" };
  }

  try {
    const snippet = await updateSnippet(
      {
        id: snippetId,
        title: parsed.data.title,
        description: parsed.data.description,
        language: parsed.data.language,
        topics: parseTopics(parsed.data.topics),
        code: parsed.data.code,
        tagIds: parsed.data.tagIds,
        isPublic: parsed.data.isPublic,
      },
      user.id,
    );

    revalidatePath(`/${locale}/snippets`);
    revalidatePath(`/${locale}/snippets/${snippet.slug}`);
    revalidatePath(`/${locale}/profile/${user.username}`);

    return {
      success: true,
      slug: snippet.slug,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update snippet";
    return { success: false, error: message };
  }
}

export async function deleteSnippetAction(
  snippetId: string,
  locale: string,
): Promise<SnippetActionResult> {
  const snippet = await getSnippetById(snippetId);
  if (!snippet) {
    return { success: false, error: "Snippet not found" };
  }

  const user = await requireUser({
    locale,
    redirectTo: `/${locale}/snippets/${snippet.slug}`,
  });

  if (snippet.author.id !== user.id) {
    return { success: false, error: "You do not own this snippet" };
  }

  try {
    await deleteSnippet(snippetId, user.id);
    revalidatePath(`/${locale}/snippets`);
    revalidatePath(`/${locale}/tags`);
    revalidatePath(`/${locale}/profile/${user.username}`);

    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete snippet";
    return { success: false, error: message };
  }
}
