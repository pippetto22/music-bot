import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { populate } from "./populate";

async function audit(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return violations.map((v) => `${where}: ${v.id} – ${v.nodes.slice(0, 3).map((n) => `${n.target.join(" ")} ${n.any[0]?.message ?? n.failureSummary}`).join(" | ")}`);
}

for (const theme of ["dark", "light"]) {
  test(`accessibility rules hold on every page, ${theme}`, async ({ page, me }) => {
    test.setTimeout(180_000);
    const paths = await populate(me);
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    const problems: string[] = [];
    for (const path of paths) {
      await page.goto(path);
      await page.waitForTimeout(350);
      problems.push(...(await audit(page, path)));
    }
    await page.context().clearCookies();
    for (const path of ["/login", "/signup", "/forgot-password"]) { await page.goto(path); problems.push(...(await audit(page, path))); }
    expect(problems).toEqual([]);
  });
}

test("security headers", async ({ page }) => {
  const headers = (await page.goto("/login"))!.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBeTruthy();
  expect(headers["x-powered-by"]).toBeUndefined();
});
