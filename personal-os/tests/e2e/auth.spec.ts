import { expect, signIn, test } from "./fixtures";
import { newUser } from "../db/helpers";

const MAIL = "http://127.0.0.1:15424";

test("private pages send visitors to sign in, then back to where they were going", async ({ page }) => {
  for (const path of ["/", "/tasks", "/academic/essays", "/knowledge", "/career/cv", "/settings"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/);
  }
  expect((await page.request.get("/api/backup")).status()).toBe(401);

  const { email, password } = await newUser("Back Again");
  await page.goto("/academic/essays?status=draft");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/academic\/essays\?status=draft/);
});

test("a login link cannot send you to another site", async ({ page }) => {
  const { email, password } = await newUser("Safe");
  await page.goto("/login?next=//example.org/steal");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/");
});

test("sign up, sign out, a wrong password, and sign in again", async ({ page, context }) => {
  const email = `new-${crypto.randomUUID()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Name").fill("Grace Example");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Use at least 10 characters")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(email);

  await page.getByLabel("Name").fill("Grace Example");
  await page.getByLabel("Password").fill("a-long-enough-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Grace");

  const cookies = (await context.cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(cookies.length).toBeGreaterThan(0);
  expect(cookies.every((c) => c.httpOnly)).toBe(true);

  await page.getByRole("button", { name: /Grace Example/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/tasks");
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Email or password is incorrect.")).toBeVisible();
  await signIn(page, { email, password: "a-long-enough-password" });
});

test("a new account adopts the time zone of the device", async ({ page }) => {
  const { client, email, password, id } = await newUser("Zone");
  await signIn(page, { email, password });
  await expect.poll(async () => (await client.from("profiles").select("timezone").eq("owner_id", id).single()).data?.timezone).toBe("Europe/Rome");
});

test("a forgotten password is reset through the emailed link", async ({ page }) => {
  const { email } = await newUser("Forgetful");
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("a reset link is on its way")).toBeVisible();

  let link = "";
  await expect.poll(async () => {
    const found = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json();
    if (!found.messages?.length) return false;
    const mail = await (await fetch(`${MAIL}/api/v1/message/${found.messages[0].ID}`)).json();
    link = /href="([^"]+)"/.exec(mail.HTML)![1]!.replaceAll("&amp;", "&");
    return true;
  }, { timeout: 20_000 }).toBe(true);

  await page.goto(link);
  await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
  await page.getByLabel("Password").fill("a-brand-new-password");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Good");

  await page.context().clearCookies();
  await signIn(page, { email, password: "a-brand-new-password" });

  await page.context().clearCookies();
  await page.goto(link);
  await expect(page.getByText("That link has expired or was already used")).toBeVisible();
});
