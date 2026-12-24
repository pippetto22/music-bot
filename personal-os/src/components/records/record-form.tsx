"use client";

import { Star, X } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { useApp } from "@/components/shell/app-context";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/checkbox";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";
import { saveRecord } from "@/core/actions";
import { getCollection } from "@/core/registry";
import { defaultValue, fieldErrors, recordSchema } from "@/core/schema";
import type { FieldDef, FieldValue, RecordRow, RelationOptions, TableName } from "@/core/types";
import { cn } from "@/lib/utils";

type Values = Record<string, FieldValue>;

export interface RecordFormProps {
  collection: TableName;
  /** null creates a new record. */
  record: RecordRow | null;
  relations: RelationOptions;
  /** Starting values for a new record. */
  defaults?: Values;
  /** Fields decided by the context, such as the project a task is added to. */
  hidden?: string[];
  onSaved: (id: string) => void;
  onCancel: () => void;
  /** Called when something has been typed that closing would lose. */
  onDirty?: () => void;
  footer?: React.ReactNode;
}

/** The one form behind every module, generated from the collection definition. */
export function RecordForm({ collection: id, record, relations, defaults, hidden = [], onSaved, onCancel, onDirty, footer }: RecordFormProps) {
  const collection = getCollection(id);
  const { today } = useApp();
  // Long documents are edited on the record's own page, not squeezed into a side panel.
  const fields = collection.fields.filter((x) => !hidden.includes(x.name) && !(collection.detail && x.type === "markdown"));
  const [values, setValues] = useState<Values>(() =>
    Object.fromEntries(collection.fields.map((x) => [x.name, record ? (record[x.name] ?? null) : (defaults?.[x.name] ?? defaultValue(x, today))])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const prefix = useId();

  const set = (name: string, value: FieldValue) => {
    onDirty?.();
    setValues((v) => ({ ...v, [name]: value }));
    setErrors(({ [name]: _, ...rest }) => rest);
  };
  const showErrors = (next: Record<string, string>) => {
    setErrors(next);
    const first = fields.find((x) => next[x.name]);
    if (first) form.current?.querySelector<HTMLElement>(`[data-field="${first.name}"]`)?.focus();
  };

  const submit = () => {
    const names = [...fields.map((x) => x.name), ...(record ? [] : hidden)];
    const payload = Object.fromEntries(names.filter((n) => values[n] !== undefined).map((n) => [n, values[n]!]));
    const checked = recordSchema(collection, record ? "update" : "create").safeParse(payload);
    if (!checked.success) return showErrors(fieldErrors(checked.error));
    start(async () => {
      try {
        const result = await saveRecord(id, record?.id ?? null, payload);
        if (result.ok) return onSaved(result.id);
        if (result.fields) showErrors(result.fields);
        toast.error(result.error);
      } catch {
        toast.error("No connection. Nothing was saved, your input is still here.");
      }
    });
  };

  return (
    <form ref={form} noValidate className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } }}>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          {fields.map((field, i) => (
            <div key={field.name} className={cn(isWide(field, collection.titleField) && "col-span-2")}>
              {field.type === "boolean" ? (
                <label className="flex items-center justify-between gap-3 text-ui font-medium text-ink-2">
                  {field.label}
                  <Switch checked={Boolean(values[field.name])} onCheckedChange={(v) => set(field.name, v)} data-field={field.name} />
                </label>
              ) : (
                <FormField id={prefix + field.name} label={field.label} help={field.help} error={errors[field.name]} required={field.required && field.type !== "select"}>
                  <Control field={field} id={prefix + field.name} value={values[field.name] ?? null} onChange={(v) => set(field.name, v)}
                    relations={relations} selfId={record?.id} invalid={Boolean(errors[field.name])} describedBy={errors[field.name] || field.help ? `${prefix}${field.name}-note` : undefined}
                    autoFocus={i === 0 && !record} />
                </FormField>
              )}
            </div>
          ))}
        </div>
        {footer}
      </div>
      <div className="flex justify-end gap-2 border-t px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={pending}>{pending ? "Saving…" : record ? "Save" : `Add ${collection.label.one.toLowerCase()}`}</Button>
      </div>
    </form>
  );
}

const isWide = (field: FieldDef, titleField: string) =>
  field.name === titleField || ["markdown", "url", "tags", "boolean", "relation", "email", "rating"].includes(field.type) || Boolean(field.help);

