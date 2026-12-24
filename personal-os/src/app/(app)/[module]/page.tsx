import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/records/collection-page";
import { findModule } from "@/core/registry";
import { ModuleOverview, overviews } from "@/modules/overviews";

export async function generateMetadata({ params }: PageProps<"/[module]">): Promise<Metadata> {
  return { title: findModule((await params).module)?.name };
}

export default async function Page({ params }: PageProps<"/[module]">) {
  const found = findModule((await params).module);
  if (!found || found.href === "/") notFound();
  if (found.home) return <CollectionPage collection={found.home} />;
  const Overview = overviews[found.id];
  return Overview ? <Overview /> : <ModuleOverview module={found} />;
}
