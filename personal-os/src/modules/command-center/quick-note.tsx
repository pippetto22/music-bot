"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/display";
import { Textarea } from "@/components/ui/form";
import { saveRecord } from "@/core/actions";

/** Write first, organise later: the first line becomes the title. */
export function QuickNote({ recent }: { recent: { id: string; title: string }[] }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const save = () => start(async () => {
    const [first = "", ...rest] = text.trim().split("\n");
    const title = first.length > 120 ? `${first.slice(0, 80).trimEnd()}…` : first;
    const content = first.length > 120 ? text.trim() : rest.join("\n").trim();
    try {
      const result = await saveRecord("notes", null, { title, content, kind: "note" });
      if (result.ok) { setText(""); toast.success("Note saved"); } else toast.error(result.error);
    } catch {
      toast.error("No connection. Your note is still here.");
    }
  });
  return (
    <Card>
      <CardHeader title="Quick note" action={<Button asChild variant="ghost" size="sm"><Link href="/knowledge">All notes</Link></Button>} />
      <div className="px-4 pt-1 pb-3" onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && text.trim() && !pending) { e.preventDefault(); save(); } }}>
        <Textarea aria-label="Quick note" value={text} onChange={(e) => setText(e.target.value)} placeholder="An idea, a word, something you learned…" className="min-h-16" />
        {text.trim() && <div className="mt-2 flex justify-end"><Button variant="primary" size="sm" disabled={pending} onClick={save}>{pending ? "Saving…" : "Save note"}</Button></div>}
      </div>
      {recent.length > 0 && <ul className="border-t px-2 py-1.5">{recent.map((n) => <li key={n.id}><Link href={`/knowledge/${n.id}`} className="block truncate rounded-lg px-2 py-1 text-ui text-ink-2 hover:bg-hover hover:text-ink">{n.title}</Link></li>)}</ul>}
    </Card>
  );
}
