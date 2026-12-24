"use client";

import { ChevronLeft, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusMenu } from "./field-value";
import { ConfirmDelete, RecordSheet } from "./record-sheet";
import { useRecords } from "./use-records";
import { Button } from "@/components/ui/button";
import { collectionHref, getCollection, getField } from "@/core/registry";
import type { RecordRow, RelationOptions, TableName } from "@/core/types";

export function RecordHeader({ collection: id, record, relations }: { collection: TableName; record: RecordRow; relations: RelationOptions }) {
  const collection = getCollection(id);
  const router = useRouter();
  const { rows, patch, remove } = useRecords(id, [record]);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const row = rows[0] ?? record;
  const status = getField(collection, collection.fields.some((x) => x.name === "status") ? "status" : (collection.boardBy ?? ""));
  const del = () => remove(record.id, () => router.replace(collectionHref(id)));
  return (
    <header className="mb-5">
      <Link href={collectionHref(id)} className="-ml-1 inline-flex items-center gap-0.5 text-ui text-ink-3 hover:text-ink"><ChevronLeft aria-hidden className="size-4" />{collection.label.many}</Link>
      <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-xl font-semibold tracking-tight break-words">{String(record[collection.titleField])}</h1>
          {status?.type === "select" && <StatusMenu field={status} value={String(row[status.name])} onChange={(v) => patch(record.id, { [status.name]: v })} />}
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setEditing(true)}><Pencil />Edit</Button>
          <Button variant="ghost" size="icon" aria-label={`Delete ${collection.label.one.toLowerCase()}`} onClick={() => setConfirming(true)}><Trash2 /></Button>
        </div>
      </div>
      <RecordSheet open={editing} onClose={() => setEditing(false)} collection={id} record={record} relations={relations} onSaved={() => setEditing(false)} />
      <ConfirmDelete open={confirming} onOpenChange={setConfirming} collection={id} title={String(record[collection.titleField])} onConfirm={del} />
    </header>
  );
}
