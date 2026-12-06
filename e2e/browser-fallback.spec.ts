import { expect, test } from "playwright/test";

test("browser fallback supports the five destinations and a snippet creation journey", async ({
  page,
}) => {
  await page.goto("./");

  await expect(page.locator(".runtime-label")).toContainText("Browser workspace");
  await expect(page.getByRole("button", { name: "Compare example outputs" })).toBeVisible();
  const destinations = [
    ["Recipes", "Recipes"],
    ["Snippets", "Snippets"],
    ["Studio", "Studio"],
    ["Models & LoRA", "Models & LoRAs"],
    ["Notes", "Tips"],
  ];
  for (const [navigationLabel, heading] of destinations) {
    await page
      .getByRole("button", { name: new RegExp(`^${navigationLabel}`) })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
  }

  await page
    .getByRole("button", { name: /^Snippets/ })
    .first()
    .click();
  await page.getByRole("button", { name: "New snippet" }).first().click();

  const editor = page.getByRole("dialog", { name: "New snippet" });
  await expect(editor).toBeVisible();
  await editor
    .getByPlaceholder("She made a V-sign at the camera")
    .fill("standing under a paper umbrella");
  await editor.getByLabel("Translation", { exact: true }).fill("站在纸伞下");
  await editor.getByRole("button", { name: "Action", exact: true }).click();
  await editor.getByRole("button", { name: "Save snippet" }).click();

  await expect(page.getByText("standing under a paper umbrella")).toBeVisible();
  await expect(page.getByText("站在纸伞下", { exact: true })).toBeVisible();

  await page.keyboard.press("Control+K");
  const search = page.getByRole("dialog", { name: "Global search" });
  await expect(search).toBeVisible();
  await search.getByPlaceholder("Search prompts, translations, categories, or models…").fill("纸伞");
  const searchResult = search.getByRole("button", {
    name: /standing under a paper umbrella.*站在纸伞下/,
  });
  await expect(searchResult).toBeVisible();
  await searchResult.click();
  await expect(
    page.getByRole("dialog", { name: "Edit snippet" }),
  ).toBeVisible();
  await page.getByRole("dialog", { name: "Edit snippet" }).getByRole("button", {
    name: "Close",
  }).click();

  await page
    .getByRole("button", { name: /^Studio/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Studio" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "Settings" });
  await expect(settings).toBeVisible();
  await expect(settings.getByRole("heading", { name: "Settings & safety" })).toBeVisible();
  await expect(
    settings.getByRole("button", { name: /Backup & export/ }),
  ).toBeVisible();

  await settings
    .getByRole("button", { name: "Prompt translation", exact: true })
    .click();
  await settings
    .getByRole("button", { name: "Apply Google preset" })
    .click();
  await expect(settings.getByLabel("API endpoint")).toHaveValue(
    "https://generativelanguage.googleapis.com/v1beta/openai",
  );
  await expect(settings.getByLabel("Model name")).toHaveValue(
    "gemini-3.1-flash-lite",
  );
  await settings.getByRole("button", { name: "Test translation" }).click();
  await expect(settings.getByText(/Prompt translation requires the desktop app/)).toBeVisible();
  await expect(settings.getByRole("button", { name: "Test translation" })).toBeEnabled();
});

test("the browser example compares two sample outputs without adding recipes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const recipes = page.locator(".recipe-card");
  await expect(recipes).toHaveCount(3);
  await page.getByRole("button", { name: "Compare example outputs" }).click();
  const comparison = page.getByRole("dialog", { name: "Compare example outputs" });
  for (const name of ["Amber neon", "Blue-violet neon"]) {
    await expect(comparison.getByRole("img", { name: `Result for ${name}` })).toHaveJSProperty("complete", true);
    expect(await comparison.getByRole("img", { name: `Result for ${name}` }).evaluate(
      (image) => (image as HTMLImageElement).naturalWidth,
    )).toBeGreaterThan(0);
  }
  await expect(comparison.getByRole("status")).toHaveText("3 fields differ");
  await expect(comparison.getByRole("rowheader", { name: /Ordered LoRAs/ })).toBeVisible();
  await expect(comparison.getByRole("rowheader", { name: /Steps/ })).toBeVisible();
  await comparison.getByRole("button", { name: "Done" }).click();
  await expect(recipes).toHaveCount(3);
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Import my files" }).click();
  expect((await chooser).isMultiple()).toBe(true);
});

test("recipe resource search, responsive LoRA picker and empty parameters work together", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "New recipe" }).click();

  const editor = page.getByRole("dialog");
  await expect(editor).toBeVisible();
  await expect(editor.getByLabel("Title (optional)")).toHaveValue("");
  await editor
    .getByPlaceholder("masterpiece, best quality, a portrait of…")
    .fill("cinematic portrait, golden hour");
  await editor.getByRole("button", { name: "Models & parameters" }).click();

  await expect(editor.getByLabel("Width")).toHaveValue("");
  await expect(editor.getByLabel("Height")).toHaveValue("");
  await expect(editor.getByLabel("Sampler")).toHaveValue("");
  await expect(editor.getByLabel("Scheduler")).toHaveValue("");

  await editor.getByRole("button", { name: "Add LoRA" }).click();
  const picker = editor.locator(".lora-picker");
  await expect(picker).toBeVisible();
  const pickerMetrics = await picker.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(pickerMetrics.clientWidth).toBeGreaterThan(500);
  expect(pickerMetrics.scrollWidth).toBeLessThanOrEqual(
    pickerMetrics.clientWidth + 1,
  );

  await editor.getByRole("textbox", { name: "Search LoRAs" }).fill("Natural");
  await expect(
    picker.getByRole("button", { name: /Natural Hand Poses/ }),
  ).toBeVisible();
  await expect(
    picker.getByRole("button", { name: /Cinematic Film Still/ }),
  ).toHaveCount(0);

  await editor
    .getByRole("textbox", { name: "Search base models" })
    .fill("Dream");
  const modelSelect = editor.getByLabel("Checkpoint / Diffusion model");
  await expect(modelSelect.locator("option")).toHaveCount(2);
  await expect(
    modelSelect.getByRole("option", { name: "DreamShaper XL Turbo" }),
  ).toBeAttached();

  await editor.getByRole("button", { name: /Images & notes/ }).click();
  await editor
    .locator('input[type="file"]')
    .setInputFiles("e2e/fixtures/wide-example.svg");
  await expect(editor.getByAltText("wide-example.svg")).toBeVisible();

  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "cinematic portrait" }),
  ).toBeVisible();
  const thumbnail = page.getByAltText("cinematic portrait preview image");
  await expect(thumbnail).toBeVisible();
  await expect(thumbnail).toHaveCSS("object-fit", "contain");

  await page
    .getByRole("button", { name: /^Models & LoRA/ })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Search models & LoRAs" })
    .fill("film grain");
  await expect(
    page.getByRole("heading", { name: "Cinematic Film Still" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "DreamShaper XL Turbo" }),
  ).toHaveCount(0);
  await expect(page.getByText("Show 1 / 5")).toBeVisible();
});

