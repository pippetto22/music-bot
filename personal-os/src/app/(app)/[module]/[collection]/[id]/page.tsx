import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { RecordPage } from "@/components/records/record-page";
import { getRecord } from "@/core/data";
import { resolveRoute } from "@/core/registry";

function resolve({ module: moduleId, collection: segment, id }: { module: string; collection: string; id: string }) {
  const collection = resolveRoute(moduleId, segment)?.collection;
  if (!collection?.detail || !z.guid().safeParse(id).success) notFound();
  return collection;
}

export async function generateMetadata({ params }: PageProps<"/[module]/[collection]/[id]">): Promise<Metadata> {
  const collection = resolve(await params);
  const record = await getRecord(collection.id, (await params).id);
  return { title: String(record?.[collection.titleField] ?? "Not found") };
}

export default async function Page({ params, searchParams }: PageProps<"/[module]/[collection]/[id]">) {
  const collection = resolve(await params);
  const { tab } = await searchParams;
  return <RecordPage collection={collection.id} recordId={(await params).id} tab={typeof tab === "string" ? tab : undefined} />;
}
