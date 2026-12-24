import { expect, rows, test } from "./fixtures";
import { populate } from "./populate";

test("nothing is wider than the screen, on a phone or a tablet", async ({ page, me }) => {
  test.setTimeout(180_000);
  const paths = await populate(me);
  const problems: string[] = [];
  for (const [name, size] of Object.entries({ phone: { width: 360, height: 740 }, tablet: { width: 768, height: 1024 } })) {
    await page.setViewportSize(size);
    for (const path of paths) {
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) problems.push(`${name} ${path}: ${over}px`);
    }
  }
  expect(problems).toEqual([]);
});

test("get around, add and finish a task with your thumb", async ({ page, me }) => {
  await page.getByRole("button", { name: "Search or capture" }).last().tap();
  await page.getByPlaceholder("Search, or type something to capture").fill("Buy stamps today");
  await page.getByRole("option", { name: /Add task/ }).tap();
  await expect(page.getByRole("region", { name: "Focus now" })).toContainText("Buy stamps");
  await page.getByRole("button", { name: "Mark done" }).tap();
  await expect(page.getByText("Everything is done")).toBeVisible();
  await expect.poll(async () => (await rows<{ status: string }>(me, "tasks"))[0]!.status).toBe("done");

  await page.getByRole("button", { name: "Menu" }).tap();
  await page.getByRole("dialog").getByRole("link", { name: "Goals" }).tap();
  await expect(page.getByRole("heading", { level: 1, name: "Goals" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("link", { name: "New goal" }).tap();
  await page.getByLabel("Title").fill("Reach C1 English");
  await page.getByRole("button", { name: "Add goal" }).tap();
  await expect(page.getByRole("heading", { level: 1, name: "Reach C1 English" })).toBeVisible();

  await page.getByRole("button", { name: "Menu" }).tap();
  await page.getByRole("button", { name: /Ada Tester/ }).tap();
  await page.getByRole("menuitem", { name: "Sign out" }).tap();
  await expect(page).toHaveURL(/\/login/);
});
