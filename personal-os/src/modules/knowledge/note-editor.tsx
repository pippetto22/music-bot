"use client";

import { Command } from "cmdk";
import { Link2, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { resolveWikiLinks } from "./logic";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Popover } from "@/components/ui/overlay";
import { saveRecord } from "@/core/actions";
import { cn } from "@/lib/utils";

type SaveState = "saved" | "typing" | "saving" | "failed";

/** Reading and writing in one place. Saves by itself a moment after you stop typing. */
export function NoteEditor({ id, content, isFavorite, titles }: { id: string; content: string; isFavorite: boolean; titles: { id: string; title: string }[] }) {
  const router = useRouter();
  const [text, setText] = useState(content);
  const [editing, setEditing] = useState(content === "");
  const [state, setState] = useState<SaveState>("saved");
  const [linking, setLinking] = useState(false);
  const [favorite, setFavorite] = useState(isFavorite);
  const area = useRef<HTMLTextAreaElement>(null);
  const saved = useRef(content);
  const latest = useRef(content);
  const running = useRef(false);

  // One save at a time, always ending with the newest text.
  const flush = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    try {
      while (latest.current !== saved.current) {
        const sending = latest.current;
        setState("saving");
        const result = await saveRecord("notes", id, { content: sending });
        if (!result.ok) throw new Error(result.error);
        saved.current = sending;
      }
      setState("saved");
    } catch {
      setState("failed");
    } finally {
      running.current = false;
    }
  }, [id]);

  useEffect(() => {
    latest.current = text;
    if (text === saved.current) return;
    const timer = setTimeout(flush, 800);
    return () => clearTimeout(timer);
  }, [text, flush]);

  useEffect(() => {
    // Leaving inside the app saves at once; closing the tab asks first.
    const warn = (e: BeforeUnloadEvent) => { if (latest.current !== saved.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => { window.removeEventListener("beforeunload", warn); void flush(); };
  }, [flush]);

  const change = (next: string) => { setText(next); if (next !== saved.current) setState("typing"); };
  const insertLink = (title: string) => {
    const el = area.current;
    const at = el?.selectionStart ?? text.length, end = el?.selectionEnd ?? at;
    change(`${text.slice(0, at)}[[${title}]]${text.slice(end)}`);
    setLinking(false);
    requestAnimationFrame(() => { el?.focus(); const caret = at + title.length + 4; el?.setSelectionRange(caret, caret); });
  };
  const toggleFavorite = async () => {
    setFavorite(!favorite);
    const result = await saveRecord("notes", id, { is_favorite: !favorite }).catch(() => ({ ok: false as const, error: "No connection. Your change was not saved." }));
    if (!result.ok) { setFavorite(favorite); toast.error(result.error); }
  };

  return (
    <section aria-label="Content" className="rounded-xl border bg-surface">
      <div className="flex min-h-11 items-center gap-1 border-b px-2 pl-4">
        <div role="group" aria-label="Mode" className="flex gap-1">
          {([[false, "Read"], [true, "Write"]] as const).map(([mode, name]) => <button key={name} type="button" aria-pressed={editing === mode} onClick={() => { setEditing(mode); if (!mode) void flush().then(() => router.refresh()); }} className={cn("rounded-md px-2 py-1 text-ui font-medium text-ink-3 hover:text-ink", editing === mode && "bg-hover text-ink")}>{name}</button>)}
        </div>
        <span aria-live="polite" className={cn("ml-2 text-ui text-ink-3", state === "failed" && "text-danger")}>
          {state === "saving" || state === "typing" ? "Saving…" : state === "failed" ? <>Not saved. <button type="button" onClick={flush} className="underline">Try again</button></> : ""}
        </span>
        <div className="ml-auto flex items-center">
          {editing && titles.length > 0 && (
            <Popover open={linking} onOpenChange={setLinking} trigger={<Button variant="ghost" size="sm"><Link2 />Link note</Button>}>
              <Command>
                <Command.Input autoFocus placeholder="Find a note" className="h-10 w-full border-b bg-transparent px-3 text-ui outline-none placeholder:text-ink-3 max-md:text-base" />
                <Command.List className="max-h-64 overflow-y-auto p-1">
                  <Command.Empty className="px-3 py-4 text-ui text-ink-3">No note with that title.</Command.Empty>
                  {titles.map((n) => <Command.Item key={n.id} value={`${n.title} ${n.id}`} onSelect={() => insertLink(n.title)} className="cursor-pointer truncate rounded-md px-2 py-1.5 text-ui data-[selected=true]:bg-hover">{n.title}</Command.Item>)}
                </Command.List>
              </Command>
            </Popover>
          )}
          <Button variant="ghost" size="icon-sm" aria-pressed={favorite} aria-label="Favorite" onClick={toggleFavorite}><Star className={cn(favorite && "fill-current text-ink")} /></Button>
        </div>
      </div>
      {editing ? (
        <Textarea ref={area} aria-label="Note content" autoFocus={content === ""} value={text} onChange={(e) => change(e.target.value)} placeholder="Write in Markdown. Link to another note with [[Note title]]." className="min-h-[50vh] resize-none rounded-t-none border-0 p-4 text-sm leading-6 focus-visible:outline-none max-md:text-base" />
      ) : (
        <div className="min-h-40 p-4">{text ? <Markdown>{resolveWikiLinks(text, new Map(titles.toReversed().map((n) => [n.title.toLowerCase(), n.id])))}</Markdown> : <p className="text-ink-3">This note is empty.</p>}</div>
      )}
    </section>
  );
}
