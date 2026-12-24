"use client";

import { Command } from "cmdk";
import { CornerDownLeft, FileUser, NotebookPen, Plus, Search, Settings, SquareCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { useApp } from "./app-context";
import { saveRecord } from "@/core/actions";
import { allCollections, collectionHref, getCollection, modules, newRecordHref } from "@/core/registry";
import { searchEverything, type SearchHit } from "@/core/search";
import { relativeDay } from "@/lib/dates";
import { parseQuickTask } from "@/modules/tasks/logic";

const OPEN = "personal-os:palette";
export const openPalette = () => window.dispatchEvent(new Event(OPEN));

const itemClass = "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-ui data-[selected=true]:bg-hover max-md:py-3 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-3";
const groupClass = "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-ink-3";

const places = modules.flatMap((m) => [
  { label: m.name, href: m.href, icon: m.icon },
  ...m.collections.filter((c) => c.nav).map((c) => ({ label: `${m.name} › ${c.label.many}`, href: collectionHref(c.id), icon: c.icon })),
  ...(m.pages ?? []).map((p) => ({ label: `${m.name} › ${p.label}`, href: p.href, icon: FileUser })),
]).concat({ label: "Settings", href: "/settings", icon: Settings });

const creatable = allCollections.filter((c) => c.nav || modules.some((m) => m.home === c.id));

const matches = (label: string, query: string) => query.toLowerCase().split(/\s+/).every((word) => label.toLowerCase().includes(word));

/** Search, go anywhere, and turn whatever you typed into a task or a note. */
export function CommandPalette() {
  const router = useRouter();
  const { today } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [saving, startSaving] = useTransition();
  const [selected, setSelected] = useState("");
  const movedByHand = useRef(false);
  const latest = useRef(0);
  const q = query.trim();

  useEffect(() => {
    const show = () => setOpen(true);
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener(OPEN, show);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener(OPEN, show); window.removeEventListener("keydown", key); };
  }, []);

  useEffect(() => {
    const ticket = ++latest.current;
    const timer = setTimeout(async () => {
      try {
        const found = q.length < 2 ? [] : await searchEverything(q);
        // A slow answer to an old question must not replace a newer one.
        if (ticket !== latest.current) return;
        setHits(found);
        // What was found comes first, so Enter opens it, unless the arrows already chose something else.
        if (found[0] && !movedByHand.current) setSelected(found[0].id);
      } catch {
        if (ticket === latest.current) toast.error("Search is not available right now.");
      }
    }, q.length < 2 ? 0 : 180);
    return () => clearTimeout(timer);
  }, [q]);

  const change = (next: boolean) => { setOpen(next); if (!next) { setQuery(""); setHits([]); } };
  const go = (href: string) => { change(false); router.push(href); };

  const captureTask = () => startSaving(async () => {
    const task = parseQuickTask(q, today);
    const result = await saveRecord("tasks", null, { status: "todo", priority: "normal", category: "personal", ...task });
    if (!result.ok) { toast.error(result.fields?.title ?? result.error); return; }
    toast.success(`Task added${task.due_date ? `, due ${relativeDay(task.due_date, today).toLowerCase()}` : ""}`);
    change(false);
  });
  const captureNote = () => startSaving(async () => {
    // Long thoughts become the content, so nothing is cut off.
    const long = q.length > 120;
    const result = await saveRecord("notes", null, { title: long ? `${q.slice(0, 80).trimEnd()}…` : q, kind: "note", ...(long ? { content: q } : {}) });
    if (!result.ok) { toast.error(result.error); return; }
    toast.success("Note saved", { action: { label: "Open", onClick: () => router.push(`/knowledge/${result.id}`) } });
    change(false);
  });

  const shownPlaces = q ? places.filter((p) => matches(p.label, q)).slice(0, 6) : modules.map((m) => ({ label: m.name, href: m.href, icon: m.icon }));
  const shownNew = q ? creatable.filter((c) => matches(`new ${c.label.one}`, q)).slice(0, 4) : creatable.filter((c) => c.id === "tasks" || c.id === "notes");

  return (
    <Command.Dialog open={open} onOpenChange={change} label="Search or capture" shouldFilter={false} value={selected} onValueChange={setSelected}
      onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") movedByHand.current = true; }}
      overlayClassName="fixed inset-0 z-50 bg-black/50" contentClassName="fixed top-[10vh] left-1/2 z-50 w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 animate-in overflow-hidden rounded-xl border border-line-strong bg-raised shadow-2xl">
      <div className="flex items-center gap-2.5 border-b px-4">
        <Search aria-hidden className="size-4 text-ink-3" />
        <Command.Input value={query} onValueChange={(v) => { movedByHand.current = false; setQuery(v); }} placeholder="Search, or type something to capture" className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-ink-3" />
      </div>
      <Command.List className="max-h-[60vh] overflow-y-auto p-1.5">
        {hits.length > 0 && (
          <Command.Group heading="Found" className={groupClass}>
            {hits.map((hit) => {
              const c = getCollection(hit.collection);
              return (
                <Command.Item key={hit.id} value={hit.id} onSelect={() => go(hit.href)} className={itemClass}>
                  <c.icon aria-hidden /><span className="truncate">{hit.title}</span><span className="ml-auto shrink-0 text-2xs text-ink-3">{c.label.one}</span>
                </Command.Item>
              );
            })}
          </Command.Group>
        )}
        {q && (
          <Command.Group heading="Capture" className={groupClass}>
            <Command.Item value="capture-task" onSelect={captureTask} disabled={saving} className={itemClass}>
              <SquareCheck aria-hidden /><span className="truncate">Add task “{parseQuickTask(q, today).title}”</span><CornerDownLeft aria-hidden className="ml-auto" />
            </Command.Item>
            <Command.Item value="capture-note" onSelect={captureNote} disabled={saving} className={itemClass}><NotebookPen aria-hidden /><span className="truncate">Save note “{q}”</span></Command.Item>
          </Command.Group>
        )}
        {shownNew.length > 0 && (
          <Command.Group heading="Create" className={groupClass}>
            {shownNew.map((c) => <Command.Item key={c.id} value={`new-${c.id}`} onSelect={() => go(newRecordHref(c.id))} className={itemClass}><Plus aria-hidden />New {c.label.one.toLowerCase()}</Command.Item>)}
          </Command.Group>
        )}
        {shownPlaces.length > 0 && (
          <Command.Group heading="Go to" className={groupClass}>
            {shownPlaces.map((p) => <Command.Item key={p.href} value={`go-${p.href}`} onSelect={() => go(p.href)} className={itemClass}><p.icon aria-hidden />{p.label}</Command.Item>)}
          </Command.Group>
        )}
      </Command.List>
      <p className="border-t px-4 py-2 text-2xs text-ink-3">Tasks understand dates and tags: “Finish essay friday !high #university”</p>
    </Command.Dialog>
  );
}