interface ControlProps {
  field: FieldDef; id: string; value: FieldValue; onChange: (v: FieldValue) => void;
  relations: RelationOptions; selfId?: string; invalid: boolean; describedBy?: string; autoFocus?: boolean;
}

function Control({ field, id, value, onChange, relations, selfId, invalid, describedBy, autoFocus }: ControlProps) {
  const common = { id, "data-field": field.name, "aria-invalid": invalid || undefined, "aria-describedby": describedBy, autoFocus };
  const text = value === null ? "" : String(value);
  switch (field.type) {
    case "markdown":
      return <Textarea {...common} value={text} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className="max-h-80" />;
    case "select":
      return (
        <Select {...common} value={text} onChange={(e) => onChange(e.target.value || null)}>
          {!field.required && <option value="">None</option>}
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      );
    case "relation": {
      const options = (relations[field.to] ?? []).filter((o) => o.id !== selfId);
      const name = getCollection(field.to).label;
      return (
        <Select {...common} value={text} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">{options.length ? "None" : `No ${name.many.toLowerCase()} yet`}</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
        </Select>
      );
    }
    case "number":
    case "money":
      return <NumberInput {...common} value={value as number | null} onChange={onChange} />;
    case "date":
    case "time":
      return <Input {...common} type={field.type} value={field.type === "time" ? text.slice(0, 5) : text} onChange={(e) => onChange(e.target.value || null)} />;
    case "rating":
      return (
        <div role="radiogroup" aria-label={field.label} className="flex h-8 items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5`} data-field={n === 1 ? field.name : undefined} onClick={() => onChange(value === n ? null : n)}>
              <Star className={cn("size-5", typeof value === "number" && n <= value ? "fill-ink text-ink" : "text-ink-3")} />
            </button>
          ))}
        </div>
      );
    case "tags":
      return <TagsInput {...common} value={(value as string[] | null) ?? []} onChange={onChange} />;
    case "boolean":
      return null;
    default: {
      const suggestions = field.type === "text" ? field.suggestions : undefined;
      return (
        <>
          <Input {...common} type={field.type === "url" || field.type === "email" ? field.type : "text"} value={text}
            maxLength={field.type === "text" ? (field.max ?? 200) : undefined}
            placeholder={field.placeholder ?? (field.type === "url" ? "https://" : undefined)} list={suggestions ? `${id}-list` : undefined}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => { if (field.type === "url" && /^[\w-]+(\.[\w-]+)+/.test(text)) onChange(`https://${text}`); }} />
          {suggestions && <datalist id={`${id}-list`}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
        </>
      );
    }
  }
}

/** Keeps what is typed as text, so "7." or "-" are not erased while typing. Accepts decimal commas. */
function NumberInput({ value, onChange, ...props }: { value: number | null; onChange: (v: FieldValue) => void } & Omit<React.ComponentProps<"input">, "value" | "onChange">) {
  const [text, setText] = useState(value === null ? "" : String(value));
  return (
    <Input {...props} inputMode="decimal" value={text} className="tabular"
      onChange={(e) => {
        setText(e.target.value);
        const raw = e.target.value.trim().replace(/^(-?\d+),(\d+)$/, "$1.$2");
        // Text that is not a number is passed on, so validation can say so.
        onChange(raw === "" ? null : Number.isFinite(Number(raw)) ? Number(raw) : raw);
      }} />
  );
}

function TagsInput({ value, onChange, ...props }: { value: string[]; onChange: (v: string[]) => void } & Omit<React.ComponentProps<"input">, "value" | "onChange">) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const tags = raw.split(",").map((t) => t.trim().toLowerCase().replace(/^#/, "")).filter(Boolean);
    if (tags.length) onChange([...new Set([...value, ...tags])]);
    setDraft("");
  };
  return (
    <div className="space-y-2">
      <Input {...props} value={draft} placeholder="Type a tag and press Enter" maxLength={50}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && draft.trim() && !e.metaKey && !e.ctrlKey) { e.preventDefault(); add(draft); }
          if (e.key === "Backspace" && !draft) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(draft)} />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <button key={tag} type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Remove ${tag}`} className="inline-flex h-6 items-center gap-1 rounded bg-hover px-2 text-2xs font-medium text-ink-2 hover:text-ink">
              {tag}<X aria-hidden className="size-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
