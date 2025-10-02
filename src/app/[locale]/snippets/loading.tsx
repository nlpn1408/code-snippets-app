import { Skeleton } from "@/components/ui/Skeleton";

export default function SnippetListLoading() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-[var(--radius-card)] border border-border/70 bg-surface-contrast/70 p-6 shadow-sm"
          >
            <Skeleton className="h-5 w-24" />
            <Skeleton className="mt-4 h-7 w-3/4" />
            <Skeleton className="mt-2 h-12 w-full" />
            <div className="mt-5 flex flex-wrap gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="mt-6 h-10 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
