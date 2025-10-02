import Link from "next/link";

import type { SnippetWithAuthor } from "@/data/types";
import { ComplexityBadge } from "./ComplexityBadge";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type SnippetCardProps = {
  snippet: SnippetWithAuthor;
  locale: string;
  ctaLabel: string;
};

export function SnippetCard({ snippet, locale, ctaLabel }: SnippetCardProps) {
  const tagBadges = snippet.tags.slice(0, 4);

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-3 text-sm text-foreground-muted">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted font-semibold text-foreground">
            {snippet.author.name.charAt(0)}
          </span>
          <div>
            <p className="font-semibold text-foreground">{snippet.author.name}</p>
            <p>@{snippet.author.username}</p>
          </div>
        </div>
        <CardTitle className="text-xl font-semibold text-foreground">
          {snippet.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="line-clamp-3 text-sm text-foreground-muted">{snippet.description}</p>
        <div className="flex flex-wrap gap-2">
          {tagBadges.map((tag) => (
            <Badge key={tag.id} variant={tag.type === "language" ? "accent" : "outline"}>
              {tag.label}
            </Badge>
          ))}
        </div>
        <ComplexityBadge complexity={snippet.complexity} />
      </CardContent>
      <CardFooter className="flex items-center justify-between text-xs text-foreground-muted">
        <span>
          {new Date(snippet.updatedAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
        <Link
          href={`/${locale}/snippets/${snippet.slug}`}
          className={cn(
            "inline-flex h-9 items-center justify-center rounded-full bg-accent px-4 text-sm font-medium text-accent-foreground transition hover:bg-accent/90",
          )}
        >
          {ctaLabel}
        </Link>
      </CardFooter>
    </Card>
  );
}
