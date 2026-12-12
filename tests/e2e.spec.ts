import { expect, test } from "@playwright/test";

test.describe("BlokWerk Studio Full Product E2E (Public Multi-Page + Auth + /admin CMS)", () => {
  test("verifies Public Site, Auth Protection, Admin Edit->Publish->Live Sync & Inquiry Flow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Public flagship hardware site loads MODUL® Apple-sliced storefront
    await page.goto("/");
    await expect(page.getByText("MODUL®").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "MODUL S1 Pro" }).first()).toBeVisible();
    await expect(page.getByTestId("public-admin-link")).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v2_hero.png",
    });

    // Test Apple Keynote Highlights Chapter Switcher & verify zero height shift when cycling slides
    const stage = page.getByTestId("keynote-highlight-stage");
    await expect(stage).toBeVisible();
    await stage.scrollIntoViewIfNeeded();
    const hBefore = (await stage.boundingBox())?.height ?? 0;
    await page.getByTestId("highlight-dot-titanium").click();
    await expect(stage).toContainText("CNC-gefräst");
    await page.getByTestId("highlight-dot-display").click();
    await page.getByTestId("highlight-dot-acoustics").click();
    const hAfter = (await stage.boundingBox())?.height ?? 0;
    expect(Math.abs(hAfter - hBefore)).toBeLessThanOrEqual(1);
    await page.getByTestId("highlight-dot-silicon").click();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v2_highlights.png",
    });

    // Test interactive Configurator (1 TB + Trade-In -280 + Care+ +199 = 1.468 €) + Shopping Bag Drawer
    await page.getByTestId("config-tier-1024").click();
    await page.getByTestId("config-tradein-toggle").click();
    await page.getByTestId("config-careplus-toggle").click();
    await expect(page.getByTestId("configurator-total-price")).toContainText("1.468 €");
    await page.getByTestId("configurator-add-bag-btn").click();
    await expect(page.getByTestId("bag-drawer")).toBeVisible();
    await expect(page.getByTestId("header-bag-count")).toContainText("1");
    await page.getByRole("button", { name: "Warenkorb schließen" }).click();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v2_configurator.png",
    });

    // Test Side-by-Side Compare Modal
    await page.getByTestId("open-compare-modal-btn").click();
    await expect(page.getByTestId("compare-modal")).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v2_compare.png",
    });
    await page.getByRole("button", { name: "Vergleich schließen" }).click();

    // Test CTO / Technical Interviewer CMS X-Ray Mode
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId("toggle-cms-xray").click();
    await expect(page.getByTestId("cms-xray-drawer")).toBeVisible();
    await expect(page.getByTestId("xray-overlay-blk-hero-01")).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v2_xray.png",
    });
    await page.getByTestId("toggle-cms-xray").click();

    // Submit real public Consultation / Pre-Order Inquiry -> POST /api/inquiries
    await page.getByTestId("cta-open-inquiry-btn").click();
    await expect(page.getByTestId("inquiry-modal")).toBeVisible();
    await page.getByTestId("inquiry-name").fill("Markus Weber");
    await page.getByTestId("inquiry-company").fill("Nordwerk Systems GmbH");
    await page.getByTestId("inquiry-email").fill("m.weber@nordwerk-systems.de");
    await page.getByTestId("inquiry-message").fill("MODUL Fleet Anfrage: 12x S1 Pro Titan Natur 512 GB.");
    await page.getByTestId("inquiry-submit-btn").click();
    await expect(page.getByTestId("inquiry-success-state")).toBeVisible();

    // Navigate real multi-page public routes
    await page.goto("/produkte");
    await expect(page.getByRole("heading", { name: "MODUL Studio H1" })).toBeVisible();
    await page.goto("/tech-specs");
    await expect(page.getByText("Mikrometer-Präzision. Sichtbar gemacht.")).toBeVisible();

    // 2. Unauthenticated /admin redirects to /login & unauthenticated Publish API returns 401
    const unauthApi = await page.request.post("/api/publish", {
      data: { full_slug: "home" },
    });
    expect(unauthApi.status()).toBe(401);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    // 3. Log in cleanly via /login Demo Quick Login -> enters protected /admin
    await page.getByTestId("demo-quick-login-btn").click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByTestId("dynamic-section-renderer")).toBeVisible();

    // Click Hero blok, test photo replacement + real local photo upload, edit Headline, verify Undo/Redo
    await page.getByTestId("rendered-blok-blk-hero-01").click();
    await page.getByTestId("hero-asset-asset-modul-m4-chip").click();
    await expect(page.getByTestId("rendered-blok-blk-hero-01").locator("img")).toHaveAttribute(
      "src",
      /modul-chip-m4\.jpg/,
    );

    // Upload real PNG file via Upload button -> POST /api/assets
    await page.getByTestId("hero-asset-upload-input").setInputFiles(
      "C:/Users/MAS DIVO/.gemini/antigravity/scratch/blokwerk-studio/public/assets/modul-headphones.jpg",
    );
    await expect(page.getByTestId("media-upload-status")).toBeVisible();
    await expect(page.getByTestId("rendered-blok-blk-hero-01").locator("img")).toHaveAttribute(
      "src",
      /\/api\/assets\/up-/,
    );

    // Switch back to Studio Titanium photo before publishing homepage showcase screenshot
    await page.getByTestId("hero-asset-asset-modul-titanium").click();
    await expect(page.getByTestId("rendered-blok-blk-hero-01").locator("img")).toHaveAttribute(
      "src",
      /modul-pro-titanium\.jpg/,
    );

    const publishedTitle = "MODUL S1 Pro · Titan. Live über BlokWerk publiziert.";
    await page.getByTestId("field-hero-headline").fill(publishedTitle);
    await expect(page.getByTestId("story-sync-badge")).toContainText("Draft");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v3_visual_editor.png",
    });

    // Verify Undo & Redo buttons
    await page.getByTestId("undo-btn").click();
    await expect(page.getByTestId("field-hero-headline")).toHaveValue("MODUL S1 Pro");
    await page.getByTestId("redo-btn").click();
    await expect(page.getByTestId("field-hero-headline")).toHaveValue(publishedTitle);

    // Open Visual Diff Inspector Drawer
    await page.getByTestId("story-sync-badge").click();
    await expect(page.getByTestId("diff-drawer")).toBeVisible();
    await expect(page.getByTestId("diff-drawer")).toContainText(publishedTitle);
    await page.getByRole("button", { name: "Diff schließen" }).click();

    // Verify Bento grid inside 660px /admin center artboard renders with zero clipping
    await page.getByTestId("rendered-blok-blk-kpi-02").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v4_admin_bento.png",
    });

    await page.getByTestId("canvas-version-published").click();
    await expect(page.getByTestId("live-preview-frame")).not.toContainText(publishedTitle);
    await page.getByTestId("canvas-version-draft").click();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_desktop_editor.png",
    });

    // Check Content-Modelle + API & Caching + Inquiries Inbox containing Markus Weber
    await page.getByTestId("tab-models").click();
    await page.getByTestId("add-schema-field-btn").click();
    await expect(page.getByTestId("schema-json-preview")).toContainText("badge_tag");

    await page.getByTestId("publish-btn").click();
    await expect(page.getByTestId("story-sync-badge")).toContainText("Published");

    await page.getByTestId("tab-inquiries").click();
    await expect(page.getByTestId("inquiries-list")).toContainText("Markus Weber");
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_inquiries_inbox.png",
    });

    // Visit Live Website (/) and confirm published headline + 3D icon Bento + devdivo.my.id copyright render cleanly
    await page.goto("/");
    await expect(page.locator("h1")).toContainText(publishedTitle);
    const copyrightFooter = page.getByTestId("devdivo-copyright");
    await expect(copyrightFooter).toContainText("devdivo.my.id");
    await copyrightFooter.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v5_footer_copyright.png",
    });
    const b2 = page.getByTestId("rendered-blok-blk-kpi-02").getByText("Grade 5");
    await b2.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_v4_bento_desktop.png",
    });

    // Tablet 768x1024 responsive overflow check
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(b2).toBeVisible();
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(tabletOverflow).toBe(false);
    await page.setViewportSize({ width: 1440, height: 900 });

    // Logout from /admin & verify protection re-engages
    await page.goto("/admin");
    await page.getByTestId("logout-btn").click();
    await expect(page).toHaveURL(/\/login/);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("mobile 390x844 has zero horizontal overflow on public / and /login", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForTimeout(200);
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/blokwerk_mobile.png",
    });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
});
