"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { roundedRightRect, TipBox, useMeasure } from "./core";

export interface StackPart {
  name: string;
  color: string;
  labelColor: string;
}

export function StackedBarH({
  rows,
  parts,
  rowH = 40,
  ariaLabel,
}: {
  rows: { label: string; counts: number[] }[];
  parts: StackPart[];
  rowH?: number;
  ariaLabel: string;
}) {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<{ row: number; px: number } | null>(null);

  const barH = 18;
  const labelW = 72;
  const height = rows.length * rowH;
  const innerW = Math.max(1, width - labelW - 8);

  const rowFromEvent = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((e.clientY - rect.top) / rowH);
    if (i < 0 || i >= rows.length) return null;
    return { row: i, px: e.clientX - rect.left };
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const cur = hover?.row ?? 0;
      const next = e.key === "ArrowUp" ? cur - 1 : cur + 1;
      setHover({
        row: Math.min(rows.length - 1, Math.max(0, next)),
        px: labelW + innerW / 2,
      });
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
            onFocus={() =>
              setHover((h) => h ?? { row: 0, px: labelW + innerW / 2 })
            }
            onBlur={() => setHover(null)}
            onKeyDown={onKeyDown}
          >
            {rows.map((r, i) => {
              const total = Math.max(
                1,
                r.counts.reduce((a, b) => a + b, 0)
              );
              const mid = i * rowH + rowH / 2;
              const by = i * rowH + (rowH - barH) / 2;
              const lastVisible = r.counts.reduce(
                (acc, c, k) => (c > 0 ? k : acc),
                0
              );
              let cum = 0;
              return (
                <g key={r.label} opacity={hover && hover.row !== i ? 0.55 : 1}>
                  <text x={0} y={mid + 4} fontSize={12} fill="var(--ink-2)">
                    {r.label}
                  </text>
                  {r.counts.map((c, k) => {
                    const start = cum / total;
                    cum += c;
                    if (c === 0) return null;
                    const pct = c / total;
                    // a 2px surface gap between touching segments
                    const gapL = start > 0 ? 1 : 0;
                    const gapR = k < lastVisible ? 1 : 0;
                    const sx = labelW + start * innerW + gapL;
                    const sw = Math.max(1, pct * innerW - gapL - gapR);
                    const label = `${Math.round(pct * 100)}%`;
                    return (
                      <g key={parts[k].name}>
                        {k === lastVisible ? (
                          <path
                            d={roundedRightRect(sx, by, sw, barH, 4)}
                            fill={parts[k].color}
                          />
                        ) : (
                          <rect
                            x={sx}
                            y={by}
                            width={sw}
                            height={barH}
                            fill={parts[k].color}
                          />
                        )}
                        {sw >= 44 && (
                          <text
                            x={sx + sw / 2}
                            y={mid + 3.5}
                            textAnchor="middle"
                            fontSize={10.5}
                            fontWeight={600}
                            fill={parts[k].labelColor}
                          >
                            {label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>

          {hover != null && (
            <TipBox
              x={hover.px}
              y={Math.max(2, hover.row * rowH - 4)}
              bounds={width}
              title={rows[hover.row].label}
              rows={parts.map((p, k) => {
                const counts = rows[hover.row].counts;
                const total = Math.max(
                  1,
                  counts.reduce((a, b) => a + b, 0)
                );
                return {
                  color: p.color,
                  value: `${Math.round((counts[k] / total) * 100)}%`,
                  name: `${p.name} · ${counts[k]} ch`,
                };
              })}
            />
          )}
        </>
      )}
    </div>
  );
}
