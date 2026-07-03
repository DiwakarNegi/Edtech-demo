import { Card } from "@/components/ui/primitives";

/** 12-point sparkline: de-emphasis gray line, current period in the accent. */
export function Sparkline({
  values,
  width = 88,
  height = 30,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  const max = Math.max(...values, 1);
  const n = values.length;
  const px = (i: number) => 3 + (i / Math.max(1, n - 1)) * (width - 10);
  const py = (v: number) => 4 + (1 - v / max) * (height - 9);
  const d = values
    .map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`)
    .join("");
  return (
    <svg width={width} height={height} aria-hidden="true" className="shrink-0">
      <path
        d={d}
        fill="none"
        stroke="var(--muted)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75}
      />
      <circle
        cx={px(n - 1)}
        cy={py(values[n - 1])}
        r={3}
        fill="var(--accent)"
        stroke="var(--surface)"
        strokeWidth={2}
      />
    </svg>
  );
}

export function StatTile({
  label,
  value,
  suffix,
  delta,
  spark,
}: {
  label: string;
  value: string;
  suffix?: string;
  delta?: { text: string; positive: boolean; vs: string };
  spark?: number[];
}) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium text-ink2">{label}</p>
      <div className="mt-1.5 flex items-start justify-between gap-2">
        <p className="text-[26px] leading-8 font-semibold tracking-tight">
          {value}
          {suffix && (
            <span className="ml-1 text-sm font-normal text-soft">{suffix}</span>
          )}
        </p>
        {spark && <Sparkline values={spark} />}
      </div>
      {delta && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[11px]">
          <span
            className="flex items-center gap-1 font-semibold"
            style={{
              color: delta.positive ? "var(--delta-up)" : "var(--delta-down)",
            }}
          >
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              aria-hidden="true"
              style={{
                transform: delta.positive ? undefined : "rotate(180deg)",
              }}
            >
              <path d="M4 1l3.2 5.5H0.8z" fill="currentColor" />
            </svg>
            {delta.text}
          </span>
          <span className="text-soft">{delta.vs}</span>
        </p>
      )}
    </Card>
  );
}
