import { test, expect } from "@playwright/test";
import { E2E_EDESY_CALL_ID, E2E_EDESY_RECORDING_URL, E2E_SARVAM_CALL_ID, logIn } from "./helpers";

/**
 * Requires, besides what login-and-dashboard.spec.ts needs, the backend's test call records:
 * `python scripts/seed_e2e_calls.py` (remove them afterwards with `--remove`).
 * The recording request is answered here, so no real Sarvam API is ever called.
 */
test.beforeEach(async ({ page }) => {
  await logIn(page);
});

test("a Sarvam call shows its status, outcome, summary, Gujarati transcript and recording", async ({ page }) => {
  let recordingAuth: string | undefined;
  await page.route(`**/calls/${E2E_SARVAM_CALL_ID}/recording`, async (route) => {
    recordingAuth = route.request().headers()["authorization"];
    await route.fulfill({ status: 200, contentType: "audio/wav", body: Buffer.from("RIFF0000WAVEfmt ") });
  });

  await page.goto(`/calls/${E2E_SARVAM_CALL_ID}`);

  await expect(page.getByText("Answered")).toBeVisible();
  await expect(page.getByText("Success", { exact: true })).toBeVisible();
  await expect(page.getByText("E2E test record: patient booked an appointment for Monday 10:00.")).toBeVisible();
  await expect(page.getByText("નમસ્તે! હું મા મલ્ટીકેર હોસ્પિટલથી બોલું છું.")).toBeVisible();
  await expect(page.getByText("હા, બોલો.")).toBeVisible();

  const source = page.locator("audio source");
  await expect(source).toHaveAttribute("src", /^blob:/);
  expect(recordingAuth).toMatch(/^Bearer /);
});

test("an old Edesy call still shows its details and plays its stored recording", async ({ page }) => {
  await page.goto(`/calls/${E2E_EDESY_CALL_ID}`);

  await expect(page.getByText("Not Interested")).toBeVisible();
  await expect(page.getByText("E2E test record: old Edesy call, patient cancelled.")).toBeVisible();
  await expect(page.locator("audio source")).toHaveAttribute("src", E2E_EDESY_RECORDING_URL);
});
