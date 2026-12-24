import type { ReactNode } from "react";
import { ExamProgress } from "./academic/exam-progress";
import { StartupFinances } from "./business/finances";
import { GoalProgressCard, ReviewFacts } from "./goals/goal-widgets";
import { ProjectProgress } from "./projects/project-progress";
import { TripBudget } from "./travel/trip-budget";
import type { RecordRow, TableName } from "@/core/types";

type Widget = (props: { record: RecordRow }) => Promise<ReactNode>;

/**
 * Optional extras for a record's page, beyond what its definition generates.
 * "main" sits above the documents, "side" above the properties.
 */
export const recordWidgets: Partial<Record<TableName, { main?: Widget; side?: Widget }>> = {
  exams: { main: ExamProgress },
  startups: { main: StartupFinances },
  projects: { side: ProjectProgress },
  goals: { side: GoalProgressCard },
  reviews: { main: ReviewFacts },
  trips: { side: TripBudget },
};
