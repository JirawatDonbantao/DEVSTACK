# S09-B2a — S06 seed candidate factory

25 October 2026 · DEV complete for independent REVIEW · B2b not started.

Implemented the small production content factory authorized in the [B1 acceptance/B2a dispatch](2026-10-25-s09b1-review.md). This prepares candidate content only; it supplies no ownership, previous baseline, retire/write allowlist or database authorization.

## Changes

- [src/data/reviewed-seed.ts](../../src/data/reviewed-seed.ts): exports only `createReviewedSeedContent(): ReviewedContentBundle`. Each call returns a structuredClone of the existing sampleRubricId, sampleEvidence, sampleTechnologies, sampleCompatibility, sampleStacks and sampleLearningPaths exports, with explicit empty comparisonPresets and relations.
- [src/data/reviewed-seed.test.ts](../../src/data/reviewed-seed.test.ts): five tests for literal expected identity/count/order, source/review/publication/measurement intent, canonical/codec compatibility and nested mutation isolation.
- This handoff is the only documentation addition in B2a. Central records remain REVIEW-owned.

The production factory imports only the four existing S06 source modules and a type-only canonical bundle type. No test fixture, legacy catalog, category labels, codec/validator runtime import, driver, environment, filesystem or SQL execution is added to its import path. Validation and target/write admission remain the consuming boundaries; the factory does not pretend a detached copy is an authorized seed plan.

No metadata is rewritten or inferred. The result retains 12 technologies, 27 sources, 10 compatibility assessments, 3 stacks and 1 path with 8 authored step keys. All existing review/source dates remain 2026-10-15, all parents remain unpublished and all popularity stays unmeasured. Existing scoped unknown/inferred compatibility, rationale, evidence, ordering and step identities remain as authored. Empty groups are explicit because S06 has no authored comparisons or directed relations; legacy edges are not derived to fill them.

The returned bundle is detached from authored exports and from other calls. Tests mutate source subjects, facts, rating rationale, Next.js coverage, compatibility conditions, stack architecture, path-step technology references and the empty relations array, then verify the complete original exports and other/new factory calls remain unchanged.

## Actual verification

| Command | Result |
| --- | --- |
| `npm.cmd run test:run -- src/data/reviewed-seed.test.ts`, tests written before implementation | Expected missing-module failure; exit 1, no collected tests. The production module did not yet exist. |
| `npm.cmd run test:run -- src/data/reviewed-seed.test.ts src/db/content-rows.test.ts src/lib/content-persistence.test.ts src/data/content-validation.test.ts`, after implementation | **100 tests / 4 files passed, exit 0**: 5 factory tests plus 95 codec/canonical regressions. |
| `npm.cmd run typecheck -- --incremental false` | Passed, exit 0. |
| `.\node_modules\.bin\eslint.cmd src/data/reviewed-seed.ts src/data/reviewed-seed.test.ts` | Passed, exit 0. |

Vitest commands used approved outside-sandbox execution because its cache-rename EPERM had already been established in B1; no new sandbox/config workaround was added. The initial missing-module run is recorded as failure, not as executed/passed assertions. No additional failure or retry was needed in B2a.

Expected technology/stack identities, the first source's full metadata, fixed dates/statuses, selection order, all eight authored keys and hour range are literal assertions from the existing S06 records, independent of factory implementation. A full equality check against authored exports and round trip through the accepted codec are supplementary. Tests do not implement the factory via the prior test fixture.

SHA-256 comparison against REVIEW's existing baseline found all **115 protected files unchanged**. Both accepted B1 codec files also match their reviewed hashes. Direct whitespace checks cover the three new owned files, tracked diff check passes and handoff local links resolve. Existing shared-checkout changes were left intact.

No full suite/build/browser run was necessary for this unconnected pure factory under the dispatch. REVIEW's full357 B1 result remains prior-stage evidence, not a DEV full-suite result for B2a. No private environment, driver/DB connection/read/write, seed/migrate CLI, schema/SQL/history/config/dependency/UI edit, grants, Git mutation or deployment occurred.

## Remaining work and checkpoint

This stage establishes production candidate content and copy isolation. It does not establish database ownership, an approved previous baseline, destructive-change permission, inbound-reference safety, transaction behavior, SQL constraints or actual persistence. Those remain B2b/B3/C/S11 according to their separate dispatches; legacy promotion remains deferred.

Pause here as the [B2a dispatch](2026-10-25-s09b1-review.md) requires: “รัน focused package+codec+canonical regressions, typecheck, file lint; ส่งหลักฐานแล้วพักให้ REVIEW”. Do not start the transition planner merely because this factory passes tests.
