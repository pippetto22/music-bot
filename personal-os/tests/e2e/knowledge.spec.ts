import { expect, insert, rows, test } from "./fixtures";

interface Note { id: string; title: string; content: string | null; is_favorite: boolean }

test("write, autosave, link and follow notes", async ({ page, me }) => {
  await insert(me, "notes", { title: "Loss aversion", content: "Losses hurt." });
  await page.goto("/knowledge?new=1");
  await page.getByLabel("Title").fill("Pricing");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pricing" })).toBeVisible();

  const editor = page.getByRole("textbox", { name: "Note content" });
  await editor.fill("Start with an anchor. ");
  await page.getByRole("button", { name: "Link note" }).click();
  await page.getByPlaceholder("Find a note").fill("loss");
  await page.keyboard.press("Enter");
  await expect(editor).toHaveValue("Start with an anchor. [[Loss aversion]]");
  await expect.poll(async () => (await rows<Note>(me, "notes")).find((n) => n.title === "Pricing")?.content).toBe("Start with an anchor. [[Loss aversion]]");

  await page.getByRole("button", { name: "Read" }).click();
  await page.getByRole("region", { name: "Content" }).getByRole("link", { name: "Loss aversion" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Loss aversion" })).toBeVisible();
  await expect(page.getByText("Linked from")).toBeVisible();

  // Renaming a note keeps the links to it.
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Title").fill("Loss aversion, explained");
  await page.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await rows<Note>(me, "notes")).find((n) => n.title === "Pricing")?.content).toContain("[[Loss aversion, explained]]");
});

test("leaving the page right after typing still saves", async ({ page, me }) => {
  const id = await insert(me, "notes", { title: "Fast", content: "" });
  await page.goto(`/knowledge/${id}`);
  await page.getByRole("textbox", { name: "Note content" }).fill("Typed and left");
  await page.getByRole("link", { name: "Tasks" }).click();
  await expect(page).toHaveURL(/\/tasks/);
  await expect.poll(async () => (await rows<Note>(me, "notes"))[0]!.content).toBe("Typed and left");
});

test("a lost connection keeps the text and offers to try again", async ({ page, me, context }) => {
  const id = await insert(me, "notes", { title: "Offline", content: "" });
  await page.goto(`/knowledge/${id}`);
  await context.setOffline(true);
  await page.getByRole("textbox", { name: "Note content" }).fill("Written on a train");
  await expect(page.getByText("Not saved.")).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Not saved.")).toHaveCount(0);
  await expect.poll(async () => (await rows<Note>(me, "notes"))[0]!.content).toBe("Written on a train");
});

test("markdown never runs scripts", async ({ page, me }) => {
  const id = await insert(me, "notes", { title: "Hostile", content: "<img src=x onerror=alert(1)> [click](javascript:alert(1)) <script>alert(1)</script> fine" });
  let alerts = 0;
  page.on("dialog", (d) => { alerts++; void d.dismiss(); });
  await page.goto(`/knowledge/${id}`);
  await expect(page.getByRole("region", { name: "Content" })).toContainText("fine");
  expect(await page.locator("#main script, #main img, #main a[href^='javascript']").count()).toBe(0);
  expect(alerts).toBe(0);
});

test("search and filters find notes by their text", async ({ page, me }) => {
  await insert(me, "notes", { title: "One", content: "The decoy effect", tags: ["pricing"] });
  await insert(me, "notes", { title: "Two", content: "Something else", is_favorite: true });
  await page.goto("/knowledge");
  await page.getByRole("searchbox").fill("decoy");
  await expect(page.getByText("1 note", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Two/ })).toHaveCount(0);
  await page.getByRole("searchbox").fill("");
  await page.getByRole("button", { name: "Favorites" }).click();
  await expect(page.getByRole("link", { name: /^One/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Two/ })).toBeVisible();
});

test("the palette searches, captures and navigates from the keyboard", async ({ page, me }) => {
  await insert(me, "essays", { title: "Common App draft" });
  await page.goto("/");
  const input = page.getByPlaceholder("Search, or type something to capture");
  // A page that has just loaded may not be listening yet.
  await expect(async () => {
    if (!(await input.isVisible())) await page.keyboard.press("Control+k");
    await expect(input).toBeVisible({ timeout: 1000 });
  }).toPass();
  await input.fill("common app");
  await expect(page.getByRole("option", { name: /Common App draft/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Common App draft" })).toBeVisible();

  await page.keyboard.press("Control+k");
  await input.fill("Call the counsellor tomorrow");
  await page.getByRole("option", { name: /Add task “Call the counsellor”/ }).click();
  await expect(page.getByText(/Task added/)).toBeVisible();
  await expect(input).toBeHidden();
  expect((await rows<{ title: string }>(me, "tasks"))[0]!.title).toBe("Call the counsellor");

  await page.keyboard.press("Control+k");
  await input.fill("An idea worth keeping");
  await page.getByRole("option", { name: /Save note/ }).click();
  await expect.poll(async () => (await rows<Note>(me, "notes"))[0]?.title).toBe("An idea worth keeping");
  await expect(input).toBeHidden();

  await page.keyboard.press("Control+k");
  await input.fill("travel");
  await page.getByRole("option", { name: "Travel", exact: true }).click();
  await expect(page).toHaveURL(/\/travel/);
});

test("a quick note from the dashboard", async ({ page, me }) => {
  await page.getByRole("textbox", { name: "Quick note" }).fill("Title line\nand the rest");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByRole("link", { name: "Title line" })).toBeVisible();
  expect((await rows<Note>(me, "notes"))[0]).toMatchObject({ title: "Title line", content: "and the rest" });
});
