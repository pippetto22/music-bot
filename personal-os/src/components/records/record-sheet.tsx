"use client";

import { Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { RecordForm, type RecordFormProps } from "./record-form";
import { Button } from "@/components/ui/button";
import { Confirm, Sheet } from "@/components/ui/overlay";
import { getCollection } from "@/core/registry";

type Props = Omit<RecordFormProps, "onCancel" | "onDirty"> & { open: boolean; onClose: () => void; onDelete?: () => void };

export function RecordSheet({ open, onClose, onDelete, onSaved, footer, ...form }: Props) {
  const collection = getCollection(form.collection);
  const [confirming, setConfirming] = useState(false);
  const dirty = useRef(false);
  // A stray click next to the panel must not throw away what was typed.
  const close = () => {
    if (dirty.current && !window.confirm("Discard your changes?")) return;
    dirty.current = false;
    onClose();
  };
  const one = collection.label.one.toLowerCase();
  return (
    <>
      <Sheet open={open} onOpenChange={(o) => !o && close()} title={form.record ? `Edit ${one}` : `New ${one}`}>
        <RecordForm key={form.record?.id ?? "new"} {...form} onSaved={(id) => { dirty.current = false; onSaved(id); }} onDirty={() => { dirty.current = true; }} onCancel={close} footer={
          <>
            {footer}
            {form.record && onDelete && <Button variant="ghost" className="-ml-2 text-danger" onClick={() => setConfirming(true)}><Trash2 />Delete {one}</Button>}
          </>
        } />
      </Sheet>
      {onDelete && <ConfirmDelete open={confirming} onOpenChange={setConfirming} collection={form.collection} title={String(form.record?.[collection.titleField] ?? "")} onConfirm={() => { dirty.current = false; onClose(); onDelete(); }} />}
    </>
  );
}

export function ConfirmDelete({ open, onOpenChange, collection: id, title, onConfirm }: { open: boolean; onOpenChange: (o: boolean) => void; collection: RecordFormProps["collection"]; title: string; onConfirm: () => void }) {
  const collection = getCollection(id);
  const contents = (collection.detail?.related ?? []).filter((r) => getCollection(r.collection).fields.some((x) => x.name === r.via && x.required)).map((r) => getCollection(r.collection).label.many.toLowerCase());
  return (
    <Confirm open={open} onOpenChange={onOpenChange} title={`Delete “${title}”?`} action="Delete" onConfirm={onConfirm}
      description={`${contents.length ? `This also deletes its ${contents.join(", ")}. ` : ""}This cannot be undone.`} />
  );
}