test("browser workspace persists edits and downloads a ComfyUI workflow", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("heading", { name: "Neon street in the rain" }).click();

  const editor = page.getByRole("dialog");
  await expect(editor.getByRole("button", { name: "Export ComfyUI workflow" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await editor.getByRole("button", { name: "Export ComfyUI workflow" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(
    "neon-street-in-the-rain.comfyui.json",
  );

  await editor.getByRole("button", { name: "Prompt content" }).click();
  await editor.getByLabel("Title (optional)").fill("Persistent neon recipe");
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Persistent neon recipe" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Persistent neon recipe" })).toBeVisible();
});

test("browser workspace backup survives reset and restores after validation", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("heading", { name: "Neon street in the rain" }).click();
  const editor = page.getByRole("dialog");
  await editor
    .getByLabel("Title (optional)")
    .fill("Backup round-trip recipe");
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Backup round-trip recipe" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Settings", exact: true }).click();
  let settings = page.getByRole("dialog", { name: "Settings" });
  await settings.getByRole("button", { name: /Backup & export/ }).click();
  const downloadPromise = page.waitForEvent("download");
  await settings
    .getByRole("button", { name: "Download browser backup" })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(
    /^promptnook-browser-workspace-\d{4}-\d{2}-\d{2}\.json$/,
  );
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();

  page.once("dialog", async (dialog) => {
    expect(dialog.message()).toContain("current English starter data");
    await dialog.accept();
  });
  await settings
    .getByRole("button", { name: "Reset to starter workspace" })
    .click();
  await expect(
    page.getByText("Browser workspace reset to the English starter data"),
  ).toBeVisible();
  await settings.getByRole("button", { name: "Close settings" }).click();
  await expect(
    page.getByRole("heading", { name: "Neon street in the rain" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Backup round-trip recipe" }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Settings", exact: true }).click();
  settings = page.getByRole("dialog", { name: "Settings" });
  await settings.getByRole("button", { name: /Backup & export/ }).click();
  page.once("dialog", async (dialog) => {
    expect(dialog.message()).toContain("replace all data");
    await dialog.accept();
  });
  await settings.locator('input[type="file"][accept*="json"]').setInputFiles(
    backupPath!,
  );
  await expect(
    page.getByText("Browser workspace restored from the validated backup"),
  ).toBeVisible();
  await settings.getByRole("button", { name: "Close settings" }).click();
  await expect(
    page.getByRole("heading", { name: "Backup round-trip recipe" }),
  ).toBeVisible();
});

test("capture English documentation screenshots", async ({ page }) => {
  test.skip(
    process.env.PROMPTNOOK_CAPTURE_SCREENSHOTS !== "1",
    "Run with PROMPTNOOK_CAPTURE_SCREENSHOTS=1 to refresh documentation images",
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible();
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".recipe-card img")].every(
      (img) => img.complete && img.naturalWidth > 0,
    ),
  );
  await page.screenshot({ path: "docs/screenshots/recipes.png", fullPage: true });

  await page.getByRole("button", { name: /^Studio/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Studio" })).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/studio.png", fullPage: true });

  await page.getByRole("button", { name: /^Models & LoRA/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Models & LoRAs" })).toBeVisible();
  await page.screenshot({
    path: "docs/screenshots/models-and-loras.png",
    fullPage: true,
  });
});
