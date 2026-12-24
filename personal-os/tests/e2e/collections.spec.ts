import type { Locator } from "@playwright/test";
import { allCollections, collectionHref, collectionSlug, getCollection, getModuleOf, newRecordHref, parentRelations } from "@/core/registry";
import type { CollectionDef, FieldDef, TableName } from "@/core/types";
import { expect, insert, rows, test, type Me } from "./fixtures";

/** A valid value for every kind of field, and what the database should hold afterwards. */
async function fill(form: Locator, field: FieldDef): Promise<unknown> {
  const control = form.locator(`[data-field="${field.name}"]`);
  const type = async (text: string, stored: unknown = text) => { await control.fill(text); return stored; };
  switch (field.type) {
    case "text": return type(field.name === "period" ? "2026" : `${field.label} example`);
    case "markdown": return type("Some **bold** thoughts");
    case "number": { const n = Math.max(field.min ?? 0, Math.min(field.max ?? 7, 7)); return type(String(n), n); }
    case "money": return type("12,50", 12.5);
    case "currency": return type("USD");
    case "date": return type("2027-03-04");
    case "time": return type("09:30", "09:30:00");
    case "url": return type("example.com/page", "https://example.com/page");
    case "email": return type("someone@example.com");
    case "tags": await control.fill("Alpha"); await control.press("Enter"); return ["alpha"];
    case "rating": await form.getByRole("radio", { name: "4 of 5" }).click(); return 4;
    case "select": { const value = field.options.at(-1)!.value; await control.selectOption(value); return value; }
    case "boolean": { if (!(await control.isChecked())) await control.click(); return true; }
    case "relation": return undefined;
  }
}

/** Creates the record another one needs to exist first. */
async function parentOf(me: Me, collection: CollectionDef) {
  const relation = parentRelations(collection.id)[0];
  if (!relation) return null;
  const parent = getCollection(relation.parent);
  return { ...relation, id: await insert(me, parent.id as "goals", { [parent.titleField]: "Parent record" } as never) };
}

for (const collection of allCollections.filter((c) => c.id !== "tasks")) {
  const { id, label, titleField } = collection;
  const direct = collection.nav || getModuleOf(id).home === id;

  test(`${label.many} (${id}): create, check, edit, delete`, async ({ page, me }) => {
    const parent = direct ? null : await parentOf(me, collection);
    // Required links need something to point to.
    for (const f of collection.fields) if (f.type === "relation" && f.required && f.name !== parent?.via) await insert(me, f.to as "goals", { [getCollection(f.to).titleField]: "Needed record" } as never);

    const one = label.one.toLowerCase();
    if (parent) {
      await page.goto(`${collectionHref(parent.parent)}/${parent.id}?tab=${collectionSlug(id)}`);
      await page.getByRole("button", { name: `New ${one}` }).first().click();
    } else {
      await page.goto(newRecordHref(id));
    }

    // Nothing typed: the form says what is missing and saves nothing.
    const form = page.getByRole("dialog", { name: `New ${one}` });
    await form.locator(`[data-field="${titleField}"]`).fill("");
    await form.getByRole("button", { name: `Add ${one}` }).click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
    expect(await rows(me, id)).toHaveLength(0);

    const expected: Record<string, unknown> = {};
    for (const field of collection.fields) {
      if (!(await form.locator(`[data-field="${field.name}"]`).count())) continue;
      if (field.type === "relation") {
        if (field.required) await form.locator(`[data-field="${field.name}"]`).selectOption({ index: 1 });
        continue;
      }
      expected[field.name] = await fill(form, field);
    }
    await form.getByRole("button", { name: `Add ${one}` }).click();
    await expect(form).toBeHidden();
    const [stored] = await rows(me, id);
    expect(stored).toMatchObject(expected);

    const title = String(expected[titleField]);
    if (collection.detail) await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    else await expect(page.getByRole("button", { name: title, exact: true }).first()).toBeVisible();

    // Edit
    if (collection.detail) await page.getByRole("button", { name: "Edit", exact: true }).click();
    else await page.getByRole("button", { name: title, exact: true }).first().click();
    const edit = page.getByRole("dialog", { name: `Edit ${one}` });
    await edit.locator(`[data-field="${titleField}"]`).fill("Changed title");
    await edit.getByRole("button", { name: "Save" }).click();
    await expect(edit).toBeHidden();
    await expect(page.getByText("Changed title").first()).toBeVisible();

    // Delete
    if (collection.detail) await page.getByRole("button", { name: `Delete ${one}` }).click();
    else {
      await page.getByRole("button", { name: "Changed title", exact: true }).first().click();
      await edit.getByRole("button", { name: `Delete ${one}` }).click();
    }
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Changed title")).toHaveCount(0);
    await expect.poll(async () => (await rows(me, id)).length).toBe(0);
  });
}

