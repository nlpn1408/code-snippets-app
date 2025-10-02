import { Skeleton } from "@/components/ui/Skeleton";

export default function SnippetDetailLoading() {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-6 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-8">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-40" />
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-20 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
      </section>

      <section className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-[280px] w-full rounded-2xl" />
      </section>

      <section className="grid gap-6 rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/80 p-6 sm:grid-cols-2">
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-20 w-full" />
        </div>
      </section>
    </div>
  );
}
