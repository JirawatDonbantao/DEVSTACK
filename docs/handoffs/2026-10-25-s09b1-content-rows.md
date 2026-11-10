# S09-B1 — Reviewed content column codec

25 October 2026 · DEV complete for independent REVIEW · B2 not started.

Implemented the two-file pure codec from the [B1 dispatch](2026-10-25-s09-review-dispatch.md). Reviewed content maps explicitly to typed schema column values and back through the existing canonical projection/validation. This is local conversion work, not an atomic seed, public reader, migration application or database proof.

## Files and API

- [src/db/content-rows.ts](../../src/db/content-rows.ts): new pure module; exports only `ContentRows`, `encodeContentRows(authored)` and `decodeContentRows(rows)`.
- [src/db/content-rows.test.ts](../../src/db/content-rows.test.ts): new tests with independently authored literal domain/column fixtures and boundary cases.
- This handoff is the only documentation edit in B1. Central records remain REVIEW-owned.

`ContentRows` uses schema property names such as shortDescription, reviewedOn, categorySlug, note, estimatedHoursRange and stepKey. Field types are selected with type-only schema imports; schema/ORM is not imported at runtime. The envelope's rubricId is the expected bundle rubric, not another SQL column/table. Every technology retains a matching rubric_id value.

The decoder accepts typed column rows with already decoded JSON column types; it is not an unknown/raw-driver or network-body parser. A future SQL adapter must construct that boundary deliberately rather than cast arbitrary input. Decode requires the complete canonical reference context needed by the existing restore helper. It does not filter publication, fetch missing references, load a package or supply fallback content.

## Mapping and retained semantics

The encoder calls existing `prepareContentForPersistence` before producing rows, reusing canonical validation and detached copies. Explicit column lists cover all ten content tables: sources, technologies, directed relations, compatibility rules, stack parents/items, comparison parents/items and learning-path parents/steps. The decoder reconstructs the existing typed snapshot and calls `restoreContentFromPersistence` for canonical and cross-record checks. Added guards concern storage conversion: v1, nullable reviewed columns, enum narrowing, review columns and exact numeric decoding. There is no second domain validator.

Categories are shared support data with no authored label/order in ReviewedContentBundle. Technology categorySlug supplies the required keys; approved labels and insert-only support policy remain package/writer work. The codec creates no taxonomy names/order, imports no legacy catalog and never prunes categories.

| Data | Preserved behavior |
| --- | --- |
| Sources and edges | All source metadata, including scope/supports and permitted repeated subjects; directed relation endpoints/kind; compatibility ID, endpoint order, status/critical/basis/date/scope/conditions/evidence and reason↔note. Repeated conditions are retained. |
| Technologies | summary↔shortDescription, facts/evidence, four editorial arrays, role eligibility/covers/language references, eight scores/rationales and rubric. No role inference from category. |
| Stacks, comparisons, paths | All reviewed parent metadata; architecture/required roles/tradeoffs/refs; comparison ordering; path prerequisites/outcomes/fractional editorial hour range/related refs; authored step keys and positions. Shuffled positioned rows restore in authored order. |
| Optional arrays | Omission encodes SQL NULL; NULL decodes to omitted properties; [] stays []. Missing expected column properties reject rather than silently become NULL. Empty eligibleRoles is retained when canonical rules permit it. covers still requires frontend eligibility under the existing validator. |
| Popularity | Unmeasured stays NULL plus context; measured zero encodes "0", MAX_SAFE_INTEGER encodes "9007199254740991". Decode checks complete unsigned decimal spelling and exact BigInt range before Number. Leading zeros/zero-only decimal tails are accepted; signs, exponents, fractional values, unsafe/nonfinite values and whitespace reject. A hidden second count inside popularity_context also rejects. No rounding/global numeric parser. |
| Review/publication/dates | ISO text stays text, including canonical year 0000. Explicit publication intent is retained; source-reviewed does not imply publication. Actual S06 remains unpublished/unmeasured. No facts, ratings, measurement or missing metadata are fabricated. |
| Storage-only fields | Encoder excludes serial step IDs, updatedAt, legacy-only columns and legacyPopularity. Decoder ignores sidecars structurally present on typed rows without mutating them or generating keys. Retention through actual writes remains writer work; an ID-501 decode fixture is not database identity proof. |

