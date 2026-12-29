import type { ReactNode } from "react";

type StatusCardProps = {
  title: string;
  value: string;
  description: string;
  icon?: ReactNode;
  trend?: string;
  trendUp?: boolean;
  cardClassName?: string;
  valueClassName?: string;
};

export function StatusCard({
  title,
  value,
  description,
  trend,
  trendUp,
  cardClassName = "border-border bg-surface",
  valueClassName = "text-foreground",
}: StatusCardProps) {
  return (
    <div className={`rounded-lg border p-3 transition-colors hover:border-border-strong ${cardClassName}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{title}</p>
        {trend && (
          <span className={`text-[10px] font-mono tabular-nums font-medium ${trendUp ? "text-success-text" : "text-warning-text"}`}>
            {trend}
          </span>
        )}
      </div>

      <strong className={`mt-1 block font-mono text-xl sm:text-2xl font-bold tabular-nums ${valueClassName}`}>
        {value}
      </strong>

      <p className="mt-0.5 text-[11px] text-muted truncate">{description}</p>
    </div>
  );
}