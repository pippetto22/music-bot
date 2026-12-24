import type { FieldDef, Option } from "./types";

/** Short builders so module files read like a description of the data. */
type Extra<T extends FieldDef["type"]> = Partial<Omit<Extract<FieldDef, { type: T }>, "type" | "name" | "label">>;

export const f = {
  text: (name: string, label: string, x: Extra<"text"> = {}): FieldDef => ({ type: "text", name, label, ...x }),
  markdown: (name: string, label: string, x: Extra<"markdown"> = {}): FieldDef => ({ type: "markdown", name, label, ...x }),
  number: (name: string, label: string, x: Extra<"number"> = {}): FieldDef => ({ type: "number", name, label, ...x }),
  money: (name: string, label: string, x: Extra<"money"> = {}): FieldDef => ({ type: "money", name, label, currencyFrom: "currency", ...x }),
  currency: (x: Extra<"currency"> = {}): FieldDef => ({ type: "currency", name: "currency", label: "Currency", required: true, default: "USD", ...x }),
  date: (name: string, label: string, x: Extra<"date"> = {}): FieldDef => ({ type: "date", name, label, ...x }),
  time: (name: string, label: string, x: Extra<"time"> = {}): FieldDef => ({ type: "time", name, label, ...x }),
  tags: (name: string, label: string, x: Extra<"tags"> = {}): FieldDef => ({ type: "tags", name, label, ...x }),
  boolean: (name: string, label: string, x: Extra<"boolean"> = {}): FieldDef => ({ type: "boolean", name, label, ...x }),
  url: (name: string, label: string, x: Extra<"url"> = {}): FieldDef => ({ type: "url", name, label, ...x }),
  email: (name: string, label: string, x: Extra<"email"> = {}): FieldDef => ({ type: "email", name, label, ...x }),
  rating: (name: string, label: string, x: Extra<"rating"> = {}): FieldDef => ({ type: "rating", name, label, ...x }),
  relation: (name: string, label: string, to: Extract<FieldDef, { type: "relation" }>["to"], x: Extra<"relation"> = {}): FieldDef =>
    ({ type: "relation", name, label, to, ...x }),
  /** Options are written as "value:Label:tone". The first is the default when the field is required. */
  select: (name: string, label: string, options: string[], x: Omit<Extra<"select">, "options"> = {}): FieldDef => {
    const parsed = options.map((o): Option => {
      const [value = "", text = "", tone] = o.split(":");
      return { value, label: text, tone: tone as Option["tone"] };
    });
    const required = x.required ?? true;
    return { type: "select", name, label, options: parsed, ...x, required, default: x.default ?? (required ? parsed[0]?.value : undefined) };
  },
};
