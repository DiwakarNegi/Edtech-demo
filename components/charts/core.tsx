"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Card } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/Icon";

/* ------------------------------------------------------------------ */
/* Measurement                                                         */
/* ------------------------------------------------------------------ */

export function useMeasure<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width);
    });
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  return [ref, width];
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

/** Bar with a 4px rounded data-end (right) and a square baseline (left). */
export function roundedRightRect(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  if (w <= 0) return "";
  const rr = Math.min(r, w, h / 2);
  const straight = Math.max(0, w - rr);
  return `M${x},${y} h${straight} a${rr},${rr} 0 0 1 ${rr},${rr} v${
    h - 2 * rr
  } a${rr},${rr} 0 0 1 -${rr},${rr} h-${straight} z`;
}

/** Round an axis max up to a clean 4-tick number. */
export function niceMax(v: number): number {
  const target = Math.max(v, 1) / 4;
  const pow = Math.pow(10, Math.floor(Math.log10(target)));
  const steps = pow >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10];
  for (const m of steps) {
    const step = m * pow;
    if (step * 4 >= v) return step * 4;
  }
  return 40 * pow;
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

export interface TipRow {
  color?: string;
  value: string;
  name: string;
}

export function TipBox({
  x,
  y,
  bounds,
  title,
  rows,
}: {
  x: number;
  y: number;
  bounds: number;
  title: string;
  rows: TipRow[];
}) {
  const W = 176;
  const left = x + 14 + W > bounds ? Math.max(4, x - 14 - W) : x + 14;
  return (
    <div
      className="pointer-events-none absolute z-10 rounded-lg border border-hairline bg-surface px-3 py-2 shadow-[0_4px_16px_rgba(0,0,0,0.14)]"
      style={{ left, top: Math.max(2, y), width: W }}
    >
      <p className="text-[11px] text-soft">{title}</p>
      {rows.map((r) => (
        <p key={r.name} className="mt-1 flex items-baseline gap-1.5">
          {r.color && (
            <span
              aria-hidden="true"
              className="h-[3px] w-3 shrink-0 self-center rounded-full"
              style={{ background: r.color }}
            />
          )}
          <span className="text-xs font-semibold text-ink tabular-nums">
            {r.value}
          </span>
          <span className="truncate text-[11px] text-ink2">{r.name}</span>
        </p>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chart card: title, legend, table-view twin                          */
/* ------------------------------------------------------------------ */

export interface LegendEntry {
  name: string;
  color: string;
}

export interface ChartTable {
  headers: string[];
  rows: (string | number)[][];
}

export function ChartCard({
  title,
  subtitle,
  legend,
  legendShape = "line",
  table,
  className = "",
  children,
}: {
  title: string;
  subtitle?: string;
  legend?: LegendEntry[];
  legendShape?: "line" | "rect";
  table: ChartTable;
  className?: string;
  children: ReactNode;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");

  return (
    <Card className={`flex flex-col p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[11px] text-soft">{subtitle}</p>}
        </div>
        <div
          role="group"
          aria-label={`Show ${title} as chart or table`}
          className="inline-flex shrink-0 rounded-md border border-hairline p-0.5"
        >
          <button
            type="button"
            aria-pressed={view === "chart"}
            aria-label="Chart view"
            onClick={() => setView("chart")}
            className={`grid size-6 place-items-center rounded ${
              view === "chart"
                ? "bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-ink"
                : "text-soft hover:text-ink"
            }`}
          >
            <Icon name="chart" size={13} />
          </button>
          <button
            type="button"
            aria-pressed={view === "table"}
            aria-label="Table view"
            onClick={() => setView("table")}
            className={`grid size-6 place-items-center rounded ${
              view === "table"
                ? "bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-ink"
                : "text-soft hover:text-ink"
            }`}
          >
            <Icon name="table" size={13} />
          </button>
        </div>
      </div>

      {legend && legend.length > 1 && view === "chart" && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1">
          {legend.map((l) => (
            <span
              key={l.name}
              className="flex items-center gap-1.5 text-[11px] text-ink2"
            >
              {legendShape === "line" ? (
                <span
                  aria-hidden="true"
                  className="h-[3px] w-3.5 rounded-full"
                  style={{ background: l.color }}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-[3px]"
                  style={{ background: l.color }}
                />
              )}
              {l.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex-1">
        {view === "chart" ? children : <TableView title={title} table={table} />}
      </div>
    </Card>
  );
}

function TableView({ title, table }: { title: string; table: ChartTable }) {
  return (
    <div className="max-h-[264px] overflow-auto rounded-lg border border-hairline">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{title} — data table</caption>
        <thead className="sticky top-0 bg-surface">
          <tr>
            {table.headers.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={`border-b border-hairline px-3 py-2 text-[11px] font-semibold text-soft ${
                  i > 0 ? "text-right" : ""
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={`border-b border-grid px-3 py-1.5 text-xs last:border-b-0 ${
                    ci > 0
                      ? "text-right text-ink2 tabular-nums"
                      : "text-ink"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
