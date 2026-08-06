import { expect, test } from "@playwright/test";

test("homepage communicates the product and links to jobs", async ({
  page,
}) => {
  const browserErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "right opportunity",
  );
  await expect(
    page.getByRole("link", { name: "Explore open roles" }),
  ).toHaveAttribute("href", "/jobs");
  await expect(
    page.locator("[data-nextjs-dialog], #webpack-dev-server-client-overlay"),
  ).toHaveCount(0);
  expect(browserErrors).toEqual([]);
});

test("job discovery restores URL-backed filters", async ({ page }) => {
  await page.goto("/jobs?q=engineer&workMode=remote");
  const mobileFilters = page.getByText(/Filters \(2\)/);
  if (await mobileFilters.isVisible()) await mobileFilters.click();
  await expect(page.getByLabel("Keywords").first()).toHaveValue("engineer");
  await expect(page.getByLabel("Remote").first()).toBeChecked();
  await expect(page.getByText("Active filters")).toBeVisible();
});

test("public company directory and legal routes render", async ({ page }) => {
  for (const path of [
    "/companies",
    "/pricing",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ]) {
    await page.goto(path);
    await expect(page.locator("main, section").first()).toBeVisible();
  }
});

test("demo page never renders credentials", async ({ page }) => {
  await page.goto("/demo");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "every perspective",
  );
  await expect(
    page.getByRole("button", { name: /Explore as candidate/i }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    /DEMO_.*PASSWORD|@.*\.(com|eu)/i,
  );
});
