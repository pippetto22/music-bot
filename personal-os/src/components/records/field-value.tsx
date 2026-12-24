"use client";

import { Check, ExternalLink, Star } from "lucide-react";
import { useApp } from "@/components/shell/app-context";
import { Badge } from "@/components/ui/display";
import { Menu, MenuItem } from "@/components/ui/overlay";
import { isEmpty, type FieldDef, type Option, type RecordRow, type RelationOptions } from "@/core/types";
import { formatDay } from "@/lib/dates";
import { formatMoney, formatNumber } from "@/lib/format";

/** Shows one value the way a person would write it. */
export function FieldValue({ field, row, relations, parentCurrency }: { field: FieldDef; row: RecordRow; relations: RelationOptions; parentCurrency?: string }) {
  const { today } = useApp();
  const value = row[field.name];
  if (isEmpty(value)) return <span className="text-ink-3">–</span>;
  switch (field.type) {
    case "select": {
      const option = field.options.find((o) => o.value === value);
      return option?.tone ? <Badge tone={option.tone}>{option.label}</Badge> : <>{option?.label ?? String(value)}</>;
    }
    case "date":
      return <span className="tabular whitespace-nowrap">{formatDay(String(value), String(value).slice(0, 4) === today.slice(0, 4) ? "d MMM" : "d MMM yyyy")}</span>;
    case "time":
      return <span className="tabular">{String(value).slice(0, 5)}</span>;
    case "money": {
      const currency = field.currencyFrom === "parent.currency" ? parentCurrency : (row[field.currencyFrom] as string | undefined);
      return <span className="tabular whitespace-nowrap">{currency ? formatMoney(Number(value), currency) : formatNumber(Number(value))}</span>;
    }
    case "number":
      return <span className="tabular whitespace-nowrap">{formatNumber(Number(value))}{field.unit && (field.unit === "%" ? "%" : ` ${field.unit}`)}</span>;
    case "rating":
      return <span className="inline-flex" role="img" aria-label={`${value} of 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={n <= Number(value) ? "size-3.5 fill-ink-2 text-ink-2" : "size-3.5 text-line-strong"} />)}</span>;
    case "boolean":
      return value ? <Check role="img" aria-label="Yes" className="size-4 text-success" /> : <span className="text-ink-3">No</span>;
    case "tags":
      return <span className="flex flex-wrap gap-1">{(value as string[]).map((t) => <Badge key={t}>{t}</Badge>)}</span>;
    case "url":
      return (
        <a href={String(value)} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 text-info hover:underline">
          <span className="truncate">{String(value).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span><ExternalLink aria-hidden className="size-3 shrink-0" />
        </a>
      );
    case "email":
      return <a href={`mailto:${value}`} className="text-info hover:underline">{String(value)}</a>;
    case "relation":
      return <>{relations[field.to]?.find((o) => o.id === value)?.title ?? "–"}</>;
    default:
      return <>{String(value)}</>;
  }
}

/** A status you can change where you see it. */
export function StatusMenu({ field, value, onChange }: { field: { label: string; options: Option[] }; value: string; onChange: (value: string) => void }) {
  const current = field.options.find((o) => o.value === value);
  return (
    <Menu align="start" trigger={
      <button type="button" aria-label={`${field.label}: ${current?.label ?? value}. Change`} className="relative rounded before:absolute before:-inset-2 hover:opacity-80">
        <Badge tone={current?.tone}>{current?.label ?? value}</Badge>
      </button>
    }>
      {field.options.map((o) => (
        <MenuItem key={o.value} onSelect={() => o.value !== value && onChange(o.value)}>
          <Badge tone={o.tone}>{o.label}</Badge>{o.value === value && <Check aria-label="current" className="ml-auto" />}
        </MenuItem>
      ))}
    </Menu>
  );
}
