"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMinutes, formatMoney, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Formats are named rather than passed as functions, so server components can use the charts. */
export type ValueFormat = { kind: "number"; unit?: [string, string] } | { kind: "minutes" } | { kind: "money"; currency: string };

function show(value: number, format: ValueFormat): string {
  if (format.kind === "minutes") return formatMinutes(value);
  if (format.kind === "money") return formatMoney(value, format.currency);
  return format.unit ? `${formatNumber(value)} ${format.unit[value === 1 ? 0 : 1]}` : formatNumber(value);
}

const compact = (n: number) => new Intl.NumberFormat("en", { notation: Math.abs(n) >= 10_000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
const axis = { stroke: "var(--line-strong)", tick: { fill: "var(--ink-3)", fontSize: 11 }, tickLine: false } as const;

export interface Series { key: string; name: string; color: 1 | 2 }
type Point = { label: string; title?: string } & Record<string, string | number | null | undefined>;

interface TipProps { active?: boolean; payload?: readonly { dataKey?: unknown; value?: unknown; payload?: Point }[]; series: Series[]; format: ValueFormat }

function Tip({ active, payload, series, format }: TipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-lg border border-line-strong bg-raised px-2.5 py-1.5 text-ui shadow-lg">
      <p className="text-ink-3">{point.title ?? point.label}</p>
      {series.map((s) => typeof point[s.key] === "number" && (
        <p key={s.key} className="flex items-center gap-2 text-ink">
          <span aria-hidden className="size-2 rounded-full" style={{ background: `var(--chart-${s.color})` }} />
          {series.length > 1 && <span className="text-ink-2">{s.name}</span>}<span className="tabular font-medium">{show(point[s.key] as number, format)}</span>
        </p>
      ))}
    </div>
  );
}

/** Clean steps for time: quarter hours, half hours, whole hours. */
function minuteTicks(data: Point[], series: Series[]): number[] {
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0))));
  const step = [15, 30, 60, 120, 240, 480].find((s) => s * 4 >= max) ?? 960;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

/** Round numbers around the data: 1250, 1300, 1350 rather than 1247, 1322, 1397. */
function roundTicks(min: number, max: number): number[] {
  const span = Math.max(max - min, max * 0.04, 1), power = 10 ** Math.floor(Math.log10(span / 4));
  const step = Math.max(1, [1, 2, 5, 10].map((n) => n * power).find((s) => s * 4 >= span)!);
  const first = Math.max(0, Math.floor(min / step) * step), last = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round((last - first) / step) + 1 }, (_, i) => first + i * step);
}

/** The same numbers as text, for screen readers and for anyone who prefers a table. */
function DataTable({ data, series, format, caption }: { data: Point[]; series: Series[]; format: ValueFormat; caption: string }) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead><tr><th>Period</th>{series.map((s) => <th key={s.key}>{s.name}</th>)}</tr></thead>
        <tbody>{data.map((p, i) => <tr key={i}><th>{p.title ?? p.label}</th>{series.map((s) => <td key={s.key}>{typeof p[s.key] === "number" ? show(p[s.key] as number, format) : "–"}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Legend({ series }: { series: Series[] }) {
  return <div className="mb-2 flex gap-4 text-ui text-ink-2">{series.map((s) => <span key={s.key} className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-full" style={{ background: `var(--chart-${s.color})` }} />{s.name}</span>)}</div>;
}

// Charts are first drawn at a guessed size and then measured; the boxes below clip that first guess.
export function Bars({ data, series, format = { kind: "number" }, caption, className }: { data: Point[]; series: Series[]; format?: ValueFormat; caption: string; className?: string }) {
  return (
    <figure>
      {series.length > 1 && <Legend series={series} />}
      <div aria-hidden className={cn("overflow-hidden h-40", className)}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 160 }}>
          <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barGap={2} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="label" {...axis} interval="preserveStartEnd" />
            <YAxis width={36} {...axis} axisLine={false} allowDecimals={false} tickCount={4} {...(format.kind === "minutes" && { ticks: minuteTicks(data, series), domain: [0, minuteTicks(data, series).at(-1)!] })}
              tickFormatter={(v: number) => (format.kind === "minutes" ? (v >= 60 ? `${v / 60}h` : `${v}m`) : compact(v))} />
            <Tooltip cursor={{ fill: "var(--hover)" }} isAnimationActive={false} content={(p) => <Tip {...(p as unknown as TipProps)} series={series} format={format} />} />
            {series.map((s) => <Bar key={s.key} dataKey={s.key} fill={`var(--chart-${s.color})`} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />)}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable data={data} series={series} format={format} caption={caption} />
    </figure>
  );
}

export function Trend({ data, name, target, caption, className }: { data: Point[]; name: string; target?: number | null; caption: string; className?: string }) {
  const series: Series[] = [{ key: "value", name, color: 1 }];
  const values = data.flatMap((d) => (typeof d.value === "number" ? [d.value] : [])).concat(target ?? []);
  const ticks = roundTicks(Math.min(...values), Math.max(...values));
  return (
    <figure>
      <div aria-hidden className={cn("overflow-hidden h-48", className)}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 192 }}>
          <LineChart data={data} margin={{ top: 16, right: 16, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="label" {...axis} interval="preserveStartEnd" padding={{ left: 12, right: 12 }} />
            {/* Scores never start at zero, so the axis is zoomed to where they move. */}
            <YAxis width={44} {...axis} axisLine={false} domain={[ticks[0]!, ticks.at(-1)!]} ticks={ticks} allowDecimals={false} tickFormatter={compact} />
            {typeof target === "number" && <ReferenceLine y={target} stroke="var(--ink-2)" strokeWidth={1.5} strokeDasharray="6 4" label={{ value: `Target ${formatNumber(target)}`, position: "insideTopLeft", fill: "var(--ink-2)", fontSize: 11, dy: -16 }} />}
            <Tooltip cursor={{ stroke: "var(--line-strong)" }} isAnimationActive={false} content={(p) => <Tip {...(p as unknown as TipProps)} series={series} format={{ kind: "number" }} />} />
            <Line dataKey="value" stroke="var(--chart-1)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" isAnimationActive={false}
              dot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--surface)", strokeWidth: 2, fillOpacity: 1 }} activeDot={{ r: 5, stroke: "var(--surface)", strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <DataTable data={data} series={series} format={{ kind: "number" }} caption={`${caption}${typeof target === "number" ? `. Target: ${target}.` : ""}`} />
    </figure>
  );
}
