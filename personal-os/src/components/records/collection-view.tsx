"use client";

import { ArrowDown, ArrowUp, Columns3, List, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Board } from "./board";
import { FieldValue, StatusMenu } from "./field-value";
import { RecordSheet } from "./record-sheet";
import { useRecords } from "./use-records";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState, FilterRow, Progress } from "@/components/ui/display";
import { Input, Select } from "@/components/ui/form";
import { collectionHref, getCollection, getField } from "@/core/registry";
import { isEmpty, type CollectionDef, type FieldDef, type FieldValue as Value, type RecordRow, type RelationOptions, type TableName } from "@/core/types";
import { cn } from "@/lib/utils";

interface Props {
  collection: TableName;
  rows: RecordRow[];
  relations: RelationOptions;
  /** Set when shown inside another record, whose id new items receive. */
  parent?: { via: string; id: string; currency?: string };
  /** The server stopped at its limit, so searching here would miss older items. */
  truncated?: boolean;
  /** Worked-out progress per record, shown as an extra column. */
  progress?: Record<string, number | null>;
}

type Sort = { field: string; ascending: boolean };

function sortRows(rows: RecordRow[], sort: Sort, field: FieldDef | undefined, relations: RelationOptions) {
  const key = (row: RecordRow): string | number | null => {
    const v = row[sort.field];
    if (v === null || v === undefined || v === "") return null;
    if (field?.type === "select") return field.options.findIndex((o) => o.value === v);
    if (field?.type === "relation") return relations[field.to]?.find((o) => o.id === v)?.title ?? null;
    return typeof v === "boolean" ? Number(v) : Array.isArray(v) ? v.join() : v;
  };
  return rows.toSorted((a, b) => {
    const x = key(a), y = key(b);
    // Empty values go last in both directions.
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return sort.ascending ? order : -order;
  });
}

