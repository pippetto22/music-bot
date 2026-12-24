import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CollectionPage } from "@/components/records/collection-page";
import { RecordPage } from "@/components/records/record-page";
import { getRecord } from "@/core/data";
import { findModule, getCollection, resolveRoute } from "@/core/registry";

/** /academic/exams is a list; /projects/<id> is a record of a module built around one collection. */
function resolve({ module: moduleId, collection: segment }: { module: string; collection: string }) {
  const route = resolveRoute(moduleId, segment);
  if (route) return { list: route.collection.id };
  const home = findModule(moduleId)?.home;
  if (home && getCollection(home).detail && z.guid().safeParse(segment).success) return { record: segment, of: home };
  notFound();
}

export async function generateMetadata({ params }: PageProps<"/[module]/[collection]">): Promise<Metadata> {
  const to = resolve(await params);
  if (to.list) return { title: getCollection(to.list).label.many };
  const record = await getRecord(to.of!, to.record!);
  return { title: String(record?.[getCollection(to.of!).titleField] ?? "Not found") };
}

export default async function Page({ params, searchParams }: PageProps<"/[module]/[collection]">) {
  const to = resolve(await params);
  if (to.list) return <CollectionPage collection={to.list} />;
  const { tab } = await searchParams;
  return <RecordPage collection={to.of!} recordId={to.record!} tab={typeof tab === "string" ? tab : undefined} />;
}
