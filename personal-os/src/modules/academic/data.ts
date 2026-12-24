import "server-only";
import { createClient } from "@/lib/supabase/server";

function check<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Could not load your academic data: ${error.message}`);
  return data as T;
}

export async function academicSummary() {
  const supabase = await createClient();
  const [applications, essays, letters, exams, practice, subjects] = await Promise.all([
    supabase.from("applications").select("id, status").then(check),
    supabase.from("essays").select("id, status").then(check),
    supabase.from("recommendations").select("id, status").neq("status", "declined").then(check),
    supabase.from("exams").select("id, name, current_score, target_score, max_score, exam_date, status").order("exam_date", { nullsFirst: false }).then(check),
    supabase.from("practice_sessions").select("exam_id, score, practiced_on").in("kind", ["full_test", "official"]).not("score", "is", null).order("practiced_on", { ascending: false }).limit(200).then(check),
    supabase.from("subjects").select("id, name, current_grade, target_grade, max_grade").eq("status", "active").order("name").then(check),
  ]);
  const open = applications.filter((a) => a.status !== "withdrawn");
  return {
    applications: { total: open.length, submitted: open.filter((a) => a.status !== "not_started" && a.status !== "in_progress").length, accepted: open.filter((a) => a.status === "accepted").length },
    essays: { total: essays.length, final: essays.filter((e) => e.status === "final").length },
    letters: { total: letters.length, submitted: letters.filter((l) => l.status === "submitted").length },
    // The latest practice test counts until an official score is entered.
    exams: exams.map((e) => ({ ...e, score: e.current_score ?? practice.find((p) => p.exam_id === e.id)?.score ?? null })),
    subjects,
  };
}

export type AcademicSummary = Awaited<ReturnType<typeof academicSummary>>;
