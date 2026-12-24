import { dayIn, plusDays } from "@/lib/dates";
import { expect, insert, rows, test } from "./fixtures";

const today = () => dayIn("Europe/Rome");
interface Task { id: string; title: string; status: string; due_date: string | null; priority: string; category: string; recurrence: string | null; focus_on: string | null; parent_id: string | null }

test("an empty account explains itself on every page", async ({ page, me }) => {
  expect(me.id).toBeTruthy();
  await expect(page.getByText("Nothing on your list")).toBeVisible();
  for (const [path, text] of [["/tasks", "Nothing due today"], ["/academic", "Applications"], ["/business", "No active ideas"], ["/projects", "No projects yet"], ["/knowledge", "No notes yet"], ["/career", "Career"], ["/career/cv", "CV"], ["/goals", "No active goals"], ["/travel", "Travel"]]) {
    await page.goto(path!);
    await expect(page.getByText(text!).first()).toBeVisible();
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
  }
});

test("quick add understands dates, priority and category", async ({ page, me }) => {
  await page.goto("/tasks?view=all");
  await page.getByRole("textbox", { name: /Add a task/ }).fill("Finish essay tomorrow !high #university");
  await expect(page.getByText("High priority")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Finish essay", exact: true })).toBeVisible();
  await expect.poll(async () => (await rows<Task>(me, "tasks"))[0]).toMatchObject({ title: "Finish essay", due_date: plusDays(today(), 1), priority: "high", category: "university" });
});

test("the Command Center: focus, start, finish, undo, pin", async ({ page, me }) => {
  await insert(me, "tasks", { title: "Ordinary task" });
  await insert(me, "tasks", { title: "Late task", due_date: plusDays(today(), -1) });
  await insert(me, "tasks", { title: "Second today", due_date: today() });
  await page.goto("/");
  const focus = page.getByRole("region", { name: "Focus now" });
  await expect(focus).toContainText("Late task");
  await focus.getByRole("button", { name: "Start" }).click();
  await expect.poll(async () => (await rows<Task>(me, "tasks")).find((t) => t.title === "Late task")!.status).toBe("in_progress");
  await focus.getByRole("button", { name: "Mark done" }).click();
  await expect(focus).toContainText("Second today");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(focus).toContainText("Late task");
  await expect.poll(async () => (await rows<Task>(me, "tasks")).find((t) => t.title === "Late task")!.status).toBe("in_progress");

  await page.goto("/tasks");
  const row = page.getByRole("listitem").filter({ hasText: "Second today" });
  await row.hover();
  await row.getByRole("button", { name: "Make Second today a priority for today" }).click();
  await expect(page.getByRole("heading", { name: /Priorities/ })).toBeVisible();
  await expect.poll(async () => (await rows<Task>(me, "tasks")).find((t) => t.title === "Second today")!.focus_on).toBe(today());
});

test("editing: details, subtasks, unsaved changes, delete", async ({ page, me }) => {
  const id = await insert(me, "tasks", { title: "Plan the campaign" });
  await page.goto("/tasks?view=all");
  await page.getByRole("button", { name: "Plan the campaign", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Edit task" });
  await sheet.getByRole("textbox", { name: "Add a subtask" }).fill("Pick three channels");
  await page.keyboard.press("Enter");
  await sheet.getByRole("checkbox", { name: "Pick three channels: done" }).click();
  await expect.poll(async () => (await rows<Task>(me, "tasks")).find((t) => t.parent_id === id)?.status).toBe("done");

  await sheet.getByLabel("Title").fill("Plan the spring campaign");
  let asked = 0;
  page.once("dialog", (d) => { asked++; void d.dismiss(); });
  await page.keyboard.press("Escape");
  await expect(sheet.getByLabel("Title")).toHaveValue("Plan the spring campaign");
  expect(asked).toBe(1);
  await sheet.getByLabel("Priority").selectOption("urgent");
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("button", { name: "Plan the spring campaign", exact: true })).toBeVisible();
  await expect(page.getByText("1/1")).toBeVisible();

  await page.getByRole("button", { name: "Plan the spring campaign", exact: true }).click();
  await sheet.getByRole("button", { name: "Delete task" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Plan the spring campaign")).toHaveCount(0);
  await expect.poll(async () => (await rows(me, "tasks")).length).toBe(0);
});

test("a recurring task schedules the next one when it is done", async ({ page, me }) => {
  await insert(me, "tasks", { title: "Vocabulary", due_date: today(), recurrence: "daily" });
  await page.goto("/tasks");
  await page.getByRole("checkbox", { name: "Vocabulary: done" }).click();
  await expect(page.getByText("The next one is scheduled")).toBeVisible();
  await expect.poll(async () => (await rows<Task>(me, "tasks")).map((t) => [t.status, t.due_date]).toSorted()).toEqual([["done", today()], ["todo", plusDays(today(), 1)]]);
});

test("the board moves tasks by mouse and by keyboard", async ({ page, me }) => {
  await insert(me, "tasks", { title: "Drag me" });
  await page.goto("/tasks?view=board");
  const card = page.getByRole("group").filter({ hasText: "Drag me" });
  const from = (await card.boundingBox())!, to = (await page.getByRole("region", { name: "In progress" }).boundingBox())!;
  await page.mouse.move(from.x + 8, from.y + 8);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 80, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByRole("region", { name: "In progress" })).toContainText("Drag me");
  await expect.poll(async () => (await rows<Task>(me, "tasks"))[0]!.status).toBe("in_progress");

  await card.focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("Over In progress.")).toBeAttached();
  // The card is measured just after it is picked up; nobody presses the next key within a frame.
  await page.waitForTimeout(150);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Over Waiting.")).toBeAttached();
  await page.keyboard.press("Space");
  await expect(page.getByRole("region", { name: "Waiting" })).toContainText("Drag me");
  await expect.poll(async () => (await rows<Task>(me, "tasks"))[0]!.status).toBe("waiting");
});

test("week and month show tasks and deadlines from other modules", async ({ page, me }) => {
  await insert(me, "tasks", { title: "Book the test", due_date: today() });
  await insert(me, "exams", { name: "SAT March", exam_date: today() });
  for (const view of ["week", "month"]) {
    await page.goto(`/tasks?view=${view}`);
    await expect(page.getByRole("button", { name: "Book the test" })).toBeVisible();
    await expect(page.getByRole("link", { name: "SAT March" })).toBeVisible();
  }
  const title = page.getByRole("heading", { level: 2 }).first(), before = await title.textContent();
  await page.getByRole("link", { name: "Next month" }).click();
  await expect(title).not.toHaveText(before!);
});

test("filters and history", async ({ page, me }) => {
  await insert(me, "tasks", { title: "School thing", category: "school" });
  await insert(me, "tasks", { title: "Business thing", category: "business" });
  await insert(me, "tasks", { title: "Finished thing", status: "done" });
  await page.goto("/tasks?view=all");
  await page.getByLabel("Filter by category").selectOption("school");
  await expect(page.getByText("Business thing")).toHaveCount(0);
  await expect(page.getByText("School thing")).toBeVisible();
  await page.getByRole("link", { name: "Completed" }).click();
  await expect(page.getByLabel("Filter by category")).toBeVisible();
  await page.getByLabel("Filter by category").selectOption("");
  await expect(page.getByText("Finished thing")).toBeVisible();
});
