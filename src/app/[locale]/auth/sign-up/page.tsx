import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { PageLoader } from "@/components/common/PageLoader";
import { getCurrentUser } from "@/lib/auth";

const SignUpForm = dynamic(
  () => import("@/components/auth/SignUpForm").then((mod) => mod.SignUpForm),
  {
    loading: () => <PageLoader label="Loading sign-up form..." />,
  },
);



export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "authForm.signUp" });
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function SignUpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const currentUser = await getCurrentUser();
  if (currentUser) {
    redirect(`/${locale}/snippets`);
  }

  const t = await getTranslations({ locale, namespace: "authForm.signUp" });

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 rounded-[var(--radius-card)] border border-border/60 bg-surface-contrast/80 p-8">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold text-foreground">{t("title")}</h1>
        <p className="text-sm text-foreground-muted">{t("subtitle")}</p>
      </div>
      <SignUpForm locale={locale} />
    </div>
  );
}
