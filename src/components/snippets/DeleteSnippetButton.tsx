"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteSnippetAction } from "@/app/actions/snippets";
import { cn } from "@/lib/utils";

type DeleteSnippetButtonProps = {
  snippetId: string;
  locale: string;
  confirmMessage: string;
  label: string;
  pendingLabel: string;
  errorLabel: string;
};

export function DeleteSnippetButton({
  snippetId,
  locale,
  confirmMessage,
  label,
  pendingLabel,
  errorLabel,
}: DeleteSnippetButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();
  const [isPending, setIsPending] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={isPending}
        onClick={async () => {
          const confirmed = window.confirm(confirmMessage);
          if (!confirmed) return;
          setError(undefined);
          setIsPending(true);
          const result = await deleteSnippetAction(snippetId, locale);
          if (!result.success) {
            setError(result.error ?? errorLabel);
            setIsPending(false);
            return;
          }
          router.push(`/${locale}/snippets`);
          router.refresh();
        }}
        className={cn(
          "inline-flex items-center justify-center rounded-full border border-danger px-4 py-2 text-sm font-medium text-danger transition hover:bg-danger/10",
          isPending && "opacity-60",
        )}
      >
        {isPending ? pendingLabel : label}
      </button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
