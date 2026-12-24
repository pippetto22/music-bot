import { CollectionView } from "./collection-view";
import { PageHeader } from "@/components/ui/display";
import { LIST_LIMIT, listRecords, relationOptions } from "@/core/data";
import { getCollection } from "@/core/registry";
import type { TableName } from "@/core/types";
import { goalsWithProgress } from "@/modules/goals/data";
import { projectProgress } from "@/modules/projects/logic";
import { projectStats } from "@/modules/projects/project-progress";

async function progressOf(id: TableName): Promise<Record<string, number | null> | undefined> {
  if (id === "projects") return Object.fromEntries([...(await projectStats())].map(([project, stats]) => [project, projectProgress(stats)]));
  if (id === "goals") return Object.fromEntries((await goalsWithProgress()).map((g) => [g.id, g.progress]));
}

export async function CollectionPage({ collection: id }: { collection: TableName }) {
  const collection = getCollection(id);
  const [rows, relations, progress] = await Promise.all([listRecords(id), relationOptions([id]), progressOf(id)]);
  return (
    <>
      <PageHeader title={collection.label.many} description={collection.description} />
      <CollectionView key={id} collection={id} rows={rows} relations={relations} progress={progress} truncated={rows.length >= LIST_LIMIT} />
    </>
  );
}