test("dates in the wrong order and unsafe links are refused", async ({ page, me }) => {
  await page.goto(newRecordHref("projects"));
  const form = page.getByRole("dialog");
  await form.getByLabel("Title").fill("Backwards");
  await form.getByLabel("Start", { exact: true }).fill("2027-05-02");
  await form.getByLabel("End", { exact: true }).fill("2027-05-01");
  await form.getByLabel("Link", { exact: true }).fill("javascript:alert(1)");
  await form.getByRole("button", { name: "Add project" }).click();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
  expect(await rows(me, "projects")).toHaveLength(0);
});

test("lists sort, filter, search, switch to a board and remember it", async ({ page, me }) => {
  for (let i = 1; i <= 9; i++) await insert(me, "opportunities", { title: `Role ${i}`, status: i % 2 ? "applied" : "saved" });
  await page.goto(collectionHref("opportunities" as TableName));
  await page.getByRole("searchbox").fill("role 7");
  await expect(page.getByRole("row")).toHaveCount(2);
  await page.getByRole("searchbox").fill("zzz");
  await expect(page.getByText("Nothing matches")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByLabel("Filter by status").selectOption("applied");
  await expect(page.getByRole("row")).toHaveCount(6);
  await page.getByRole("button", { name: "Board view" }).click();
  await page.reload();
  await expect(page.getByRole("region", { name: "Applied" })).toContainText("Role 1");
});

test("record pages: documents, progress, status and missing records", async ({ page, me }) => {
  const id = await insert(me, "projects", { title: "Launch", status: "active" });
  await insert(me, "tasks", { title: "Step one", project_id: id });
  await insert(me, "tasks", { title: "Step two", project_id: id });
  await page.goto(`/projects/${id}`);
  await page.getByRole("region", { name: "Objectives" }).getByRole("button").click();
  await page.getByRole("textbox", { name: "Objectives" }).fill("## Why\nBecause **it matters**");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: "Why" })).toBeVisible();

  await page.getByRole("link", { name: /^Tasks/ }).last().click();
  await page.getByRole("checkbox", { name: "Step one: done" }).click();
  await expect(page.getByText("1 completed")).toBeVisible();
  // The list answers before the server does.
  await expect.poll(async () => (await rows<{ status: string }>(me, "tasks")).filter((t) => t.status === "done").length).toBe(1);
  await page.goto("/projects");
  await expect(page.getByRole("progressbar", { name: "Progress of Launch" })).toHaveAttribute("aria-valuenow", "50");

  await page.goto(`/projects/${id}`);
  await page.getByRole("button", { name: /Status: Active/ }).click();
  await page.getByRole("menuitem", { name: "Completed" }).click();
  await expect.poll(async () => (await rows<{ status: string }>(me, "projects"))[0]!.status).toBe("completed");

  for (const path of [`/projects/${crypto.randomUUID()}`, "/projects/nonsense", "/nowhere", "/academic/nowhere"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/not found|nothing here|doesn.t exist|does not exist/i);
  }
});

test("habits are ticked from the dashboard", async ({ page, me }) => {
  await insert(me, "habits", { title: "Read" });
  await page.goto("/");
  const days = page.getByRole("button", { name: /^Read, / });
  await expect(days).toHaveCount(7);
  await days.first().click();
  await expect(days.first()).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await rows(me, "habit_logs")).length).toBe(1);
  await page.reload();
  await days.first().click();
  await expect.poll(async () => (await rows(me, "habit_logs")).length).toBe(0);
});
