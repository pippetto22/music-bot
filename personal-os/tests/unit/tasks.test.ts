import { describe, expect, it } from "vitest";
import { byFocus, focusReasons, parseQuickTask, type Task } from "@/modules/tasks/logic";

const today = "2026-03-04"; // a Wednesday
const task = (values: Partial<Task>): Task => ({ id: "x", title: "T", status: "todo", priority: "normal", due_date: null, focus_on: null, created_at: "2026-01-01", ...values }) as Task;

describe("parseQuickTask", () => {
  it.each([
    ["Buy a book", { title: "Buy a book" }],
    ["Finish essay friday !high #university", { title: "Finish essay", due_date: "2026-03-06", priority: "high", category: "university" }],
    ["Call Anna tomorrow", { title: "Call Anna", due_date: "2026-03-05" }],
    ["Pay fee by 2026-04-01", { title: "Pay fee", due_date: "2026-04-01" }],
    ["Water plants every week", { title: "Water plants", recurrence: "weekly", due_date: today }],
    ["Gym monday every week", { title: "Gym", recurrence: "weekly", due_date: "2026-03-09" }],
    ["Meet on wednesday", { title: "Meet", due_date: "2026-03-11" }],
    ["Plan next friday", { title: "Plan", due_date: "2026-03-13" }],
    ["Plan next monday", { title: "Plan", due_date: "2026-03-09" }],
    ["Trip in 10 days", { title: "Trip", due_date: "2026-03-14" }],
    ["Send #bus deck", { title: "Send deck", category: "business" }],
  ])("%s", (input, expected) => expect(parseQuickTask(input, today)).toEqual(expected));

  it("leaves words alone that only look like markers", () => {
    expect(parseQuickTask("Prepare Monday meeting", today)).toEqual({ title: "Prepare Monday meeting" });
    expect(parseQuickTask("Fix issue #12 in C#", today)).toEqual({ title: "Fix issue #12 in C#" });
    expect(parseQuickTask("Pay 2026-02-31", today)).toEqual({ title: "Pay 2026-02-31" });
    expect(parseQuickTask("tomorrow", today)).toEqual({ title: "tomorrow" });
  });
});

describe("focus order", () => {
  const order = (...tasks: Task[]) => tasks.toSorted(byFocus(today)).map((t) => t.id);
  it("puts pinned first, then late, then due today, then priority", () => {
    expect(order(
      task({ id: "someday-urgent", priority: "urgent" }), task({ id: "due", due_date: today }),
      task({ id: "late", due_date: "2026-03-01" }), task({ id: "pinned-low", priority: "low", focus_on: today }),
    )).toEqual(["pinned-low", "late", "due", "someday-urgent"]);
  });
  it("ignores yesterday's pin and pushes waiting tasks down", () => {
    expect(order(task({ id: "old-pin", focus_on: "2026-03-03" }), task({ id: "high", priority: "high" }))).toEqual(["high", "old-pin"]);
    expect(order(task({ id: "waiting", due_date: today, status: "waiting" }), task({ id: "plain" }))).toEqual(["plain", "waiting"]);
  });
  it("explains itself", () => {
    expect(focusReasons(task({ due_date: "2026-03-02", priority: "high" }), today)).toEqual(["2 days late", "High priority"]);
  });
});
