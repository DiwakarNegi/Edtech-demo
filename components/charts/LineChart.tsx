"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatInt } from "@/lib/format";
import { niceMax, TipBox, useMeasure } from "./core";

export interface LineSeries {
  name: string;
  /** Short label drawn at the line end; defaults to `name`. */
  short?: string;
  color: string;
}

export function LineChart({
  labels,
  titles,
  series,
  values,
  height = 236,
  area = false,
  unit = "",
  ariaLabel,
}: {
  labels: string[];
  /** Tooltip titles (e.g. full dates); defaults to `labels`. */
  titles?: string[];
  series: LineSeries[];
  values: number[][];
  height?: number;
  /** 10% wash under the line — single-series charts only. */
  area?: boolean;
  unit?: string;
  ariaLabel: string;
}) {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const n = labels.length;
  const multi = series.length > 1;
  const pad = { l: 40, r: multi ? 76 : 18, t: 12, b: 26 };
  const plotW = Math.max(1, width - pad.l - pad.r);
  const plotH = height - pad.t - pad.b;

  const yMax = niceMax(Math.max(1, ...values.flat()));
  const x = (i: number) => pad.l + (i / Math.max(1, n - 1)) * plotW;
  const y = (v: number) => pad.t + (1 - v / yMax) * plotH;

  // ~6 x-axis ticks, always including the first and last point
  const tickCount = Math.min(6, n);
  const xTicks = [
    ...new Set(
      Array.from({ length: tickCount }, (_, k) =>
        Math.round((k / Math.max(1, tickCount - 1)) * (n - 1))
      )
    ),
  ];
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);

  // Direct end labels; nudge apart if two line ends converge
  const ends = series
    .map((s, si) => ({
      name: s.short ?? s.name,
      color: s.color,
      ey: y(values[si][n - 1]),
    }))
    .sort((a, b) => a.ey - b.ey);
  for (let i = 1; i < ends.length; i++) {
    if (ends[i].ey - ends[i - 1].ey < 14) ends[i].ey = ends[i - 1].ey + 14;
  }

  const pointFromEvent = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const i = Math.round(((px - pad.l) / plotW) * (n - 1));
    return Math.min(n - 1, Math.max(0, i));
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const cur = hover ?? n - 1;
      const next = e.key === "ArrowLeft" ? cur - 1 : cur + 1;
      setHover(Math.min(n - 1, Math.max(0, next)));
    }
  };

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <>
          <svg
            width={width}
            height={height}
            className="block outline-offset-4"
            role="img"
            aria-label={ariaLabel}
            tabIndex={0}
            onPointerMove={(e) => setHover(pointFromEvent(e))}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover((h) => h ?? n - 1)}
            onBlur={() => setHover(null)}
            onKeyDown={onKeyDown}
          >
            {yTicks.map((t) => (
              <line
                key={`g${t}`}
                x1={pad.l}
                x2={width - pad.r}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? "var(--baseline)" : "var(--grid)"}
                strokeWidth={1}
              />
            ))}
            {yTicks.slice(1).map((t) => (
              <text
                key={`yl${t}`}
                x={pad.l - 8}
                y={y(t) + 3}
                textAnchor="end"
                fontSize={10}
                fill="var(--muted)"
              >
                {formatInt(t)}
              </text>
            ))}
            {xTicks.map((i) => (
              <text
                key={`xl${i}`}
                x={x(i)}
                y={height - 8}
                textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                fontSize={10}
                fill="var(--muted)"
              >
                {labels[i]}
              </text>
            ))}

            {hover != null && (
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={pad.t}
                y2={height - pad.b}
                stroke="var(--baseline)"
                strokeWidth={1}
              />
            )}

            {series.map((s, si) => {
              const d = values[si]
                .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
                .join("");
              return (
                <g key={s.name}>
                  {area && (
                    <path
                      d={`${d}L${x(n - 1).toFixed(1)},${y(0).toFixed(1)}L${x(0).toFixed(1)},${y(0).toFixed(1)}Z`}
                      fill={s.color}
                      fillOpacity={0.1}
                      stroke="none"
                    />
                  )}
                  <path
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={x(n - 1)}
                    cy={y(values[si][n - 1])}
                    r={4}
                    fill={s.color}
                    stroke="var(--surface)"
                    strokeWidth={2}
                  />
                </g>
              );
            })}

            {hover != null &&
              series.map((s, si) => (
                <circle
                  key={`h${s.name}`}
                  cx={x(hover)}
                  cy={y(values[si][hover])}
                  r={3.5}
                  fill={s.color}
                  stroke="var(--surface)"
                  strokeWidth={2}
                />
              ))}

            {multi &&
              ends.map((s) => (
                <text
                  key={`e${s.name}`}
                  x={x(n - 1) + 10}
                  y={s.ey + 3.5}
                  fontSize={11}
                  fill="var(--ink-2)"
                >
                  {s.name}
                </text>
              ))}
          </svg>

          {hover != null && (
            <TipBox
              x={x(hover)}
              y={pad.t + 4}
              bounds={width}
              title={(titles ?? labels)[hover]}
              rows={series.map((s, si) => ({
                color: s.color,
                value: `${formatInt(values[si][hover])}${unit}`,
                name: s.name,
              }))}
            />
          )}
        </>
      )}
    </div>
  );
}
