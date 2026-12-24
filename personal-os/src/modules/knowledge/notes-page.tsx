"use client";

import { NotebookPen, Plus, Search, Star } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { NoteSummary } from "./data";
import { plainText } from "./logic";
import { RecordSheet } from "@/components/records/record-sheet";
import { useApp } from "@/components/shell/app-context";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, FilterRow, PageHeader } from "@/components/ui/display";
import { Input, Select } from "@/components/ui/form";
import { getCollection, getField } from "@/core/registry";
import type { RelationOptions } from "@/core/types";
import { dayIn, relativeDay } from "@/lib/dates";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 60;

export function NotesPage({ notes, total, tags, relations }: { notes: NoteSummary[]; total: number; tags: string[]; relations: RelationOptions }) {
  const { today, timeZone } = useApp();
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const kindField = getField(getCollection("notes"), "kind");
  const kinds = kindField?.type === "select" ? kindField.options : [];
  const kind = params.get("kind") ?? "", tag = params.get("tag") ?? "", favorites = params.get("favorites") === "1";
  const filtering = Boolean(params.get("q") || kind || tag || favorites);

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    next.delete("limit");
    for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key);
    start(() => router.replace(next.size ? `${path}?${next}` : path, { scroll: false }));
  };
  const add = <Button variant="primary" onClick={() => update({ new: "1" })}><Plus />New note</Button>;

  return (
    <>
      <PageHeader title="Knowledge" description="What you learn, connected and easy to find." actions={add} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative max-md:w-full">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" />
          <Input type="search" aria-label="Search notes" placeholder="Search titles and text" value={query} className="pl-8 md:w-72"
            onChange={(e) => { const q = e.target.value; setQuery(q); clearTimeout(timer.current); timer.current = setTimeout(() => update({ q: q.trim() || null }), 250); }} />
        </div>
        <FilterRow>
        <Select aria-label="Filter by type" value={kind} onChange={(e) => update({ kind: e.target.value })} className="w-auto"><option value="">Type: all</option>{kinds.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
        {(tags.length > 0 || tag) && <Select aria-label="Filter by tag" value={tag} onChange={(e) => update({ tag: e.target.value })} className="w-auto max-w-44"><option value="">Tag: all</option>{[...new Set([...(tag ? [tag] : []), ...tags])].map((t) => <option key={t} value={t}>{t}</option>)}</Select>}
        <Button aria-pressed={favorites} onClick={() => update({ favorites: favorites ? null : "1" })} className={cn(favorites && "bg-hover")}><Star className={cn(favorites && "fill-current")} />Favorites</Button>
        {filtering && <span aria-live="polite" className="text-ui text-ink-3">{plural(total, "note")}</span>}
        </FilterRow>
      </div>
      {notes.length === 0 ? (
        filtering ? <EmptyState icon={Search} title="No notes match" action={<Button onClick={() => { setQuery(""); start(() => router.replace(path)); }}>Clear filters</Button>}>Try fewer words or another filter.</EmptyState>
          : <EmptyState icon={NotebookPen} title="No notes yet" action={add} className="rounded-xl border border-dashed border-line-strong">Keep notes, articles, books, vocabulary and research. Link them together by writing [[Note title]].</EmptyState>
      ) : (
        <ul className={cn("divide-y overflow-hidden rounded-xl border bg-surface transition-opacity", pending && "opacity-60")}>
          {notes.map((n) => (
            <li key={n.id}>
              <Link href={`/knowledge/${n.id}`} className="block px-4 py-3 hover:bg-hover/50">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 truncate font-medium">{n.title}</span>
                  {n.is_favorite && <Star role="img" aria-label="Favorite" className="size-3 shrink-0 self-center fill-ink-3 text-ink-3" />}
                  <span className="ml-auto shrink-0 text-ui text-ink-3">{relativeDay(dayIn(timeZone, new Date(n.updated_at)), today)}</span>
                </span>
                {n.excerpt && <span className="mt-0.5 line-clamp-2 text-ui text-ink-2">{plainText(n.excerpt)}</span>}
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5"><span className="text-ui text-ink-3">{kinds.find((k) => k.value === n.kind)?.label}</span>{n.tags.map((t) => <Badge key={t}>{t}</Badge>)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {notes.length < total && <div className="mt-3 text-center"><Button disabled={pending} onClick={() => update({ limit: String(notes.length + PAGE_SIZE) })}>Show more</Button></div>}
      <RecordSheet open={params.get("new") === "1"} onClose={() => update({ new: null, title: null })} collection="notes" record={null} relations={relations}
        defaults={{ ...(params.get("title") && { title: params.get("title") }), ...(kind && { kind }), ...(tag && { tags: [tag] }) }} onSaved={(id) => router.replace(`/knowledge/${id}`)} />
    </>
  );
}
