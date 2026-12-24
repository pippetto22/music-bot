import { z } from "zod";
import type { CollectionDef, FieldDef, FieldValue } from "./types";
import { isDateString } from "@/lib/dates";

const emptyToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

const httpUrl = z.url({ protocol: /^https?$/, error: "Enter a full link starting with https://" }).max(2000);

function valueSchema(field: FieldDef): z.ZodType<FieldValue> {
  switch (field.type) {
    case "text":
      return z.string().trim().min(1, "Required").max(field.max ?? 200, `Keep it under ${field.max ?? 200} characters`);
    case "markdown":
      return z.string().max(200_000, "This text is too long");
    case "number":
    case "money": {
      const { min, max, integer } = field.type === "money" ? { min: 0, max: 999_999_999_999, integer: false } : field;
      let s = z.number({ error: "Enter a number" });
      if (integer) s = s.int("Enter a whole number");
      if (min !== undefined) s = s.min(min, `Must be ${min} or more`);
      if (max !== undefined) s = s.max(max, `Must be ${max} or less`);
      return s;
    }
    case "currency":
      return z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a 3-letter code such as EUR");
    case "date":
      return z.string().refine(isDateString, "Enter a valid date");
    case "time":
      return z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Enter a valid time");
    case "select":
      return z.string().refine((v) => field.options.some((o) => o.value === v), "Choose one of the options");
    case "tags":
      return z.array(z.string().trim().toLowerCase().min(1).max(50)).max(30).transform((t) => [...new Set(t)]);
    case "boolean":
      return z.boolean();
    case "url":
      return httpUrl;
    case "email":
      return z.email("Enter a valid email address").max(254);
    case "rating":
      return z.number().int().min(1).max(5);
    case "relation":
      return z.guid("Choose an item from the list");
  }
}

/** Fields the database declares NOT NULL even though the form lets you leave them alone. */
const neverNull = (field: FieldDef) => field.required || field.type === "boolean" || field.type === "tags";

export function defaultValue(field: FieldDef, today: string): FieldValue {
  if (field.type === "tags") return [];
  if (field.type === "boolean") return field.default ?? false;
  if (field.type === "date") return field.default === "today" ? today : null;
  if ("default" in field && field.default !== undefined) return field.default;
  return null;
}

/**
 * The one validation used by forms and by the server.
 * "create" requires every required field; "update" validates only what is sent.
 * Unknown keys (owner_id, for example) are rejected.
 */
export function recordSchema(collection: CollectionDef, mode: "create" | "update") {
  const shape: Record<string, z.ZodType> = {};
  for (const field of collection.fields) {
    const base = valueSchema(field);
    const nullable = neverNull(field)
      ? z.preprocess(emptyToNull, z.any().refine((v) => v !== null && v !== undefined, "Required").pipe(base))
      : z.preprocess(emptyToNull, base.nullable());
    shape[field.name] = mode === "create" && field.required ? nullable : nullable.optional();
  }
  return z.strictObject(shape).superRefine((values, ctx) => {
    if (!collection.orderedDates) return;
    const [start, end] = collection.orderedDates;
    const a = values[start], b = values[end];
    if (typeof a === "string" && typeof b === "string" && b < a) {
      ctx.addIssue({ code: "custom", path: [end], message: "Must not be before the start" });
    }
  });
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    out[key] ??= issue.message;
  }
  return out;
}