Production imports consist of the existing pure projection/enum constants and type-only schema/content types. No runtime environment, driver, connection, filesystem, SQL execution, seed ownership/baseline or CLI integration was added. Production does not import test fixtures. Tests use the S06 fixture only for a supplementary round trip; the literal fixtures are the independent mapping oracle.

## Actual verification and retries

| Command / stage | Actual result |
| --- | --- |
| Initial combined write/test request before user resume | Automatic approval review could not run at the usage limit; no action executed. Both owned source paths were confirmed absent after resume. This was a review-service failure, not a safety rejection. |
| `npm.cmd run test:run -- src/db/content-rows.test.ts`, after first two tests | Sandbox EPERM on runner cache rename; exit 1, no tests executed. |
| Same command, approved retry outside sandbox | Expected initial missing-implementation failure: content-rows module did not exist; exit 1, no collected tests. This is not reported as a passing test run. |
| Same command, after implementation | 2 literal mapping tests passed; exit 0. |
| Same command, after boundary tests | 63 passed / 1 failed of 64; exit 1. The test combined covers=[] with eligibleRoles=[], violating existing frontend eligibility. Corrected the fixture: frontend retains covers=[], and a separate technology with omitted covers exercises empty eligibility. No validator change. |
| `npm.cmd run test:run -- src/db/content-rows.test.ts src/lib/content-persistence.test.ts src/data/content-validation.test.ts`, approved outside-sandbox run after correction/S06 test | **95 tests / 3 files passed, exit 0**: 65 codec tests plus 30 existing canonical persistence/validation tests. |
| `npm.cmd run typecheck -- --incremental false` | Passed, exit 0. No incremental TypeScript cache output requested. |
| `.\node_modules\.bin\eslint.cmd src/db/content-rows.ts src/db/content-rows.test.ts` | Passed, exit 0. |
| First handoff-write/final-check request | Automatic approval review again failed at the usage limit; no action executed. After the user resumed, the handoff was confirmed absent, both source files present, and protected baseline unchanged. Only handoff/check work resumed; successful tests were not needlessly rerun. |

Independent fixtures cover every mapped group: source metadata, both technology variants/all ratings, compatibility, directed relations, stack metadata/selections, a six-step path and ordered comparison items. Neither fixture calls encode/decode/prepare. Full literal equality is asserted independently in both directions; S06 round trip is additional coverage.

Boundary tests cover NULL/omitted/empty; measured 0/MAX and unsafe fractional tails; invalid numeric strings/types; missing/inconsistent rubric/review columns; v0 children/edges; orphan/duplicate/fractional/unsafe/negative positions and invalid/duplicate/missing keys; evidence/publication failures; unresolved compatibility outside a stack; year-0000 text; nested mutation isolation in both directions; and exclusion of writer-owned fields.

No full suite/build was rerun: dispatch requires focused regressions, typecheck and file lint for this unconnected pure module. No seed CLI/help, driver probe, private environment read, real connection/DB read/write, SQL application, schema/migration/history/config/package/UI change, grants, Git mutation or deployment occurred.

## Scope check and remaining gates

SHA-256 comparison against REVIEW's `tmp/s09/protected-before-s09.json` found all **115 protected existing files unchanged**, including after the resumed handoff work. Only the two authorized source files and this handoff were added in B1; existing shared-checkout changes were left intact. Tracked diff whitespace check passed. New owned files were checked directly for whitespace because they are untracked; handoff local links resolve.

Codec tests do not establish PostgreSQL constraints, native driver round trips, concurrency/locking, rollback, unknown COMMIT, retained serial IDs after writes or complete inbound-reference scans. These remain B2/B3/S11 under separate dispatches. Legacy promotion remains deferred; this decoder rejects non-v1 rows rather than adopting or dropping them.

Pause for independent REVIEW source inspection/tests before B2, as required by [dispatch](2026-10-25-s09-review-dispatch.md): “ส่งงานแล้วพักให้ REVIEW อ่าน source และรันทดสอบอิสระ ก่อน B2”. This handoff opens no subsequent implementation slice.
