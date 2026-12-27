import { expect, test } from "@playwright/test";

test.describe("public website", () => {
  test("hero states the positioning and shows the Passport", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your contributions. Your financial identity.");
    await expect(page.getByText("Make years of responsible stokvel saving visible to the financial system.")).toBeVisible();
    await expect(page.getByTestId("passport-card").first()).toBeVisible();
    await expect(page.getByText("Illustrative Passport. The name and figures are invented.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore Your Passport" })).toHaveAttribute("href", "/register");
  });

  test("the notes, colours and history line change by themselves, with no picker", async ({ page }) => {
    await page.goto("/");
    const theme = page.getByTestId("money-theme"), panel = page.getByTestId("note-panel");
    await expect(theme).toHaveAttribute("data-note", "R10");
    const colour = () => theme.evaluate((el) => getComputedStyle(el).getPropertyValue("--lime"));
    const [line, before] = [await page.getByTestId("history-line").textContent(), await colour()];
    await expect(theme).toHaveAttribute("data-note", "R20", { timeout: 12_000 });
    await expect(page.getByTestId("history-line")).not.toHaveText(line!);
    expect(await colour()).not.toBe(before);
    await expect(panel.getByRole("button")).toHaveCount(0);
    // the footer link stops it, for people who need stillness, and the choice carries over to sign-in
    await page.getByRole("contentinfo").getByRole("button", { name: "Keep the notes still" }).click();
    const now = await theme.getAttribute("data-note");
    await page.waitForTimeout(8_000);
    await expect(theme).toHaveAttribute("data-note", now!);
    await page.goto("/signin");
    await expect(page.getByRole("button", { name: "Let the notes move" })).toBeVisible();
  });

  test("the silver thread never runs over the buttons at the top", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 360, 390, 768, 1024, 1200, 1279, 1280, 1366, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Main" });
      const button = width < 1280 ? nav.getByRole("button", { name: "Menu" }) : nav.getByRole("link", { name: "Get Started" });
      const [b, t] = [await button.boundingBox(), await page.getByTestId("note-thread").boundingBox()];
      expect(b!.x + b!.width, `${width}px wide`).toBeLessThan(t!.x - 4); // clear, not only just missing
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px wide`).toBe(0);
    }
  });

  test("every navigation link reaches its section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const [label, id] of [["How It Works", "how-it-works"], ["For Members", "for-members"], ["For Stokvels", "for-stokvels"],
      ["For Lenders", "for-lenders"], ["Security", "security"]] as const) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
    await nav.getByRole("link", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/signin$/);
    await page.goto("/");
    await nav.getByRole("link", { name: "Get Started" }).click();
    await expect(page).toHaveURL(/\/register$/);
  });

  test("all ten content sections are present", async ({ page }) => {
    await page.goto("/");
    for (const id of ["problem", "how-it-works", "for-members", "for-stokvels", "security", "consent", "for-lenders", "faq", "pilot"])
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    await expect(page.locator("#how-it-works ol > li")).toHaveCount(5);
    await expect(page.getByRole("contentinfo")).toContainText("Every figure, name and organisation shown in this prototype is synthetic");
  });

  test("ledger demo detects a changed record and recovers", async ({ page }) => {
    await page.goto("/#security");
    const demo = page.getByTestId("ledger-demo");
    await expect(demo.getByTestId("demo-status")).toHaveText("Chain intact");
    await demo.getByRole("button", { name: /Change contribution #2/ }).click();
    await expect(demo.getByTestId("demo-status")).toHaveText("Tampering detected");
    await expect(demo.getByText("Hash mismatch")).toBeVisible();
    await expect(demo.getByText("Chain broken upstream")).toHaveCount(2);
    await demo.getByRole("button", { name: "Restore the original record" }).click();
    await expect(demo.getByTestId("demo-status")).toHaveText("Chain intact");
  });

  test("FAQ answers open", async ({ page }) => {
    await page.goto("/#faq");
    await page.getByText("Is the Contribution Reliability Index a credit score?").click();
    await expect(page.getByText("A credit bureau did not produce it")).toBeVisible();
  });

  test("pilot form validates then registers interest", async ({ page }) => {
    await page.goto("/#pilot");
    const form = page.getByRole("form", { name: "Pilot programme registration" });
    await form.getByRole("button", { name: "Register for the pilot" }).click();
    await expect(form.getByLabel("Your name")).toBeFocused(); // browser blocks the empty form
    await form.getByLabel("Your name").fill("Zodwa Test");
    await form.getByLabel("Email").fill("zodwa@example.co.za");
    await form.getByLabel("Stokvel or organisation").fill("Test Savings Club");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Register for the pilot" }).click();
    await expect(page.getByText("Registered. The team will contact you about the pilot programme.")).toBeVisible();
  });

  test("legal page carries the review checklist and no compliance claim", async ({ page }) => {
    await page.goto("/legal");
    await expect(page.getByText("does not claim legal compliance")).toBeVisible();
    await expect(page.getByTestId("legal-checklist").locator("li")).toHaveCount(10);
  });

  test("unknown verification code is reported as no match", async ({ page }) => {
    await page.goto("/verify/NOTAREALCODE");
    await expect(page.getByTestId("verify-result")).toContainText("No match");
  });
});
