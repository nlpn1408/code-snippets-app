"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import type { TagWithUsage } from "@/data/types";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { snippetFormSchema, type SnippetFormValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

type SnippetFormProps = {
  availableTags: TagWithUsage[];
  defaultValues?: Partial<SnippetFormValues>;
  submitLabel: string;
  pendingLabel: string;
  onSubmit?: (values: SnippetFormValues) => Promise<void>;
  errorMessage?: string;
};

export function SnippetForm({
  availableTags,
  defaultValues,
  submitLabel,
  pendingLabel,
  onSubmit,
  errorMessage,
}: SnippetFormProps) {
  const form = useForm<SnippetFormValues>({
    resolver: zodResolver(snippetFormSchema),
    defaultValues: {
      title: "",
      description: "",
      language: "",
      topics: "",
      code: "",
      tagIds: [],
      isPublic: true,
      ...defaultValues,
    },
  });
  const tf = useTranslations("snippetForm.fields");

  const {
    register,
    formState: { errors, isSubmitting },
    handleSubmit,
    watch,
    setValue,
  } = form;

  const selectedTagIds = watch("tagIds") ?? [];

  const languageTags = availableTags.filter((tag) => tag.type === "language");
  const topicTags = availableTags.filter((tag) => tag.type === "topic");

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit?.(values);
      })}
    >
      <div className="grid gap-6 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-6 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-2 text-sm font-medium text-foreground" htmlFor="snippet-title">
            {tf("title")}
            <Input id="snippet-title" placeholder="e.g. Merge Sort in Go" {...register("title")} />
            {errors.title && <span className="text-xs text-danger">{errors.title.message}</span>}
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-foreground" htmlFor="snippet-description">
            {tf("description")}
            <Textarea
              id="snippet-description"
              rows={5}
              placeholder="Explain what the snippet solves"
              {...register("description")}
            />
            {errors.description && (
              <span className="text-xs text-danger">{errors.description.message}</span>
            )}
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-foreground" htmlFor="snippet-language">
            {tf("language")}
            <Input id="snippet-language" placeholder="TypeScript" {...register("language")} />
            {errors.language && <span className="text-xs text-danger">{errors.language.message}</span>}
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-foreground" htmlFor="snippet-topics">
            {tf("topics")}
            <Input id="snippet-topics" placeholder="Dynamic programming, memoization" {...register("topics")} />
            <span className="text-xs text-foreground-muted">{tf("topicsHint")}</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <input type="checkbox" className="h-4 w-4" {...register("isPublic")} />
            <span>{tf("visibility")}</span>
          </label>
        </div>
        <div className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-semibold uppercase tracking-wide text-foreground-muted">
              {tf("language")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {languageTags.map((tag) => {
                const selected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    type="button"
                    key={tag.id}
                    onClick={() => {
                      setValue(
                        "tagIds",
                        selected
                          ? selectedTagIds.filter((id) => id !== tag.id)
                          : [...selectedTagIds, tag.id],
                        { shouldDirty: true },
                      );
                    }}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition",
                      selected
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border text-foreground-muted hover:bg-surface-muted",
                    )}
                  >
                    <span>{tag.label}</span>
                    <span className="text-xs">{tag.usage}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-semibold uppercase tracking-wide text-foreground-muted">
              {tf("topics")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {topicTags.map((tag) => {
                const selected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    type="button"
                    key={tag.id}
                    onClick={() => {
                      setValue(
                        "tagIds",
                        selected
                          ? selectedTagIds.filter((id) => id !== tag.id)
                          : [...selectedTagIds, tag.id],
                        { shouldDirty: true },
                      );
                    }}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition",
                      selected
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border text-foreground-muted hover:bg-surface-muted",
                    )}
                  >
                    <span>{tag.label}</span>
                    <span className="text-xs">{tag.usage}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-2 text-sm font-medium text-foreground" htmlFor="snippet-code">
          {tf("code")}
          <Textarea id="snippet-code" rows={14} className="font-mono" {...register("code")} />
          {errors.code && <span className="text-xs text-danger">{errors.code.message}</span>}
        </label>
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90",
            isSubmitting && "opacity-70",
          )}
        >
          {isSubmitting ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
