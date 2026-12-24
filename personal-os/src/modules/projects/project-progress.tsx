import { projectProgress } from "./logic";
import { Card, CardHeader, Progress } from "@/components/ui/display";
import type { RecordRow } from "@/core/types";
import { createClient } from "@/lib/supabase/server";

export async function projectStats() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("project_stats").select("*");
  if (error) throw new Error(`Could not load project progress: ${error.message}`);
  return new Map(data.map((s) => [s.project_id!, { tasks_total: s.tasks_total ?? 0, tasks_done: s.tasks_done ?? 0, milestones_total: s.milestones_total ?? 0, milestones_done: s.milestones_done ?? 0 }]));
}

export async function ProjectProgress({ record }: { record: RecordRow }) {
  const stats = (await projectStats()).get(record.id);
  return (
    <Card>
      <CardHeader title="Progress" />
      <div className="space-y-2 p-4 pt-1">
        <Progress value={projectProgress(stats)} label="Project progress" />
        <p className="text-ui text-ink-3">{stats && stats.tasks_total + stats.milestones_total > 0 ? `${stats.tasks_done} of ${stats.tasks_total} tasks, ${stats.milestones_done} of ${stats.milestones_total} milestones` : "Add tasks or milestones and progress is worked out for you."}</p>
      </div>
    </Card>
  );
}
