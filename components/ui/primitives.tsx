import type { ReactNode } from "react";
import type { Tone } from "@/lib/data";
import { initials } from "@/lib/format";
import { Icon, type IconName } from "./Icon";

/* ------------------------------------------------------------------ */

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`rounded-xl border border-hairline bg-surface ${className}`}
    >
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */

const TONE_VAR: Record<Tone, string> = {
  good: "var(--good)",
  warning: "var(--warning)",
  serious: "var(--serious)",
  critical: "var(--critical)",
  neutral: "var(--muted)",
};

const TONE_ICON: Record<Tone, IconName> = {
  good: "check",
  warning: "clock",
  serious: "alert-triangle",
  critical: "alert-circle",
  neutral: "dot",
};

/** Status is never color alone: every chip pairs an icon with its label. */
export function StatusChip({ tone, children }: { tone: Tone; children: ReactNode }) {
  const color = TONE_VAR[tone];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-ink2"
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      <span style={{ color }}>
        <Icon name={TONE_ICON[tone]} size={11} strokeWidth={2.4} />
      </span>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */

/** Blue-on-blue progress track (fill and track share one ramp). */
export function Meter({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <span
      aria-hidden="true"
      className={`block h-1.5 overflow-hidden rounded-full ${className}`}
      style={{ backgroundColor: "var(--ramp-track)" }}
    >
      <span
        className="block h-full rounded-full"
        style={{ width: `${pct}%`, backgroundColor: "var(--ramp-hi)" }}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */

export function Avatar({
  name,
  size = 32,
}: {
  name: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] font-semibold text-accent"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials(name)}
    </span>
  );
}

/* ------------------------------------------------------------------ */

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex shrink-0 rounded-lg border border-hairline bg-surface p-0.5"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-2.5 py-1 text-xs whitespace-nowrap ${
              active
                ? "bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] font-semibold text-ink"
                : "font-medium text-ink2 hover:text-ink"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-ink2">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
