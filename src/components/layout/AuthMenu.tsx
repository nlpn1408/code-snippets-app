"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { signOutAction } from "@/app/actions/auth";
import type { PublicUserProfile } from "@/data/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

type AuthMenuProps = {
  locale: string;
  user?: PublicUserProfile | null;
};

export function AuthMenu({ locale, user }: AuthMenuProps) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();
  const [isPending, startTransition] = useTransition();

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href={`/${locale}/profile/${user.username}`}
          className="hidden items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent md:inline-flex"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
            {user.name.charAt(0)}
          </span>
          <span>@{user.username}</span>
        </Link>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            startTransition(async () => {
              setError(undefined);
              const result = await signOutAction();
              if (!result.success) {
                setError(t("signOutError"));
                return;
              }
              router.push(`/${locale}/snippets`);
              router.refresh();
            });
          }}
          className={cn(
            "inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-muted",
            isPending && "opacity-70",
          )}
        >
          {t("signOut")}
        </button>
        {error && <span className="text-xs text-danger">{error}</span>}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href={`/${locale}/auth/sign-in`}
        className="hidden text-sm font-medium text-foreground-muted transition hover:text-foreground md:inline"
      >
        {t("signIn")}
      </Link>
      <Link
        href={`/${locale}/auth/sign-up`}
        className={cn(
          "hidden md:inline-flex h-10 items-center justify-center rounded-full bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90",
        )}
      >
        {t("cta")}
      </Link>
      <Link
        href={`/${locale}/auth/sign-in`}
        className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition hover:bg-surface-muted md:hidden"
      >
        {t("mobileCta")}
      </Link>
    </div>
  );
}
