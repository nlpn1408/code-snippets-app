interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = "Loading..." }: PageLoaderProps) {
  return (
    <div
      className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-foreground-muted"
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-flex h-12 w-12 items-center justify-center rounded-full border-4 border-border/60 border-t-accent animate-spin"
        aria-hidden="true"
      />
      <span className="text-sm font-medium text-foreground">{label}</span>
    </div>
  );
}
