import type { LucideIcon } from "lucide-react";
import type { Database } from "@/lib/supabase/database.types";

export type TableName = keyof Database["public"]["Tables"];

/** Meaning, not colour: the design system decides how each one looks. */
export type Tone = "neutral" | "accent" | "info" | "success" | "danger" | "muted";

export interface Option {
  value: string;
  label: string;
  tone?: Tone;
}

interface FieldBase {
  /** Column name in the database. */
  name: string;
  label: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
}

export type FieldDef =
  | (FieldBase & { type: "text"; max?: number; suggestions?: string[]; default?: string })
  | (FieldBase & { type: "markdown" })
  | (FieldBase & { type: "number"; min?: number; max?: number; integer?: boolean; unit?: string; default?: number })
  /** `currencyFrom` names a field on this record, or on the parent as "parent.currency". */
  | (FieldBase & { type: "money"; currencyFrom: string })
  | (FieldBase & { type: "currency"; default: string })
  | (FieldBase & { type: "date"; default?: "today" })
  | (FieldBase & { type: "time" })
  | (FieldBase & { type: "select"; options: Option[]; default?: string })
  | (FieldBase & { type: "tags" })
  | (FieldBase & { type: "boolean"; default?: boolean })
  | (FieldBase & { type: "url" })
  | (FieldBase & { type: "email" })
  | (FieldBase & { type: "rating" })
  /** `to` is a collection id. */
  | (FieldBase & { type: "relation"; to: TableName });

export type FieldType = FieldDef["type"];

export interface CollectionDef {
  /** The table name. Also the URL segment, with dashes. */
  id: TableName;
  label: { one: string; many: string };
  description: string;
  icon: LucideIcon;
  titleField: string;
  fields: FieldDef[];
  /** Fields shown next to the title in lists. */
  columns: string[];
  filters?: string[];
  /** Select field used for board columns. */
  boardBy?: string;
  sort: { field: string; ascending: boolean };
  /** Boolean field that turns each row into a checklist item. */
  checklist?: string;
  /** Appears in the module's navigation. Otherwise it is reached through its parent record. */
  nav?: boolean;
  /** Gives each record its own page, with the listed collections as tabs. */
  detail?: {
    /** Long-form fields shown as documents in the main column. */
    documents: string[];
    related?: { collection: TableName; via: string }[];
  };
  /** Feeds the dashboard, the calendar and module overviews. */
  deadline?: {
    field: string;
    label: string;
    open: { field: string; values: (string | boolean)[] };
  };
  /** Included in global search. */
  searchable?: boolean;
  /** Second date may not be before the first. */
  orderedDates?: [string, string];
  /** Shown when there is nothing yet: says what the collection is for. */
  empty: string;
}

export interface ModuleDef {
  /** URL segment. */
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  href: string;
  collections: CollectionDef[];
  /** The collection the landing page shows, for modules built around a single one. */
  home?: TableName;
  /** Extra pages that are not collections. */
  pages?: { label: string; href: string; icon: LucideIcon }[];
}

export type FieldValue = string | number | boolean | string[] | null;
/** A database row, seen through its collection definition. */
export type RecordRow = { id: string } & Record<string, FieldValue | undefined>;
export type RelationOptions = Partial<Record<TableName, { id: string; title: string }[]>>;

export const isEmpty = (v: FieldValue | undefined): boolean => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
