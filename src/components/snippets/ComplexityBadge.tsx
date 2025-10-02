import type { ComplexityEstimate } from "@/data/types";
import { Badge } from "@/components/ui/Badge";

const confidenceCopy: Record<ComplexityEstimate["confidence"], string> = {
  low: "Low confidence",
  medium: "Medium confidence",
  high: "High confidence",
};

export function ComplexityBadge({ complexity }: { complexity: ComplexityEstimate }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="accent" className="text-sm">
        {complexity.notation}
      </Badge>
      <span className="text-xs font-medium uppercase tracking-wide text-foreground-muted">
        {confidenceCopy[complexity.confidence]}
      </span>
    </div>
  );
}
