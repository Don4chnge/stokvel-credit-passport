import { expect, test } from "@playwright/test";
import { DEMO, signIn } from "./helpers";

test.describe("notes, coins and starting a stokvel", () => {
  test("the note, colour and history line change by themselves, with no picker", async ({ page }) => {
    await signIn(page, DEMO.member, /\/member$/);
    const theme = page.getByTestId("money-theme");
    await expect(theme).toHaveAttribute("data-note", "R10");
    const line = await page.getByTestId("history-line").textContent();
    await expect(theme).toHaveAttribute("data-note", "R20", { timeout: 12_000 });
    await expect(page.getByTestId("history-line")).not.toHaveText(line!);
    await expect(page.getByTestId("money-hero").getByRole("button")).toHaveCount(0);
    // moving content can be stopped from the menu
    await page.getByRole("button", { name: "Keep the notes still" }).click();
    const now = await theme.getAttribute("data-note");
    await page.waitForTimeout(8_000);
    await expect(theme).toHaveAttribute("data-note", now!);
  });

  test("the home page opens the right payment in one step", async ({ page }) => {
    await signIn(page, DEMO.member, /\/member$/);
    await page.getByTestId("next-payment").getByRole("link", { name: "I paid cash or EFT" }).click();
    await expect(page.getByRole("dialog", { name: "Record a payment" })).toBeVisible();
    await expect(page).toHaveURL(/\/member\/contributions$/);
  });

  test("a member starts a professional group and gets a join code", async ({ page }) => {
    await signIn(page, DEMO.member, /\/member$/);
    await page.getByRole("link", { name: "Start a stokvel" }).click();
    await page.getByRole("button", { name: "Professional" }).click();
    await page.getByRole("radio", { name: /^Property group/ }).check({ force: true });
    await page.getByLabel("Group name").fill("Umhlaba Property Group");
    await page.getByLabel("Each member pays (rand)").fill("750");
    await page.getByRole("button", { name: "Create stokvel" }).click();
    await expect(page.getByTestId("join-code")).toHaveText(/^[A-F0-9]{8}$/);
    const groups = await (await page.request.get("/api/v1/stokvels")).json();
    expect(groups.find((g: any) => g.name === "Umhlaba Property Group").purpose).toBe("property");
  });
});
