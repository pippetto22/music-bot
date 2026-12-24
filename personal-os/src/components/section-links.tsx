import Link from "next/link";
import { collectionHref, getCollection } from "@/core/registry";
import type { TableName } from "@/core/types";

/** Ways into a module, with how much is in each. */
export function SectionLinks({ collections }: { collections: { id: TableName; count: number }[] }) {
  return (
    <ul className="grid overflow-hidden rounded-xl border bg-surface sm:grid-cols-2 lg:grid-cols-3">
      {collections.map(({ id, count }) => {
        const c = getCollection(id);
        return (
          <li key={id} className="-mt-px -ml-px border-t border-l">
            <Link href={collectionHref(id)} className="flex h-full items-start gap-3 px-4 py-3 hover:bg-hover">
              <c.icon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" />
              <span className="min-w-0 flex-1"><span className="block font-medium">{c.label.many}</span><span className="block text-ui text-ink-3">{c.description}</span></span>
              <span className="tabular text-ui text-ink-3">{count}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
