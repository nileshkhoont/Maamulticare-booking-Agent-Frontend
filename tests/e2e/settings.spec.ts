import { test, expect } from "@playwright/test";
import { logIn } from "./helpers";

test.beforeEach(async ({ page }) => {
  await logIn(page);
});

test("the old Voice Agent settings page is gone", async ({ page }) => {
  const response = await page.goto("/settings/voice-agent");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Voice Agent" })).toHaveCount(0);
});

test("the other settings pages still open", async ({ page }) => {
  await page.goto("/settings/business-config");
  await expect(page.getByText("Business Hours").first()).toBeVisible();

  await page.goto("/settings/admins");
  await expect(page.getByText("Admins").first()).toBeVisible();
});
