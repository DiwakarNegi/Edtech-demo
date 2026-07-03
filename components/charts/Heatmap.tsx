"use client";

import { useState, type PointerEvent } from "react";
import { dateOf } from "@/lib/data";
import { longDate, monthShort } from "@/lib/format";
import { TipBox } from "./core";

const HEAT = [
  "var(--heat-0)",
  "var(--heat-1)",
  "var(--heat-2)",
  "var(--heat-3)",
  "var(--heat-4)",
];

function heatColor(v: number, max: number): string {
  if (v <= 0) return HEAT[0];
  const t = v / max;
  if (t <= 0.25) return HEAT[1];
  if (t <= 0.5) return HEAT[2];
  if (t <= 0.75) return HEAT[3];
  return HEAT[4];
}

/** Practice-minutes calendar: columns are weeks (Mon-Sun), sequential blues. */
export function Heatmap({
  days,
  pitch = 22,
  ariaLabel,
}: {
  /** Oldest first. */
  days: { daysAgo: number; minutes: number }[];
  pitch?: number;
  ariaLabel: string;
}) {
  const [hover, setHover] = useState<number | null>(null);

  const firstDate = dateOf(days[0].daysAgo);
  const firstPad = (firstDate.getDay() + 6) % 7; // Monday = 0
  const cols = Math.ceil((days.length + firstPad) / 7);
  const labelW = 34;
  const topH = 18;
  const legendH = 28;
  const cell = pitch - 2; // 2px surface gap between cells

  const width = labelW + cols * pitch + 2;
  const height = topH + 7 * pitch + legendH;
  const maxV = Math.max(1, ...days.map((d) => d.minutes));

  const colOf = (idx: number) => Math.floor((idx + firstPad) / 7);
  const rowOf = (idx: number) => (idx + firstPad) % 7;

  // Month label at each column where the month changes
  const monthLabels: { col: number; label: string }[] = [];
  let prevMonth = -1;
  for (let idx = 0; idx < days.length; idx += 1) {
    const d = dateOf(days[idx].daysAgo);
    if (d.getMonth() !== prevMonth) {
      const col = colOf(idx);
      if (
        monthLabels.length === 0 ||
        col > monthLabels[monthLabels.length - 1].col + 1
      ) {
        monthLabels.push({ col, label: monthShort(d) });
      }
      prevMonth = d.getMonth();
    }
  }

  const cellFromEvent = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left - labelW) / pitch);
    const r = Math.floor((e.clientY - rect.top - topH) / pitch);
    if (c < 0 || c >= cols || r < 0 || r > 6) return null;
    const idx = c * 7 + r - firstPad;
    return idx >= 0 && idx < days.length ? idx : null;
  };

  return (
    <div className="relative max-w-full overflow-x-auto" style={{ width }}>
      <svg
        width={width}
        height={height}
        className="block"
        role="img"
        aria-label={ariaLabel}
        onPointerMove={(e) => setHover(cellFromEvent(e))}
        onPointerLeave={() => setHover(null)}
      >
        {monthLabels.map((m) => (
          <text
            key={`${m.label}${m.col}`}
            x={labelW + m.col * pitch}
            y={11}
            fontSize={10}
            fill="var(--muted)"
          >
            {m.label}
          </text>
        ))}
        {[
          [0, "Mon"],
          [2, "Wed"],
          [4, "Fri"],
        ].map(([r, name]) => (
          <text
            key={name}
            x={labelW - 8}
            y={topH + (r as number) * pitch + cell / 2 + 3}
            textAnchor="end"
            fontSize={9.5}
            fill="var(--muted)"
          >
            {name}
          </text>
        ))}

        {days.map((d, idx) => (
          <rect
            key={d.daysAgo}
            x={labelW + colOf(idx) * pitch}
            y={topH + rowOf(idx) * pitch}
            width={cell}
            height={cell}
            rx={3}
            fill={heatColor(d.minutes, maxV)}
            stroke={hover === idx ? "var(--accent)" : "none"}
            strokeWidth={hover === idx ? 1.5 : 0}
          />
        ))}

        <g>
          <text
            x={width - 10 - 5 * pitch - 30}
            y={height - 9}
            textAnchor="end"
            fontSize={9.5}
            fill="var(--muted)"
          >
            Less
          </text>
          {HEAT.map((c, i) => (
            <rect
              key={c}
              x={width - 6 - (5 - i) * pitch - 26}
              y={height - 9 - cell + 2}
              width={cell}
              height={cell}
              rx={3}
              fill={c}
            />
          ))}
          <text
            x={width - 26}
            y={height - 9}
            fontSize={9.5}
            fill="var(--muted)"
          >
            More
          </text>
        </g>
      </svg>

      {hover != null && (
        <TipBox
          x={labelW + colOf(hover) * pitch + cell / 2}
          y={Math.max(2, topH + rowOf(hover) * pitch - 10)}
          bounds={width}
          title={longDate(dateOf(days[hover].daysAgo))}
          rows={[
            {
              value: `${days[hover].minutes} min`,
              name: "practice time",
            },
          ]}
        />
      )}
    </div>
  );
}
