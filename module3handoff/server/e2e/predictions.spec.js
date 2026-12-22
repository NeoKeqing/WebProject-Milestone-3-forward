import { test, expect } from "@playwright/test";

test("user registers and saves a fan prediction", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Log In" }).click();

  await page.getByRole("button", {
    name: "Create an account"
  }).click();

  await page.getByLabel("Username").fill("playwright_user");
  await page.getByLabel("Password").fill("TestPassword123");

  await page.getByRole("button", {
    name: "Register",
    exact: true
  }).click();

  await expect(
    page.getByRole("button", { name: "Log Out" })
  ).toBeVisible();

  await page.getByRole("link", {
    name: "Patriots vs Bills"
  }).click();

  await page.getByLabel("Patriots win a close game").check();

  await page.getByRole("button", {
    name: "Save Prediction"
  }).click();

  await expect(
    page.getByText("Prediction saved!", { exact: true })
  ).toBeVisible();

  await page.getByRole("link", {
    name: "Back to Games"
  }).click();

  await page.getByRole("link", {
    name: "Patriots vs Bills"
  }).click();

  await expect(
    page.getByLabel("Patriots win a close game")
  ).toBeChecked();
});