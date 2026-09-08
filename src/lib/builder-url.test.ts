import { describe, expect, it } from "vitest";
import { parseBuilderState, serializeBuilderState } from "@/lib/builder-url";

describe("builder URL state", () => {
  it("round-trips selected technologies in a stable order", () => {
    const state = {
      frontend: "nextjs",
      database: "postgresql",
      orm: "drizzle",
      deployment: "vercel",
    };
    const query = serializeBuilderState(state);
    expect(query).toBe("frontend=nextjs&database=postgresql&orm=drizzle&deployment=vercel");
    expect(parseBuilderState(new URLSearchParams(query))).toEqual(state);
  });

  it("ignores unknown roles and unsafe values", () => {
    const state = parseBuilderState(
      new URLSearchParams("frontend=nextjs&unknown=value&database=%3Cscript%3E"),
    );
    expect(state).toEqual({ frontend: "nextjs" });
  });
});
