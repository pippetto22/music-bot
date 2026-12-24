import type { Metadata } from "next";
import { relationOptions } from "@/core/data";
import { findNotes, noteTags } from "@/modules/knowledge/data";
import { NotesPage } from "@/modules/knowledge/notes-page";

export const metadata: Metadata = { title: "Knowledge" };

export default async function Page({ searchParams }: PageProps<"/knowledge">) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? params[key] : undefined);
  const [{ notes, total }, tags, relations] = await Promise.all([
    findNotes({ q: one("q"), kind: one("kind"), tag: one("tag"), favorites: one("favorites") === "1", limit: Math.min(1000, Math.max(60, Math.trunc(Number(one("limit"))) || 60)) }),
    noteTags(), relationOptions(["notes"]),
  ]);
  return <NotesPage notes={notes} total={total} tags={tags} relations={relations} />;
}
