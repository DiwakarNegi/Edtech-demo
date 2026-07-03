"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { roundedRightRect, TipBox, useMeasure, type TipRow } from "./core";

export interface HBarRow {
  label: string;
  value: number;
  /** Extra tooltip rows shown under the main value. */
  extra?: TipRow[];
}

export function HBarChart({
  rows,
  max = 100,
  unit = "%",
  color = "var(--accent)",
  rowH = 36,
  tipName,
  ariaLabel,
}: {
  rows: HBarRow[];
  max?: number;
  unit?: string;
  color?: string;
  rowH?: number;
  tipName: string;
  ariaLabel: string;
}) {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const barH = 18;
  const labelW = 104;
  const padR = 44;
  const axisH = 18;
  const height = rows.length * rowH + axisH;
  const innerW = Math.max(1, width - labelW - padR);
  const w = (v: number) => (v / max) * innerW;

  const gridFractions = [0.25, 0.5, 0.75, 1];

  const rowFromEvent = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((e.clientY - rect.top) / rowH);
    return i >= 0 && i < rows.length ? i : null;
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const cur = hover ?? 0;
      const next = e.key === "ArrowUp" ? cur - 1 : cur + 1;
      setHover(Math.min(rows.length - 1, Math.max(0, next)));
    }
  };

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <>
          <svg
            width={width}
            height={height}
            className="block"
            role="img"
            aria-label={ariaLabel}
            tabIndex={0}
            onPointerMove={(e) => setHover(rowFromEvent(e))}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover((h) => h ?? 0)}
            onBlur={() => setHover(null)}
            onKeyDown={onKeyDown}
          >
            {gridFractions.map((f) => (
              <line
                key={f}
                x1={labelW + f * innerW}
                x2={labelW + f * innerW}
                y1={2}
                y2={rows.length * rowH - 2}
                stroke="var(--grid)"
                strokeWidth={1}
              />
            ))}
            <line
              x1={labelW}
              x2={labelW}
              y1={2}
              y2={rows.length * rowH - 2}
              stroke="var(--baseline)"
              strokeWidth={1}
            />

            {rows.map((r, i) => {
              const bw = w(r.value);
              const by = i * rowH + (rowH - barH) / 2;
              const mid = i * rowH + rowH / 2;
              return (
                <g key={r.label}>
                  <text
                    x={0}
                    y={mid + 4}
                    fontSize={12}
                    fill="var(--ink-2)"
                  >
                    {r.label}
                  </text>
                  <path
                    d={roundedRightRect(labelW, by, bw, barH, 4)}
                    fill={color}
                    fillOpacity={hover === i ? 0.82 : 1}
                  />
                  <text
                    x={labelW + bw + 8}
                    y={mid + 4}
                    fontSize={12}
                    fontWeight={600}
                    fill="var(--ink-2)"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {r.value}
                    {unit}
                  </text>
                </g>
              );
            })}

            {[0, 0.5, 1].map((f) => (
              <text
                key={`t${f}`}
                x={labelW + f * innerW}
                y={height - 4}
                textAnchor={f === 0 ? "start" : f === 1 ? "end" : "middle"}
                fontSize={10}
                fill="var(--muted)"
              >
                {Math.round(f * max)}
                {unit}
              </text>
            ))}
          </svg>

          {hover != null && (
            <TipBox
              x={labelW + w(rows[hover].value)}
              y={Math.max(2, hover * rowH - 6)}
              bounds={width}
              title={rows[hover].label}
              rows={[
                {
                  color,
                  value: `${rows[hover].value}${unit}`,
                  name: tipName,
                },
                ...(rows[hover].extra ?? []),
              ]}
            />
          )}
        </>
      )}
    </div>
  );
}
