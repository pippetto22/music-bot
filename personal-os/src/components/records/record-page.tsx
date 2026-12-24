import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionView } from "./collection-view";
import { DocumentField } from "./document-field";
import { FieldValue } from "./field-value";
import { RecordHeader } from "./record-header";
import { Card, CardHeader } from "@/components/ui/display";
import { getRecord, LIST_LIMIT, listRecords, relationOptions } from "@/core/data";
import { collectionHref, collectionSlug, getCollection } from "@/core/registry";
import { isEmpty, type TableName } from "@/core/types";
import { cn } from "@/lib/utils";
import { tasksOf } from "@/modules/tasks/data";
import { LinkedTasks } from "@/modules/tasks/task-list";
import { recordWidgets } from "@/modules/widgets";

/** The category a task gets when it is added from inside another module. */
const TASK_CATEGORY: Partial<Record<TableName, string>> = { projects: "projects", startups: "business", applications: "university", subjects: "school" };

/** One record's workspace: overview, plus a tab for everything that belongs to it. */
export async function RecordPage({ collection: id, recordId, tab }: { collection: TableName; recordId: string; tab?: string }) {
  const collection = getCollection(id);
  const related = collection.detail?.related ?? [];
  const [record, relations, ...lists] = await Promise.all([
    getRecord(id, recordId),
    relationOptions([id, ...related.map((r) => r.collection)]),
    ...related.map((r) => (r.collection === "tasks" ? tasksOf(r.via, recordId) : listRecords(r.collection, { field: r.via, value: recordId }))),
  ]);
  if (!record) notFound();

  const href = `${collectionHref(id)}/${recordId}`;
  const index = related.findIndex((r) => collectionSlug(r.collection) === tab);
  const active = related[index];
  const documents = collection.fields.filter((x) => collection.detail?.documents.includes(x.name));
  const properties = collection.fields.filter((x) => x.type !== "markdown" && x.name !== collection.titleField && x.name !== "status");
  const widgets = recordWidgets[id];
  const tabClass = (on: boolean) => cn("-mb-px flex items-center gap-1.5 border-b-2 border-transparent px-2.5 py-2 text-ui font-medium whitespace-nowrap text-ink-3 hover:text-ink", on && "border-ink text-ink");
  // A canvas of many short texts reads better in two columns; an essay does not.
  const canvas = documents.length > 4;

  return (
    <>
      <RecordHeader collection={id} record={record} relations={relations} />
      {related.length > 0 && (
        <nav aria-label="Sections" className="-mx-4 mb-5 flex gap-1 overflow-x-auto border-b px-4 md:mx-0 md:px-0">
          <Link href={href} aria-current={active ? undefined : "page"} className={tabClass(!active)}>Overview</Link>
          {related.map((r, i) => {
            const rows = lists[i] as { parent_id?: unknown }[];
            const count = r.collection === "tasks" ? rows.filter((t) => !t.parent_id).length : rows.length;
            return <Link key={r.collection} href={`${href}?tab=${collectionSlug(r.collection)}`} scroll={false} aria-current={active === r ? "page" : undefined} className={tabClass(active === r)}>{r.collection === id ? `Contributing ${collection.label.many.toLowerCase().replace("all ", "")}` : getCollection(r.collection).label.many}{count > 0 && <span className="tabular text-2xs text-ink-3">{count}</span>}</Link>;
          })}
        </nav>
      )}

      {active?.collection === "tasks" ? (
        <LinkedTasks tasks={lists[index] as Awaited<ReturnType<typeof tasksOf>>} relations={relations} via={active.via} id={recordId} category={TASK_CATEGORY[id] ?? "personal"} />
      ) : active ? (
        <CollectionView key={active.collection} collection={active.collection} rows={lists[index] as Awaited<ReturnType<typeof listRecords>>} relations={relations} parent={{ via: active.via, id: recordId, currency: typeof record.currency === "string" ? record.currency : undefined }} truncated={lists[index]!.length >= LIST_LIMIT} />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="order-2 min-w-0 space-y-4 lg:order-1">
            {widgets?.main && <widgets.main record={record} />}
            <div className={cn("grid gap-4", canvas && "md:grid-cols-2")}>
              {documents.map((field, i) => (
                <div key={field.name} className={cn(canvas && i === documents.length - 1 && documents.length % 2 === 1 && "md:col-span-2")}>
                  <DocumentField collection={id} recordId={recordId} name={field.name} label={field.label} value={String(record[field.name] ?? "")} placeholder={field.placeholder} wordLimit={id === "essays" && field.name === "content" ? (record.word_limit as number | null) : undefined} />
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 space-y-4 lg:order-2">
            {widgets?.side && <widgets.side record={record} />}
            <Card>
              <CardHeader title="Details" />
              <dl className="space-y-3 p-4 pt-1">
                {properties.filter((x) => !isEmpty(record[x.name])).map((field) => (
                  <div key={field.name} className="min-w-0">
                    <dt className="text-ui text-ink-3">{field.label}</dt>
                    <dd className="break-words">
                      {field.type === "relation" ? <Link href={`${collectionHref(field.to)}/${record[field.name]}`} className="text-info hover:underline"><FieldValue field={field} row={record} relations={relations} /></Link> : <FieldValue field={field} row={record} relations={relations} />}
                    </dd>
                  </div>
                ))}
                {properties.every((x) => isEmpty(record[x.name])) && <p className="text-ui text-ink-3">Use Edit to add dates, links and more.</p>}
              </dl>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}


