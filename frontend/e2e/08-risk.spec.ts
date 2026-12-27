import { expect, test } from "@playwright/test";
import { DEMO, signIn } from "./helpers";
import AxeBuilder from "@axe-core/playwright";

test("an administrator reads the evidence, writes down what they checked, and decides", async ({ page }) => {
  await signIn(page, DEMO.platform, /\/admin$/);
  await page.goto("/admin/risk");
  await expect(page.getByTestId("risk-flag")).toHaveCount(5);
  await expect(page.getByTestId("risk-summary")).toContainText("5 waiting for a decision");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  const flag = page.getByRole("article", { name: /^One payment reference used by different members/ });
  await flag.getByText("See the 2 records").click();
  await expect(flag.getByRole("cell", { name: "FNB-220714" })).toHaveCount(2);
  await flag.getByLabel("What did you check?").fill("Bank statement shows one joint transfer for both members.");
  await flag.getByRole("button", { name: "Clear, nothing wrong" }).click();
  await expect(flag.getByText(/^Cleared \d+/)).toBeVisible();
  await expect(page.getByTestId("risk-summary")).toContainText("4 waiting for a decision");
  await page.getByRole("button", { name: "Check all groups now" }).click();
  await expect(page.getByTestId("risk-summary")).toContainText("Nothing new found.");
});

test("a member cannot open the risk review", async ({ page }) => {
  await signIn(page, DEMO.member, /\/member$/);
  expect((await page.request.get("/api/v1/admin/risk")).status()).toBe(403);
  await page.goto("/admin/risk");
  await expect(page.getByTestId("risk-flag")).toHaveCount(0);
});
