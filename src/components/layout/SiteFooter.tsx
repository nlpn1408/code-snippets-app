import Link from "next/link";
import { useTranslations } from "next-intl";

type SiteFooterProps = {
  locale: string;
};

export function SiteFooter({ locale }: SiteFooterProps) {
  const t = useTranslations("footer");

  return (
    <footer className="border-t border-border/80 bg-surface-contrast/80">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-foreground-muted md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-2">
          <p className="text-base font-semibold text-foreground">SnippetSphere</p>
          <p>{t("tagline")}</p>
        </div>
        <div className="flex gap-6 text-sm">
          <Link href={`/${locale}/about`} className="transition hover:text-foreground">
            {t("about")}
          </Link>
          <Link href={`/${locale}/snippets`} className="transition hover:text-foreground">
            {t("snippets")}
          </Link>
          <Link href={`/${locale}/tags`} className="transition hover:text-foreground">
            {t("tags")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
