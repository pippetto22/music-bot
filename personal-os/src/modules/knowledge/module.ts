import { Brain, NotebookPen } from "lucide-react";
import type { ModuleDef } from "@/core/types";
import { f } from "@/core/fields";

export const knowledge: ModuleDef = {
  id: "knowledge",
  name: "Knowledge",
  description: "What you learn, connected and easy to find.",
  icon: Brain,
  href: "/knowledge",
  home: "notes",
  collections: [
    {
      id: "notes",
      label: { one: "Note", many: "Notes" },
      description: "Notes, articles, books, vocabulary and research.",
      icon: NotebookPen,
      searchable: true,
      titleField: "title",
      columns: ["kind", "tags", "updated_at"],
      filters: ["kind"],
      sort: { field: "updated_at", ascending: false },
      detail: { documents: ["content"] },
      empty: "Capture something you learned today.",
      fields: [
        f.text("title", "Title", { required: true }),
        f.select("kind", "Type", ["note:Note", "article:Article", "book:Book", "course:Course", "video:Video", "business:Business insight", "marketing:Marketing strategy", "technical:Technical", "vocabulary:English vocabulary", "research:Research"]),
        f.tags("tags", "Tags"),
        f.url("source_url", "Source"),
        f.text("author", "Author"),
        f.boolean("is_favorite", "Favorite"),
        f.relation("subject_id", "Subject", "subjects"),
        f.relation("project_id", "Project", "projects"),
        f.relation("startup_id", "Startup", "startups"),
        f.markdown("content", "Content"),
      ],
    },
  ],
};
