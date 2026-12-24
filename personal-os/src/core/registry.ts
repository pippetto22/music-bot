import type { CollectionDef, FieldDef, ModuleDef, TableName } from "./types";
import { commandCenter } from "@/modules/command-center/module";
import { tasks } from "@/modules/tasks/module";
import { academic } from "@/modules/academic/module";
import { business } from "@/modules/business/module";
import { projects } from "@/modules/projects/module";
import { knowledge } from "@/modules/knowledge/module";
import { career } from "@/modules/career/module";
import { goals } from "@/modules/goals/module";
import { travel } from "@/modules/travel/module";

/** The whole application is generated from this list. See docs/adding-a-module.md. */
export const modules: ModuleDef[] = [commandCenter, tasks, academic, business, projects, knowledge, career, goals, travel];

const byId = new Map<string, { module: ModuleDef; collection: CollectionDef }>();
for (const def of modules) {
  for (const collection of def.collections) {
    if (byId.has(collection.id)) throw new Error(`Collection "${collection.id}" is defined twice`);
    byId.set(collection.id, { module: def, collection });
  }
}

export const allCollections: CollectionDef[] = [...byId.values()].map((x) => x.collection);

/** Undefined for unknown ids, so it doubles as the allow-list for anything a client sends. */
export const findCollection = (id: string): CollectionDef | undefined => byId.get(id)?.collection;

export function getCollection(id: TableName): CollectionDef {
  const found = findCollection(id);
  if (!found) throw new Error(`Unknown collection "${id}"`);
  return found;
}

export const getModuleOf = (id: TableName): ModuleDef => byId.get(id)!.module;

export const findModule = (id: string): ModuleDef | undefined => modules.find((m) => m.id === id);

export const getField = (collection: CollectionDef, name: string): FieldDef | undefined => collection.fields.find((x) => x.name === name);

export const collectionSlug = (id: string) => id.replaceAll("_", "-");

/** Resolves a URL such as /academic/study-sessions. */
export function resolveRoute(moduleId: string, segment: string) {
  const entry = byId.get(segment.replaceAll("-", "_"));
  return entry?.module.id === moduleId && collectionSlug(entry.collection.id) === segment ? entry : undefined;
}

export function collectionHref(id: TableName): string {
  const { home, href } = getModuleOf(id);
  return home === id ? href : `${href}/${collectionSlug(id)}`;
}

/** Opens the form for a new record, optionally with values filled in. */
export const newRecordHref = (id: TableName, values: Record<string, string> = {}) =>
  `${collectionHref(id)}?${new URLSearchParams([["new", "1"], ...Object.entries(values).map(([k, v]) => [`set.${k}`, v])])}`;

/** Relation columns that place a record inside another record's page, e.g. a milestone in its project. */
export function parentRelations(id: TableName): { via: string; parent: TableName }[] {
  return allCollections.flatMap((parent) =>
    (parent.detail?.related ?? []).filter((r) => r.collection === id).map((r) => ({ via: r.via, parent: parent.id })),
  );
}

/** Where one record can be seen: its own page, its parent's page, or the list with its editor open. */
export function recordHref(id: TableName, row: { id: string } & Record<string, unknown>): string {
  const collection = getCollection(id);
  if (collection.detail) return `${collectionHref(id)}/${row.id}`;
  if (!collection.nav && getModuleOf(id).home !== id) {
    for (const { via, parent } of parentRelations(id)) {
      if (row[via]) return `${collectionHref(parent)}/${row[via]}?tab=${collectionSlug(id)}`;
    }
  }
  return `${collectionHref(id)}?edit=${row.id}`;
}
