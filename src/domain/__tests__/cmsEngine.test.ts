import { describe, expect, it } from "vitest";
import {
  buildStoryblokManagementJson,
  calculateStoryDiff,
  cloneStory,
  createTemplateBlok,
  duplicateBlok,
  evaluateSeoAndQualityBudget,
  inquiryPayloadSchema,
  moveBlok,
  removeBlok,
} from "@/domain/cmsEngine";
import { INITIAL_COMPONENT_SCHEMAS, INITIAL_STORIES } from "@/domain/seedData";
import {
  authenticateCredentials,
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth";

describe("cmsEngine Storyblok v2 domain logic", () => {
  it("detects zero diffs for identical draft and published stories, then tracks field & order changes", () => {
    const pub = cloneStory(INITIAL_STORIES.home!);
    const draft = cloneStory(INITIAL_STORIES.home!);

    expect(calculateStoryDiff(draft, pub)).toHaveLength(0);

    const first = draft.content.body[0];
    if (first && first.component === "hero_editorial") {
      first.headline.de = "Geänderte Überschrift im Entwurf";
    }
    draft.content.body = moveBlok(draft.content.body, "blk-kpi-02", "up");

    const diffs = calculateStoryDiff(draft, pub);
    expect(diffs.some((d) => d.fieldPath === "hero_editorial.headline")).toBe(true);
    expect(diffs.some((d) => d.changeType === "reordered")).toBe(true);
  });

  it("reorders, duplicates, and removes bloks without dropping invariant root count", () => {
    const body = [...INITIAL_STORIES.home!.content.body];
    const reordered = moveBlok(body, body[0]!._uid, "down");
    expect(reordered[1]!._uid).toBe(body[0]!._uid);

    const duped = duplicateBlok(reordered, reordered[0]!._uid, "x1");
    expect(duped.length).toBe(body.length + 1);
    expect(duped[1]!._uid.endsWith("-copy-x1")).toBe(true);

    const removed = removeBlok(duped, duped[1]!._uid);
    expect(removed.length).toBe(body.length);

    // Refuses to delete last remaining blok
    const single = [createTemplateBlok("cta_banner", "only-one")];
    expect(removeBlok(single, "only-one")).toHaveLength(1);
  });

  it("evaluates SEO H1 rule, alt-text coverage, and payload budget accurately", () => {
    const home = cloneStory(INITIAL_STORIES.home!);
    const cleanAudit = evaluateSeoAndQualityBudget(home, "de");
    expect(cleanAudit.singleH1Valid).toBe(true);
    expect(cleanAudit.missingAltCount).toBe(0);
    expect(cleanAudit.lighthouseReadinessScore).toBeGreaterThanOrEqual(95);

    // Adding a second visible hero drops singleH1Valid
    home.content.body.push(createTemplateBlok("hero_editorial", "extra-hero"));
    const duplicateH1Audit = evaluateSeoAndQualityBudget(home, "de");
    expect(duplicateH1Audit.singleH1Valid).toBe(false);
    expect(duplicateH1Audit.h1Count).toBe(2);
  });

  it("serializes Storyblok Management API schema JSON cleanly", () => {
    const mgmt = buildStoryblokManagementJson(INITIAL_COMPONENT_SCHEMAS[0]!);
    expect(mgmt).toHaveProperty("component");
    const comp = mgmt.component as { name: string; schema: Record<string, unknown> };
    expect(comp.name).toBe("hero_editorial");
    expect(comp.schema).toHaveProperty("headline");
  });

  it("signs and verifies HMAC admin session tokens and validates public inquiry payloads", async () => {
    expect(authenticateCredentials("admin@kronwerk.de", "wrong-pass")).toBeNull();
    const validUser = authenticateCredentials("admin@kronwerk.de", "BlokWerk!2026");
    expect(validUser?.role).toBe("admin");

    const token = await createSessionToken(validUser!);
    const verified = await verifySessionToken(token);
    expect(verified?.email).toBe("admin@kronwerk.de");
    expect(await verifySessionToken(`${token}tampered`)).toBeNull();

    const okInquiry = inquiryPayloadSchema.safeParse({
      name: "Anna Becker",
      email: "anna@beispiel.de",
      message: "Interesse an Bestandsstudie Berlin.",
    });
    expect(okInquiry.success).toBe(true);
  });
});
