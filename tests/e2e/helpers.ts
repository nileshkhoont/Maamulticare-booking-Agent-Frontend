import { expect, type Page } from "@playwright/test";

/** Same admin as login-and-dashboard.spec.ts (seeded with the backend's scripts/seed_admin.py). */
export async function logIn(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.E2E_ADMIN_EMAIL ?? "admin@example.com");
  await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD ?? "change-me-now");
  await page.getByRole("button", { name: "Sign in" }).click();
  // Generous: a dev server compiles the dashboard on its first visit.
  await expect(page.getByText("Booked Appointments")).toBeVisible({ timeout: 30_000 });
}

/** Fixed ids written by the backend's scripts/seed_e2e_calls.py. */
export const E2E_SARVAM_CALL_ID = "e2e000000000000000000a01";
export const E2E_EDESY_CALL_ID = "e2e000000000000000000a02";
export const E2E_EDESY_RECORDING_URL = "https://e2e-recordings.invalid/edesy-old-call.mp3";
/** The agreed test number — the only number e2e tests ever schedule. */
export const TEST_PHONE = "+919510211376";
