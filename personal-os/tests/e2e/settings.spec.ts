import { readFile } from "node:fs/promises";
import { expect, insert, rows, test } from "./fixtures";

test("profile and preferences are saved and checked", async ({ page, me }) => {
  await page.goto("/settings");
  const profile = page.locator("#profile");
  await profile.getByLabel("Name").fill("Ada Lovelace");
  await profile.getByLabel("Website").fill("javascript:alert(1)");
  await profile.getByRole("button", { name: "Save" }).click();
  await expect(profile.getByLabel("Website")).toHaveAttribute("aria-invalid", "true");
  await profile.getByLabel("Website").fill("https://example.com");
  await profile.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved")).toBeVisible();
  await expect(page.getByRole("button", { name: /Ada Lovelace/ })).toBeVisible();

  await page.getByLabel("Theme").selectOption("light");
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByLabel("Time zone").selectOption("America/New_York");
  await page.locator("form").filter({ has: page.getByLabel("Time zone") }).getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await rows<{ timezone: string }>(me, "profiles"))[0]!.timezone).toBe("America/New_York");
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("backup: download, lose something, restore", async ({ page, me }) => {
  const project = await insert(me, "projects", { title: "Precious project" });
  await insert(me, "tasks", { title: "Precious task", project_id: project });
  // Bigger than the 4.5 MB many hosts allow for one request.
  const words = Array.from({ length: 24_000 }, (_, i) => `word${(i * 7919) % 9973}`).join(" ");
  for (let i = 0; i < 28; i++) await insert(me, "notes", { title: `Long note ${i}`, content: words.slice(0, 199_000) });
  await page.goto("/settings");
  const waiting = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download backup" }).click();
  const download = await waiting;
  expect(download.suggestedFilename()).toMatch(/^personal-os-\d{4}-\d\d-\d\d\.json$/);
  const file = await download.path();
  const text = await readFile(file, "utf8");
  expect(text).toContain("Precious task");
  expect(text.length).toBeGreaterThan(4_500_000);

  await me.db.from("projects").delete().eq("id", project);
  await me.db.from("tasks").delete().neq("title", "");
  expect(await rows(me, "tasks")).toHaveLength(0);

  await page.getByLabel("Backup file").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: await readFile(file) });
  await page.getByRole("alertdialog").getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText(/items restored/)).toBeVisible();
  expect((await rows<{ project_id: string }>(me, "tasks"))[0]!.project_id).toBe(project);

  await page.getByLabel("Backup file").setInputFiles({ name: "holiday.json", mimeType: "application/json", buffer: Buffer.from('{"hello":"world"}') });
  await page.getByRole("alertdialog").getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText("This file is not a Personal OS backup.")).toBeVisible();
});

test("the portfolio shows only what was published, and only while it is on", async ({ page, me, browser }) => {
  const slug = `ada-${crypto.randomUUID().slice(0, 8)}`;
  await insert(me, "projects", { title: "Public project", is_public: true, notes: "Private thoughts about it" });
  await insert(me, "projects", { title: "Secret project" });
  await insert(me, "achievements", { title: "Debate final", is_public: true });
  await insert(me, "tasks", { title: "Secret task" });
  const visitor = await (await browser.newContext()).newPage();
  expect((await visitor.goto(`/p/${slug}`))!.status()).toBe(404);

  await page.goto("/settings");
  const card = page.locator("#portfolio");
  await card.getByRole("switch").click();
  await card.getByRole("button", { name: "Save" }).click();
  await expect(card.getByLabel("Address")).toHaveAttribute("aria-invalid", "true");
  await card.getByLabel("Address").fill(slug);
  await card.getByRole("button", { name: "Save" }).click();
  await expect(card.getByRole("link", { name: "View" })).toBeVisible();

  await visitor.goto(`/p/${slug}`);
  await expect(visitor.getByRole("heading", { level: 1 })).toHaveText("Ada Tester");
  await expect(visitor.getByText("Public project")).toBeVisible();
  await expect(visitor.getByText("Debate final")).toBeVisible();
  const html = await visitor.content();
  for (const secret of ["Secret project", "Secret task", "Private thoughts", me.email, me.id]) expect(html).not.toContain(secret);

  // Somebody else cannot take the same address.
  const { newUser } = await import("../db/helpers");
  const rival = await newUser("Rival");
  expect((await rival.client.from("profiles").update({ public_slug: slug }).eq("owner_id", rival.id)).error?.code).toBe("23505");

  await card.getByRole("switch").click();
  await card.getByRole("button", { name: "Save" }).click();
  await expect(card.getByRole("link", { name: "View" })).toHaveCount(0);
  expect((await visitor.goto(`/p/${slug}`))!.status()).toBe(404);
});

test("one account cannot open another account's records", async ({ page, me }) => {
  const { newUser } = await import("../db/helpers");
  const other = await newUser("Someone Else");
  const theirs = await insert({ ...other, db: other.client }, "notes", { title: "Their diary" });
  expect(me.id).not.toBe(other.id);
  await page.goto(`/knowledge/${theirs}`);
  await expect(page.getByText("Their diary")).toHaveCount(0);
});
