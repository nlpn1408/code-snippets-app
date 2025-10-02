"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { z } from "zod";

import { signInAction } from "@/app/actions/auth";
import { Input } from "@/components/ui/Input";
import { signInSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";
import Link from "next/link";

type SignInValues = z.infer<typeof signInSchema>;

type SignInFormProps = {
  locale: string;
  redirectTo?: string | null;
};

export function SignInForm({ locale, redirectTo }: SignInFormProps) {
  const t = useTranslations("authForm.signIn");
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = async (values: SignInValues) => {
    setError(undefined);
    const result = await signInAction({ ...values, locale, redirectTo });
    if (!result.success) {
      setError(result.error ?? t("error"));
      return;
    }
    const destination = result.redirectPath ?? `/${locale}/snippets`;
    router.push(destination);
    router.refresh();
  };

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-2 text-sm">
        <label className="font-medium text-foreground" htmlFor="email">
          {t("emailLabel")}
        </label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <span className="text-xs text-danger">{errors.email.message}</span>}
      </div>
      <div className="flex flex-col gap-2 text-sm">
        <label className="font-medium text-foreground" htmlFor="password">
          {t("passwordLabel")}
        </label>
        <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
        {errors.password && (
          <span className="text-xs text-danger">{errors.password.message}</span>
        )}
      </div>
      {error && (
        <p className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "inline-flex h-11 w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90",
          isSubmitting && "opacity-70",
        )}
      >
        {isSubmitting ? t("pending") : t("submit")}
      </button>
      <p className="text-center text-sm text-foreground-muted">
        {t("switch")} {" "}
        <Link href={`/${locale}/auth/sign-up`} className="font-semibold text-accent transition hover:text-accent/80">
          {t("switchLink")}
        </Link>
      </p>
    </form>
  );
}