/** List, board, filters, search and editing for any collection. */
export function CollectionView({ collection: id, rows: initial, relations, parent, truncated, progress }: Props) {
  const collection = getCollection(id);
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const { rows, patch, remove } = useRecords(id, initial);

  // On its own page the view lives in the address, so it survives reloads and can be bookmarked.
  const fromUrl = (key: string) => (parent ? null : params.get(key));
  const filterFields = (collection.filters ?? []).filter((name) => name !== parent?.via).map((name) => getField(collection, name)!);
  const [query, setQuery] = useState("");
  const [view, setView] = useState(fromUrl("view") === "board" && collection.boardBy ? "board" : "list");
  const [filters, setFilters] = useState<Record<string, string>>(() => Object.fromEntries(filterFields.flatMap((x) => (fromUrl(x.name) ? [[x.name, fromUrl(x.name)!]] : []))));
  const [sort, setSort] = useState<Sort>(collection.sort);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  const remember = (key: string, value: string | null) => {
    if (parent) return;
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value); else next.delete(key);
    window.history.replaceState(null, "", next.size ? `${path}?${next}` : path);
  };

  // ?new=1 and ?edit=id open the editor: that is how the palette and the dashboard link here.
  const isNew = adding || (!parent && params.get("new") === "1");
  const editId = editing ?? (parent ? null : params.get("edit"));
  const record = editId ? (rows.find((r) => r.id === editId) ?? null) : null;
  const close = () => { setAdding(false); setEditing(null); if (params.has("new") || params.has("edit")) { const next = new URLSearchParams(window.location.search); for (const key of [...next.keys()]) if (key === "new" || key === "edit" || key.startsWith("set.")) next.delete(key); router.replace(next.size ? `${path}?${next}` : path, { scroll: false }); } };

  const titleField = getField(collection, collection.titleField)!;
  const columns = collection.columns.filter((c) => c !== parent?.via).flatMap((c) => getField(collection, c) ?? []);
  const statusName = collection.boardBy ?? "status";

  const visible = (() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const text = (row: RecordRow) => collection.fields.map((x) => {
      const v = row[x.name];
      if (x.type === "relation") return relations[x.to]?.find((o) => o.id === v)?.title;
      if (x.type === "select") return x.options.find((o) => o.value === v)?.label;
      return Array.isArray(v) ? v.join(" ") : v;
    }).join(" ").toLowerCase();
    const kept = rows.filter((row) => Object.entries(filters).every(([name, v]) => row[name] === v) && (words.length === 0 || words.every((w) => text(row).includes(w))));
    return sortRows(kept, sort, getField(collection, sort.field), relations);
  })();

  const open = (row: RecordRow) => (collection.detail ? router.push(`${collectionHref(id)}/${row.id}`) : setEditing(row.id));
  const title = (row: RecordRow, className?: string) => {
    const text = String(row[collection.titleField] ?? "Untitled");
    const styles = cn("text-left font-medium hover:underline underline-offset-4", className);
    return collection.detail
      ? <Link href={`${collectionHref(id)}/${row.id}`} className={styles}>{text}</Link>
      : <button type="button" onClick={() => setEditing(row.id)} className={styles}>{text}</button>;
  };
  const cell = (field: FieldDef, row: RecordRow) =>
    field.name === statusName && field.type === "select"
      ? <StatusMenu field={field} value={String(row[field.name])} onChange={(v) => patch(row.id, { [field.name]: v })} />
      : <FieldValue field={field} row={row} relations={relations} parentCurrency={parent?.currency} />;

  const addButton = <Button variant={parent ? "secondary" : "primary"} onClick={() => setAdding(true)}><Plus />{`New ${collection.label.one.toLowerCase()}`}</Button>;
  const filtering = query.trim() !== "" || Object.keys(filters).length > 0;
  // Links can suggest values: ?new=1&set.title=Week+12
  const suggested = Object.fromEntries([...params].flatMap(([key, v]) => (!parent && key.startsWith("set.") && getField(collection, key.slice(4)) ? [[key.slice(4), v]] : [])));
  const defaults: Record<string, Value> = { ...filters, ...suggested, ...(parent ? { [parent.via]: parent.id } : {}) };
  const boardField = collection.boardBy ? getField(collection, collection.boardBy) : undefined;

  return (
    <div>
      {rows.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {(rows.length > 7 || filtering) && (
            <div className="relative max-md:w-full">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" />
              <Input type="search" aria-label={`Search ${collection.label.many.toLowerCase()}`} placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-8 md:w-48" />
            </div>
          )}
          {filterFields.length > 0 && <FilterRow>{filterFields.map((field) => <Filter key={field.name} field={field} rows={rows} relations={relations} value={filters[field.name] ?? ""} onChange={(v) => {
            setFilters(({ [field.name]: _, ...rest }) => (v ? { ...rest, [field.name]: v } : rest));
            remember(field.name, v);
          }} />)}</FilterRow>}
          <div className="ml-auto flex items-center gap-2">
            {boardField && (
              <div role="group" aria-label="View" className="flex rounded-md border border-line-strong p-0.5">
                {([["list", List], ["board", Columns3]] as const).map(([v, Icon]) => (
                  <button key={v} type="button" aria-label={`${v === "list" ? "List" : "Board"} view`} aria-pressed={view === v} onClick={() => { setView(v); remember("view", v === "list" ? null : v); }} className={cn("grid h-6.5 w-8 place-items-center rounded text-ink-3", view === v && "bg-hover text-ink")}><Icon className="size-4" /></button>
                ))}
              </div>
            )}
            {addButton}
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState icon={collection.icon} title={`No ${collection.label.many.toLowerCase()} yet`} action={addButton} className="rounded-xl border border-dashed border-line-strong">{collection.empty}</EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState icon={Search} title="Nothing matches" action={<Button onClick={() => { setQuery(""); setFilters({}); filterFields.forEach((x) => remember(x.name, null)); }}>Clear filters</Button>}>Try fewer words or another filter.</EmptyState>
      ) : view === "board" && boardField?.type === "select" ? (
        <Board columns={boardField.options} items={visible} columnOf={(r) => String(r[boardField.name])} titleOf={(r) => String(r[collection.titleField])} onMove={(r, v) => patch(r.id, { [boardField.name]: v })}>
          {(row) => (
            <>
              {title(row)}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui text-ink-2">
                {columns.filter((c) => c.name !== boardField.name && !isEmpty(row[c.name])).map((c) => <span key={c.name} className="max-w-full truncate">{cell(c, row)}</span>)}
                {progress && typeof progress[row.id] === "number" && <span className="tabular">{Math.round(progress[row.id]! * 100)}% done</span>}
              </div>
            </>
          )}
        </Board>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-surface">
          <table className="w-full table-fixed text-ui">
            <thead className="border-b text-left text-ink-3 max-md:sr-only">
              <tr>
                {collection.checklist && <th className="w-11"><span className="sr-only">Done</span></th>}
                {[titleField, ...columns].map((field, i) => <SortHeader key={field.name} field={field} wide={i === 0} sort={sort} onSort={setSort} />)}
                {progress && <th scope="col" className="w-44 px-4 font-medium">Progress</th>}
              </tr>
            </thead>
            <tbody className="divide-y">
              {visible.map((row) => {
                const done = collection.checklist ? Boolean(row[collection.checklist]) : false;
                return (
                  <tr key={row.id} className="cursor-pointer transition-colors hover:bg-hover/50" onClick={(e) => { if (!(e.target as Element).closest("a, button, [role=menu]")) open(row); }}>
                    {collection.checklist && (
                      <td className="w-11 pl-4 align-middle"><Checkbox checked={done} aria-label={`${String(row[collection.titleField])}: done`} onCheckedChange={(v) => patch(row.id, { [collection.checklist!]: v === true })} /></td>
                    )}
                    <td className="px-4 py-2.5">
                      {title(row, cn("line-clamp-2 break-words", done && "text-ink-3 line-through"))}
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-2 md:hidden">
                        {columns.filter((c) => !isEmpty(row[c.name]) && row[c.name] !== false).map((c) => <span key={c.name} className="max-w-full truncate">{c.type === "date" && <span className="text-ink-3">{c.label} </span>}{cell(c, row)}</span>)}
                        {progress && typeof progress[row.id] === "number" && <span className="tabular">{Math.round(progress[row.id]! * 100)}% done</span>}
                      </div>
                    </td>
                    {columns.map((c) => <td key={c.name} className="truncate px-4 py-2.5 text-ink-2 max-md:hidden">{cell(c, row)}</td>)}
                    {progress && <td className="px-4 py-2.5 max-md:hidden"><Progress value={progress[row.id] ?? null} label={`Progress of ${String(row[collection.titleField])}`} /></td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {truncated && <p className="mt-2 text-ui text-ink-3">Showing the first {rows.length} items.</p>}

      <RecordSheet open={isNew || record !== null} onClose={close} collection={id} record={record} relations={relations} defaults={defaults} hidden={parent ? hiddenIn(collection, parent.via) : []}
        onSaved={(savedId) => { if (!record && collection.detail && !parent) {
            // Going back should return to the list, not to an empty form.
            const go = params.has("new") ? router.replace : router.push;
            go(`${collectionHref(id)}/${savedId}`);
          } else close(); }}
        onDelete={record ? () => remove(record.id) : undefined} />
    </div>
  );
}

/** A milestone inside a goal does not ask for a project, and the other way round. */
const hiddenIn = (c: CollectionDef, via: string) => (c.id === "milestones" ? ["project_id", "goal_id"] : [via]);

function Filter({ field, rows, relations, value, onChange }: { field: FieldDef; rows: RecordRow[]; relations: RelationOptions; value: string; onChange: (v: string) => void }) {
  const options = field.type === "select" ? field.options.map((o) => [o.value, o.label] as const)
    : field.type === "relation" ? (relations[field.to] ?? []).map((o) => [o.id, o.title] as const)
    : [...new Set(rows.flatMap((r) => (r[field.name] ? [String(r[field.name])] : [])))].toSorted().map((v) => [v, v] as const);
  if (options.length === 0) return null;
  return (
    <Select aria-label={`Filter by ${field.label.toLowerCase()}`} value={value} onChange={(e) => onChange(e.target.value)} className="w-auto max-w-44">
      <option value="">{field.label}: all</option>
      {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
    </Select>
  );
}

function SortHeader({ field, wide, sort, onSort }: { field: FieldDef; wide: boolean; sort: Sort; onSort: (s: Sort) => void }) {
  const active = sort.field === field.name;
  const Arrow = sort.ascending ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={active ? (sort.ascending ? "ascending" : "descending") : "none"} className={cn("px-4 font-medium", wide && "w-[38%]")}>
      <button type="button" onClick={() => onSort({ field: field.name, ascending: active ? !sort.ascending : true })} className="flex h-9 max-w-full items-center gap-1 hover:text-ink"><span className="truncate">{field.label}</span>{active && <Arrow aria-hidden className="size-3 shrink-0" />}</button>
    </th>
  );
}
