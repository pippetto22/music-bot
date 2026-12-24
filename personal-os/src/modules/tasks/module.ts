import { CircleCheck, ListTodo } from "lucide-react";
import type { ModuleDef } from "@/core/types";
import { f } from "@/core/fields";

export const tasks: ModuleDef = {
  id: "tasks",
  name: "Tasks",
  description: "Everything you need to do, in one place.",
  icon: CircleCheck,
  href: "/tasks",
  home: "tasks",
  collections: [
    {
      id: "tasks",
      label: { one: "Task", many: "Tasks" },
      description: "Everything you need to do.",
      icon: ListTodo,
      titleField: "title",
      searchable: true,
      columns: ["status", "priority", "due_date"],
      sort: { field: "created_at", ascending: true },
      deadline: { field: "due_date", label: "Task", open: { field: "status", values: ["todo", "in_progress", "waiting"] } },
      empty: "Add the first thing you need to do.",
      fields: [
        f.text("title", "Title", { required: true, max: 500 }),
        f.select("status", "Status", ["todo:To do:neutral", "in_progress:In progress:info", "waiting:Waiting:muted", "done:Done:success"]),
        f.select("priority", "Priority", ["urgent:Urgent:danger", "high:High:accent", "normal:Normal:neutral", "low:Low:muted"], { default: "normal" }),
        f.select("category", "Category", ["university:University", "school:School", "business:Business", "personal:Personal", "learning:Learning", "projects:Projects", "administration:Administration"], { default: "personal" }),
        f.date("due_date", "Deadline"),
        f.select("recurrence", "Repeats", ["daily:Every day", "weekdays:Every weekday", "weekly:Every week", "biweekly:Every 2 weeks", "monthly:Every month", "yearly:Every year"], { required: false }),
        f.relation("project_id", "Project", "projects"),
        f.relation("goal_id", "Goal", "goals"),
        f.relation("startup_id", "Startup", "startups"),
        f.relation("subject_id", "Subject", "subjects"),
        f.relation("application_id", "Application", "applications"),
        f.markdown("notes", "Notes"),
      ],
    },
  ],
};
