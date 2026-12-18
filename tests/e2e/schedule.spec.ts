import { test, expect } from "@playwright/test";
import { logIn, TEST_PHONE } from "./helpers";

/**
 * Needs a person with the test number (scripts/seed_e2e_calls.py adds one if missing). The call is
 * scheduled a few days ahead and cancelled again at the end, so it is never dialled even if a
 * Celery worker happens to be running.
 */
test("an admin schedules a call to the test number and it shows in the queue as Pending", async ({ page }) => {
  await logIn(page);
  await page.goto("/schedule/new");

  await page.getByPlaceholder("Search by name or phone number").fill(TEST_PHONE.slice(3));
  await page.getByRole("option", { name: new RegExp(TEST_PHONE.slice(3)) }).first().click();

  const day = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  await page.locator('input[type="datetime-local"]').fill(`${day}T10:00`);
  const note = `e2e schedule test ${Date.now()}`;
  await page.getByPlaceholder("Add a note for your own reference…").fill(note);
  await page.getByRole("button", { name: "Schedule call" }).click();

  await expect(page).toHaveURL(/\/schedule$/, { timeout: 30_000 });
  // The queue opens on Missed + No Response by default; look at the pending calls.
  await page.goto("/schedule?status=pending");
  const row = page.getByRole("row", { name: new RegExp(TEST_PHONE.slice(3)) }).filter({ hasText: "Pending" }).first();
  await expect(row).toBeVisible({ timeout: 15_000 });

  // Clean up: cancel it so nothing is ever dialled.
  const pendingRows = page.getByRole("row", { name: new RegExp(TEST_PHONE.slice(3)) }).filter({ hasText: "Pending" });
  const before = await pendingRows.count();
  await row.getByRole("button", { name: "Cancel" }).click();
  await expect(pendingRows).toHaveCount(before - 1);
});
