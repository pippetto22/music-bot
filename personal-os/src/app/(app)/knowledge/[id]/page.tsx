import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { FieldValue } from "@/components/records/field-value";
import { RecordHeader } from "@/components/records/record-header";
import { Card, CardHeader } from "@/components/ui/display";
import { getRecord, relationOptions } from "@/core/data";
import { collectionHref, getCollection } from "@/core/registry";
import { isEmpty } from "@/core/types";
import { backlinks, noteTitles } from "@/modules/knowledge/data";
import { NoteEditor } from "@/modules/knowledge/note-editor";

const load = async (id: string) => (z.guid().safeParse(id).success ? await getRecord("notes", id) : null) ?? notFound();

export async function generateMetadata({ params }: PageProps<"/knowledge/[id]">): Promise<Metadata> {
  return { title: String((await load((await params).id)).title) };
}

export default async function Page({ params }: PageProps<"/knowledge/[id]">) {
  const note = await load((await params).id);
  const [relations, titles, links] = await Promise.all([relationOptions(["notes"]), noteTitles(), backlinks(note.id, String(note.title))]);
  const properties = getCollection("notes").fields.filter((x) => !["title", "content", "is_favorite"].includes(x.name) && !isEmpty(note[x.name]));
  return (
    <>
      <RecordHeader collection="notes" record={note} relations={relations} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <NoteEditor key={note.id} id={note.id} content={String(note.content ?? "")} isFavorite={Boolean(note.is_favorite)} titles={titles.filter((t) => t.id !== note.id)} />
        <div className="space-y-4">
          <Card>
            <CardHeader title="Details" />
            <dl className="space-y-3 p-4 pt-1">
              {properties.map((field) => <div key={field.name}><dt className="text-ui text-ink-3">{field.label}</dt><dd className="break-words">{field.type === "relation" ? <Link href={`${collectionHref(field.to)}/${note[field.name]}`} className="text-info hover:underline"><FieldValue field={field} row={note} relations={relations} /></Link> : <FieldValue field={field} row={note} relations={relations} />}</dd></div>)}
            </dl>
          </Card>
          <Card>
            <CardHeader title="Linked from" meta={links.length || undefined} />
            {links.length ? <ul className="px-2 pb-2">{links.map((n) => <li key={n.id}><Link href={`/knowledge/${n.id}`} className="block truncate rounded-lg px-2 py-1.5 hover:bg-hover">{n.title}</Link></li>)}</ul>
              : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Write [[{String(note.title)}]] in another note to connect them.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
