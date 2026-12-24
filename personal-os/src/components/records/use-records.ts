"use client";

import { startTransition, useOptimistic } from "react";
import { toast } from "sonner";
import { deleteRecord, saveRecord } from "@/core/actions";
import type { FieldValue, RecordRow, TableName } from "@/core/types";

type Change = { id: string; values: Record<string, FieldValue> } | { id: string; remove: true };

/**
 * Rows that respond immediately. If the server refuses, React drops the optimistic state, the
 * old value comes back, and the reason is shown.
 */
export function useRecords(collection: TableName, rows: RecordRow[]) {
  const [shown, apply] = useOptimistic(rows, (current: RecordRow[], change: Change) =>
    "remove" in change ? current.filter((r) => r.id !== change.id) : current.map((r) => (r.id === change.id ? { ...r, ...change.values } : r)),
  );
  const run = (change: Change, send: () => ReturnType<typeof deleteRecord>, done?: () => void) =>
    startTransition(async () => {
      apply(change);
      try {
        const result = await send();
        if (result.ok) done?.();
        else toast.error((result.fields && Object.values(result.fields)[0]) || result.error);
      } catch {
        toast.error("No connection. Your change was not saved.");
      }
    });
  return {
    rows: shown,
    patch: (id: string, values: Record<string, FieldValue>) => run({ id, values }, () => saveRecord(collection, id, values)),
    remove: (id: string, done?: () => void) => run({ id, remove: true }, () => deleteRecord(collection, id), done),
  };
}
