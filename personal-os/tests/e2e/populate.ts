import { dayIn, plusDays } from "@/lib/dates";
import { insert, type Me } from "./fixtures";

/** Enough of everything for each page to show its real shape. */
export async function populate(me: Me) {
  const today = dayIn("Europe/Rome");
  const goal = await insert(me, "goals", { title: "Study at a top university", horizon: "long" });
  const project = await insert(me, "projects", { title: "Prototype", status: "active", goal_id: goal, end_date: plusDays(today, 12) });
  const startup = await insert(me, "startups", { name: "Applywise", one_liner: "Applications on track" });
  const exam = await insert(me, "exams", { name: "SAT", target_score: 1500, max_score: 1600, exam_date: plusDays(today, 30) });
  for (const [i, score] of [1300, 1380, 1420].entries()) await insert(me, "practice_sessions", { exam_id: exam, focus: `Test ${i + 1}`, kind: "full_test", score, practiced_on: plusDays(today, i * 7 - 21) });
  await insert(me, "applications", { title: "Economics, regular decision", deadline: plusDays(today, 9) });
  await insert(me, "transactions", { startup_id: startup, title: "Domain", kind: "expense", amount: 12, occurred_on: today });
  await insert(me, "tasks", { title: "Draw the onboarding screens", project_id: project, due_date: today, priority: "high" });
  await insert(me, "tasks", { title: "Late one", due_date: plusDays(today, -2) });
  await insert(me, "habits", { title: "Read in English", goal_id: goal });
  const note = await insert(me, "notes", { title: "Anchoring", content: "# Heading\n\n- a list\n- [[Missing note]]\n\n| a | b |\n|---|---|\n| 1 | 2 |", tags: ["pricing"] });
  await insert(me, "experiences", { role: "Marketing intern", organization: "Studio" });
  const trip = await insert(me, "trips", { title: "Campus visits", budget: 900 });
  return [
    "/", "/tasks", "/tasks?view=all", "/tasks?view=board", "/tasks?view=week", "/tasks?view=month", "/tasks?view=completed", "/tasks?new=1",
    "/academic", "/academic/applications", `/academic/exams/${exam}`, "/business", `/business/startups/${startup}`, `/business/startups/${startup}?tab=transactions`,
    "/projects", `/projects/${project}`, "/projects?view=board", "/projects?new=1", "/knowledge", `/knowledge/${note}`, "/career", "/career/cv", "/goals", `/goals/goals/${goal}`, "/travel", `/travel/trips/${trip}`, "/settings",
  ];
}
