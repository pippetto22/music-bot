export interface ProjectStats { tasks_total: number; tasks_done: number; milestones_total: number; milestones_done: number }

/** Share of tasks and milestones that are done, or null when a project has neither. */
export function projectProgress(s: ProjectStats | undefined): number | null {
  const total = s ? s.tasks_total + s.milestones_total : 0;
  return s && total > 0 ? (s.tasks_done + s.milestones_done) / total : null;
}
