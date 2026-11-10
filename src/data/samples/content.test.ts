import { describe, expect, it } from "vitest";
import { sampleTechnologies } from "./technologies";
import { sampleEvidence } from "./sources";
import { sampleCompatibility } from "./compatibility";
import { sampleStacks, sampleLearningPaths } from "./stacks-and-path";
import { validateSampleContent } from "./validation";
import { importStackSelections } from "@/lib/stack-roles";
import { restoreBuilderState, serializeBuilderState } from "@/lib/builder-url";

function bundle() {
  return { technologies: structuredClone([...sampleTechnologies]), sources: structuredClone([...sampleEvidence]), compatibility: structuredClone([...sampleCompatibility]), stacks: structuredClone([...sampleStacks]), learningPaths: structuredClone([...sampleLearningPaths]) };
}

describe("S06 stack/compatibility/path graph boundary", () => {
  it("accepts the complete reviewed snapshot with three stacks and one eight-step path", () => {
    expect(sampleTechnologies).toHaveLength(12);
    expect(sampleStacks).toHaveLength(3);
    expect(sampleLearningPaths).toHaveLength(1);
    expect(sampleLearningPaths[0].steps).toHaveLength(8);
    expect(validateSampleContent(bundle())).toEqual([]);
  });
  it.each([null, {}, { technologies: [] }])("reports malformed bundle shape without throwing", (input) => {
    expect(validateSampleContent(input).length).toBeGreaterThan(0);
  });
  it("rejects missing critical pairs and unknown critical pairs on a supplied stack", () => {
    const missing = bundle();
    missing.stacks[0] = { ...missing.stacks[0], compatibilityRefs: [] };
    expect(validateSampleContent(missing).some((issue) => issue.includes("Missing critical pair"))).toBe(true);
    const unknown = bundle();
    unknown.compatibility = unknown.compatibility.map((pair) => pair.id === "python-fastapi" ? { ...pair, status: "unknown", basis: "unresolved" } : pair);
    expect(validateSampleContent(unknown).some((issue) => issue.includes("Unresolved critical pair"))).toBe(true);
  });
  it("rejects false critical flags, unsupported evidence, duplicate pair IDs and invalid status", () => {
    const invalid = bundle();
    invalid.compatibility = invalid.compatibility.map((pair) => pair.id === "typescript-nextjs" ? { ...pair, critical: false, evidenceRefs: ["fixture-not-evidence"] } : pair);
    expect(validateSampleContent(invalid).some((issue) => issue.includes("critical pair"))).toBe(true);
    expect(validateSampleContent(invalid)).toContain("Unresolved evidence: fixture-not-evidence");
    expect(validateSampleContent({ ...bundle(), compatibility: [...sampleCompatibility, sampleCompatibility[0]] }).some((issue) => issue.includes("Duplicate"))).toBe(true);
    expect(validateSampleContent({ ...bundle(), compatibility: [{ ...sampleCompatibility[0], status: "green" }] }).some((issue) => issue.includes("compatibility status"))).toBe(true);
  });
  it("rejects unknown stack relations, role loss and architecture mismatch", () => {
    const invalid = bundle();
    invalid.stacks[1] = { ...invalid.stacks[1], relatedPathSlugs: ["missing"], selections: [{ role: "language", technologySlug: "python" }], architecture: { ...invalid.stacks[1].architecture, kind: "integrated" } };
    const issues = validateSampleContent(invalid);
    expect(issues.some((issue) => issue.includes("Unknown path"))).toBe(true);
    expect(issues.some((issue) => issue.includes("Missing required role"))).toBe(true);
    expect(issues.some((issue) => issue.includes("Architecture"))).toBe(true);
  });
  it("preserves each sample's exact explicit roles through strict URL restore", () => {
    for (const stack of sampleStacks) {
      const imported = importStackSelections(stack.selections, sampleTechnologies);
      expect(imported.issues).toEqual([]);
      expect(restoreBuilderState(serializeBuilderState(imported.state), sampleTechnologies)).toEqual(imported);
    }
  });
  it("rejects duplicate step keys, missing reading and unknown path relations", () => {
    const invalid = bundle();
    const path = invalid.learningPaths[0];
    invalid.learningPaths[0] = { ...path, relatedStackSlugs: ["missing-stack"], steps: path.steps.map((step, index) => index === 1 ? { ...step, key: path.steps[0].key, evidenceRefs: ["missing-reading"], technologySlugs: ["missing-tool"] } : step) };
    const issues = validateSampleContent(invalid);
    expect(issues.some((issue) => issue.includes("Duplicate step key"))).toBe(true);
    expect(issues).toContain("Unresolved evidence: missing-reading");
    expect(issues.some((issue) => issue.includes("Unknown stack"))).toBe(true);
    expect(issues.some((issue) => issue.includes("Unknown technology"))).toBe(true);
  });
  it("requires meaningful step bounds, prerequisites, outcomes and honest time estimates", () => {
    const invalid = bundle();
    invalid.learningPaths[0] = { ...invalid.learningPaths[0], prerequisites: [], outcomes: [], estimatedHours: { minimum: NaN, maximum: -1, basis: "editorial-estimate" }, steps: [] };
    const issues = validateSampleContent(invalid);
    expect(issues).toContain("Learning path needs six to ten steps");
    expect(issues).toContain("Missing path prerequisites/outcomes");
    expect(issues).toContain("Invalid editorial duration");
  });
  it("keeps unknown FastAPI/SQLAlchemy as a reviewed gap outside the example stacks", () => {
    expect(sampleCompatibility.find((pair) => pair.id === "fastapi-sqlalchemy")?.status).toBe("unknown");
    expect(sampleStacks.every((stack) => !stack.compatibilityRefs.includes("fastapi-sqlalchemy"))).toBe(true);
  });
  it("reports hostile nested JSON fields without coercing objects to strings", () => {
    const content = bundle();
    for (const invalid of [
      { ...content, compatibility: [{ ...sampleCompatibility[0], leftSlug: { toString: null } }] },
      { ...content, compatibility: [{ ...sampleCompatibility[0], basis: { toString: null } }] },
      { ...content, stacks: [{ ...sampleStacks[0], architecture: { languageRole: { toString: null } } }] },
      { ...content, stacks: [{ ...sampleStacks[0], slug: { toString: null }, relatedPathSlugs: ["python-api-foundations"] }] },
    ]) {
      expect(() => validateSampleContent(invalid)).not.toThrow();
      expect(validateSampleContent(invalid).length).toBeGreaterThan(0);
    }
  });
});
