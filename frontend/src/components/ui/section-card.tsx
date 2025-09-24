import clsx from "clsx";

type Tone = "default" | "positive" | "negative" | "neutral";

interface SectionCardProps {
  label: string;
  value: string;
  description?: string;
  trend?: string;
  trendTone?: Tone;
  className?: string;
}

const toneStyles: Record<Tone, string> = {
  default: "text-[var(--ink-muted)]",
  neutral: "text-[var(--ink-muted)]",
  positive: "text-[var(--success)]",
  negative: "text-[var(--danger)]",
};

export function SectionCard({
  label,
  value,
  description,
  trend,
  trendTone = "default",
  className,
}: SectionCardProps) {
  return (
    <div
      className={clsx(
        "rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-[0_10px_30px_-36px_rgba(27,27,24,0.6)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">
            {label}
          </p>
          <p className="mt-3 text-2xl font-semibold text-[var(--ink)]">{value}</p>
        </div>
        {trend ? (
          <span
            className={clsx(
              "rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold",
              toneStyles[trendTone],
            )}
          >
            {trend}
          </span>
        ) : null}
      </div>
      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

