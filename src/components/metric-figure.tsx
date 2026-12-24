import type { Metric } from "@/content/profile";

export function MetricFigure({ metric, size = "sm" }: { metric: Metric; size?: "sm" | "lg" }) {
  const { compare } = metric;
  const max = compare ? Math.max(compare.ours, compare.baseline) : 0;
  const basePct = compare && max > 0 ? compare.baseline / max * 100 : 0;
  const oursPct = compare && max > 0 ? compare.ours / max * 100 : 0;
  const labelHasComparison = /\bvs\b/i.test(metric.label);

  return (
    <span className="block min-w-0">
      <span className={`block font-serif font-semibold tracking-tight ${size === "lg" ? "text-[34px]" : "text-[17px]"}`}>
        {metric.value}
      </span>
      <span className="block font-sans text-[13px] leading-snug text-muted">{metric.label}</span>
      {compare && (
        <span
          role="img"
          aria-label={labelHasComparison ? `${metric.value} ${metric.label}` : `${metric.value} ${metric.label}, vs ${compare.baselineText}`}
          className="mt-3 block"
        >
          <span aria-hidden="true" className="relative block h-4">
            <span
              className="absolute top-[3px] left-0 h-[10px] bg-ink/15"
              style={{ width: `${Math.min(oursPct, basePct)}%` }}
            />
            {oursPct >= basePct ? (
              <span
                className="absolute top-[3px] h-[10px] bg-accent"
                style={{ left: `${basePct}%`, width: `${oursPct - basePct}%` }}
              />
            ) : (
              <span
                className="absolute top-[3px] h-[10px] border border-ink/40"
                style={{ left: `${oursPct}%`, width: `${basePct - oursPct}%` }}
              />
            )}
            <span
              className="absolute top-0 h-4 w-[2px] bg-ink"
              style={{ left: `calc(${basePct}% - ${basePct >= 100 ? 2 : 1}px)` }}
            />
          </span>
          {!labelHasComparison && (
            <span aria-hidden="true" className="mt-1 block font-sans text-xs leading-snug text-muted">
              vs {compare.baselineText}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
