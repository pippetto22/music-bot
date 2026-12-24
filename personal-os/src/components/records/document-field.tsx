"use client";

import { Pencil } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { saveRecord } from "@/core/actions";
import type { TableName } from "@/core/types";
import { countWords, plural } from "@/lib/format";
import { cn } from "@/lib/utils";

/** A long text you read as a document and edit in place. */
export function DocumentField({ collection, recordId, name, label, value, placeholder, wordLimit }: {
  collection: TableName; recordId: string; name: string; label: string; value: string; placeholder?: string; wordLimit?: number | null;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = () => start(async () => {
    try {
      const result = await saveRecord(collection, recordId, { [name]: draft });
      if (result.ok) setDraft(null);
      else toast.error(result.fields?.[name] ?? result.error);
    } catch {
      toast.error("No connection. Your text is still here, try saving again.");
    }
  });
  const words = countWords(draft ?? value);
  const over = wordLimit ? words > wordLimit : false;
  return (
    <section aria-label={label} className="min-w-0 rounded-xl border bg-surface">
      <div className="flex h-11 items-center justify-between gap-3 px-4">
        <h2 className="font-medium">{label}</h2>
        <div className="flex items-center gap-2">
          {wordLimit && <span className={cn("tabular text-ui text-ink-3", over && "font-medium text-danger")}>{words} / {plural(wordLimit, "word")}{over && `, ${words - wordLimit} over`}</span>}
          {draft === null && value && <Button variant="ghost" size="icon-sm" aria-label={`Edit ${label.toLowerCase()}`} onClick={() => setDraft(value)}><Pencil /></Button>}
        </div>
      </div>
      <div className="px-4 pb-4">
        {draft !== null ? (
          <div onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save(); }}>
            <Textarea autoFocus aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} className="min-h-32 max-w-none leading-6" />
            <div className="mt-2 flex items-center justify-end gap-2">
              <span className="mr-auto text-ui text-ink-3 max-sm:hidden">Markdown works here.</span>
              <Button onClick={() => (draft === value || window.confirm("Discard your changes?")) && setDraft(null)}>Cancel</Button>
              <Button variant="primary" disabled={pending} onClick={save}>{pending ? "Saving…" : "Save"}</Button>
            </div>
          </div>
        ) : value ? <Markdown>{value}</Markdown> : (
          <button type="button" onClick={() => setDraft("")} className="w-full rounded-md text-left text-ink-3 hover:text-ink-2">{placeholder ?? "Write something…"}</button>
        )}
      </div>
    </section>
  );
}
