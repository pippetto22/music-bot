import { describe, expect, it } from "vitest";
import { collectionHref, getCollection, recordHref, resolveRoute } from "@/core/registry";
import { fieldErrors, recordSchema } from "@/core/schema";
import { countdown, dayIn, isDateString, monthGrid, relativeDay, weekOf } from "@/lib/dates";
import { goalProgress, type Goal } from "@/modules/goals/logic";
import { linkedTitles, resolveWikiLinks } from "@/modules/knowledge/logic";

describe("record validation", () => {
  const project = getCollection("projects");
  const errors = (mode: "create" | "update", values: object) => {
    const r = recordSchema(project, mode).safeParse(values);
    return r.success ? {} : fieldErrors(r.error);
  };
  it("requires required fields on create, not on update", () => {
    expect(errors("create", { kind: "ai", status: "active" })).toEqual({ title: "Required" });
    expect(errors("update", { kind: "ai" })).toEqual({});
    expect(errors("update", { title: "  " })).toEqual({ title: "Required" });
  });
  it("rejects unknown columns, bad options, script links and impossible dates", () => {
    expect(recordSchema(project, "update").safeParse({ owner_id: "x" }).success).toBe(false);
    expect(errors("update", { status: "nope" })).toHaveProperty("status");
    expect(errors("update", { url: "javascript:alert(1)" })).toHaveProperty("url");
    expect(errors("update", { start_date: "2026-02-30" })).toHaveProperty("start_date");
    expect(errors("update", { start_date: "2026-02-10", end_date: "2026-02-01" })).toHaveProperty("end_date");
  });
  it("turns empty input into null", () => {
    expect(recordSchema(project, "update").parse({ url: "", notes: " ", end_date: "" })).toEqual({ url: null, notes: null, end_date: null });
  });
});

describe("routes", () => {
  it("resolves collections inside their own module only", () => {
    expect(resolveRoute("academic", "study-sessions")?.collection.id).toBe("study_sessions");
    expect(resolveRoute("academic", "study_sessions")).toBeUndefined();
    expect(resolveRoute("travel", "study-sessions")).toBeUndefined();
  });
  it("sends records to the page that shows them", () => {
    expect(collectionHref("notes")).toBe("/knowledge");
    expect(recordHref("projects", { id: "1" })).toBe("/projects/1");
    expect(recordHref("trips", { id: "1" })).toBe("/travel/trips/1");
    expect(recordHref("milestones", { id: "1", project_id: null, goal_id: "9" })).toBe("/goals/goals/9?tab=milestones");
    expect(recordHref("assignments", { id: "1", subject_id: "9" })).toBe("/academic/assignments?edit=1");
    expect(recordHref("tasks", { id: "1", project_id: "9" })).toBe("/tasks?edit=1");
  });
});

describe("dates", () => {
  it("finds the day in the user's zone", () => {
    const at = new Date("2026-03-04T23:30:00Z");
    expect(dayIn("Europe/Rome", at)).toBe("2026-03-05");
    expect(dayIn("America/New_York", at)).toBe("2026-03-04");
  });
  it("builds weeks and month grids", () => {
    expect(weekOf("2026-03-04", 1)[0]).toBe("2026-03-02");
    expect(weekOf("2026-03-04", 0)[0]).toBe("2026-03-01");
    // Clock change in Europe on 29 March: still whole weeks without gaps.
    const grid = monthGrid("2026-03-15", 1);
    expect(grid.length % 7).toBe(0);
    expect(new Set(grid).size).toBe(grid.length);
  });
  it("speaks plainly", () => {
    expect(relativeDay("2026-03-05", "2026-03-04")).toBe("Tomorrow");
    expect(countdown("2026-03-02", "2026-03-04")).toBe("2 days late");
    expect(isDateString("2026-13-01")).toBe(false);
  });
});

describe("goal progress", () => {
  const goal = (v: Partial<Goal>): Goal => ({ id: "g", status: "active", metric_start: 0, metric_current: null, metric_target: null, ...v }) as Goal;
  it("prefers the number, then milestones, then child goals", () => {
    const stats = new Map([["g", { milestones_total: 4, milestones_done: 1 }]]);
    expect(goalProgress(goal({ metric_start: 1200, metric_current: 1350, metric_target: 1500 }), stats, new Map())).toBe(0.5);
    expect(goalProgress(goal({ metric_start: 80, metric_current: 74, metric_target: 72 }), stats, new Map())).toBe(0.75);
    expect(goalProgress(goal({}), stats, new Map())).toBe(0.25);
    expect(goalProgress(goal({}), new Map(), new Map([["g", [goal({ id: "a", status: "achieved" }), goal({ id: "b" })]]]))).toBe(0.5);
  });
  it("says null when nothing is measurable, and survives loops", () => {
    expect(goalProgress(goal({}), new Map(), new Map())).toBeNull();
    const a = goal({ id: "a" }), b = goal({ id: "b" });
    expect(goalProgress(a, new Map(), new Map([["a", [b]], ["b", [a]]]))).toBeNull();
  });
});

describe("note links", () => {
  it("resolves known and unknown titles, and ignores code", () => {
    const md = "See [[Pricing]] and [[New (idea)]] but not `[[code]]`";
    expect(linkedTitles(md)).toEqual(["Pricing", "New (idea)"]);
    expect(resolveWikiLinks(md, new Map([["pricing", "42"]]))).toBe(
      "See [Pricing](/knowledge/42) and [New (idea) +](/knowledge?new=1&title=New%20%28idea%29) but not `[[code]]`");
  });
});
