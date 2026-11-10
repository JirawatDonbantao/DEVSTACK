// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { learningPaths, stackTemplates, technologies } from "@/data/catalog";

const boundary = vi.hoisted(() => ({
  hasDatabase: vi.fn<() => boolean>(),
  getDatabase: vi.fn(() => { throw new Error("Forbidden database factory call in reader test"); }),
}));

vi.mock("@/db/client", () => boundary);
// Never load private configuration or drivers, even during a failing regression.
vi.mock("@/db/environment", () => { throw new Error("Forbidden real environment module in reader test"); });
vi.mock("@next/env", () => { throw new Error("Forbidden real environment loader in reader test"); });
vi.mock("@neondatabase/serverless", () => { throw new Error("Forbidden real driver in reader test"); });

import * as queries from "./queries";

const readers = [
  { name: "listTechnologies", read: () => queries.listTechnologies(), preview: technologies },
  { name: "getTechnologyBySlug", read: () => queries.getTechnologyBySlug(technologies[0].slug), preview: technologies[0] },
  { name: "listStackTemplates", read: () => queries.listStackTemplates(), preview: stackTemplates },
  { name: "getStackBySlug", read: () => queries.getStackBySlug(stackTemplates[0].slug), preview: stackTemplates[0] },
  { name: "listLearningPaths", read: () => queries.listLearningPaths(), preview: learningPaths },
  { name: "getLearningPathBySlug", read: () => queries.getLearningPathBySlug(learningPaths[0].slug), preview: learningPaths[0] },
];
const missingReaders = [
  { name: "missing technology", read: () => queries.getTechnologyBySlug("not-a-catalog-entry") },
  { name: "missing stack", read: () => queries.getStackBySlug("not-a-catalog-entry") },
  { name: "missing path", read: () => queries.getLearningPathBySlug("not-a-catalog-entry") },
];

beforeEach(() => {
  boundary.hasDatabase.mockReset().mockReturnValue(false);
  boundary.getDatabase.mockClear();
});

describe("legacy reader admission", () => {
  it.each([...readers, ...missingReaders])("$name rejects configured DB access before creating a client", async ({ read }) => {
    boundary.hasDatabase.mockReturnValue(true);

    await expect(read()).rejects.toThrow("Database catalog reads are disabled until the reviewed-content reader is ready in S10.");
    expect(boundary.getDatabase).not.toHaveBeenCalled();
  });

  it.each(readers)("$name preserves the no-env legacy preview", async ({ read, preview }) => {
    const result = await read();

    expect(result === preview).toBe(true);
    expect(boundary.getDatabase).not.toHaveBeenCalled();
  });

  it.each(missingReaders)("$name remains null only in the no-env preview", async ({ read }) => {
    await expect(read()).resolves.toBeNull();
    expect(boundary.getDatabase).not.toHaveBeenCalled();
  });

  it.each(readers)("$name propagates boundary failures without returning preview data", async ({ read }) => {
    const failure = new Error("TEST_ONLY_ENVIRONMENT_BOUNDARY_FAILURE");
    boundary.hasDatabase.mockImplementation(() => { throw failure; });

    await expect(read()).rejects.toBe(failure);
    expect(boundary.getDatabase).not.toHaveBeenCalled();
  });
});
