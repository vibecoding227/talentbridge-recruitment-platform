import { expect, test } from "@playwright/test";

test("protected candidate and employer routes redirect safely", async ({
  page,
}) => {
  await page.goto("/candidate/dashboard");
  await expect(page).toHaveURL((url) =>
    Boolean(
      url.pathname === "/sign-in" &&
      url.searchParams.get("next") === "/candidate/dashboard",
    ),
  );
  await page.goto("/employer/jobs");
  await expect(page).toHaveURL((url) =>
    Boolean(
      url.pathname === "/sign-in" &&
      ["/employer/jobs", "/employer/dashboard"].includes(
        url.searchParams.get("next") ?? "",
      ),
    ),
  );
});

test("sign-up exposes only candidate and employer roles", async ({ page }) => {
  await page.goto("/sign-up");
  await expect(page.getByRole("radio", { name: /Candidate/i })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Employer/i })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Administrator/i })).toHaveCount(
    0,
  );
});

test("password recovery is available without disclosing accounts", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/reset/i);
  await expect(page.getByLabel("Email")).toBeVisible();
});

test.describe("configured demo journeys", () => {
  test.skip(
    !process.env.E2E_DEMO,
    "Requires provisioned server-side demo accounts.",
  );

  test("candidate demo reaches the responsive dashboard", async ({ page }) => {
    await page.goto("/demo");
    await page.getByRole("button", { name: /Explore as candidate/i }).click();
    await expect(page).toHaveURL(/\/candidate\/dashboard/);
    await expect(
      page.getByRole("link", { name: "Profile", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Applications", exact: true }),
    ).toBeVisible();
  });

  test("employer demo reaches owner-only job management", async ({ page }) => {
    await page.goto("/demo");
    await page.getByRole("button", { name: /Explore as employer/i }).click();
    await expect(page).toHaveURL(/\/employer\/dashboard/);
    await page.getByRole("link", { name: "Jobs", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Opportunities" }),
    ).toBeVisible();
  });

  test("administrator demo remains visibly read-only", async ({ page }) => {
    await page.goto("/demo");
    await page
      .getByRole("button", { name: /Explore as read-only administrator/i })
      .click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText("Read-only demonstration.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /approve|reject|delete|suspend/i }),
    ).toHaveCount(0);
  });
});
