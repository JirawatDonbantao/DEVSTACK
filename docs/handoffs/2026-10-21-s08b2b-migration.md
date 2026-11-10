# S08-B2b — Offline forward migration artifacts

2026-10-21 (Asia/Bangkok). Ready for reviewer inspection; **pause before B3**. SQL below is an unapplied artifact. No database connection or SQL execution was used to validate it.

## Owned files and result

- [drizzle.offline.config.ts](../../drizzle.offline.config.ts): type-only Config import and a literal local schema/out/dialect/strict configuration. No runtime imports, environment loader, credentials or side effects.
- [migration-contract.test.ts](../../src/db/migration-contract.test.ts): eight local contract tests, including mutation checks for all nine version-FK dependencies.
- [0001_reviewed_content_v1.sql](../../drizzle/0001_reviewed_content_v1.sql): generated once, then manually ordered and supplemented with the legacy transition.
- [0001_snapshot.json](../../drizzle/meta/0001_snapshot.json): generated schema snapshot; unchanged after generation.
- [_journal.json](../../drizzle/meta/_journal.json): append entry 1 only; entry 0 unchanged.
- This handoff.

Root accepted B2a in [review checkpoint](2026-10-21-s08b2a-review.md) and dispatched these six files. No schema/schema-test/0000/client/environment/package/UI/central-record changes were made. There are no additional helper/guard source files.

Artifacts declare the same 11 tables as B2a. The forward SQL has 144 breakpoint chunks: 6 legacy UPDATEs, 9 old FK drops/replacements, 9 new version FKs, 4 composite unique constraints and 15 new indexes, plus column/table/CHECK changes. The two retained single-column FKs and three existing indexes are preserved.

## Actual CLI execution and its limits

Installed Kit is 0.31.10. Read its generate/config/snapshot/write paths and local security records before generation. The generate handler calls prepareAndMigratePg, whose inspected implementation computes local snapshot diffs and writes artifacts; that name does not mean a DB migration was applied. Existing drizzle.config.ts calls the environment loader and was not used or edited.

An initial help invocation, node node_modules/drizzle-kit/bin.cjs generate --help, exited 0 and showed support for --config/--name/index prefix. **It ran before the CLI-wide dotenv side effect was identified.** Installed bin.cjs around lines 91604–91613 executes bundled dotenv.config at module initialization, before command dispatch. Source establishes a potential environment-file read attempt even for help; this invocation had no guard/counters, so I cannot establish retrospectively whether a private file existed or was loaded. No env values were printed, and no env file was opened afterward to investigate. Do not describe the entire slice as proven zero private-env access.

The B0 recommendation to run the plain npm db:generate command with an offline config was therefore insufficient: a pure config does not disable bundled CLI dotenv. Before the single generate invocation I installed an in-memory bootstrap, passed through stdin to node, before requiring Kit:

1. Wrapped fs sync/callback read/open/stat/access/realpath/stream APIs and promises read/open/stat/access/realpath. Paths whose basename matches /^\.env(?:$|[.-])/i are rejected before the original filesystem call with a fixed ENOENT error. URL paths are converted before the check.
2. Blocked external dotenv and dotenv/* module loads through Module._load. Bundled dotenv is internal, so its read is separately caught by the filesystem wrappers. Cleared DOTENV_KEY/debug/override/encoding options and redirected DOTENV_CONFIG_PATH to the synthetic .env.offline-blocked path, which the guard rejects. This changes only the disposable node process environment; no env file was moved, renamed or read.
3. Blocked net.connect/createConnection/Socket.connect, tls.connect, http/https request/get/createServer, dns lookup/resolve, fetch and WebSocket before loading Kit.
4. Smoked sync/promise filesystem guards, external dotenv import and net.connect with synthetic inputs. Only after those passed did the bootstrap set argv to generate --config=drizzle.offline.config.ts --name=reviewed_content_v1 and require the installed bin.cjs.
5. Captured hashes of 0000 SQL/snapshot and the accepted schema pair, and journal entry 0, before generation; compared them again at process exit.

Actual outputs, with no secret/path payload logging:

```json
{"phase":"synthetic smoke before requiring Kit","privateReadsBlocked":2,"dotenvImportsBlocked":1,"networkBlocked":1,"privateFileContentsRead":0}
{"phase":"offline generate exit","privateReadsBlocked":1,"dotenvImportsBlocked":0,"networkBlocked":1,"protectedFilesPreserved":true,"journalEntry0Preserved":true,"expectedArtifactsPresent":false}
```

Kit printed its 11-table inventory and successful output path drizzle/0001_reviewed_content_v1.sql. **Bootstrap exit was 1**, because its final success predicate also required zero blocked connection attempts. expectedArtifactsPresent=false is that combined predicate's unfortunate label, not evidence of missing files: subsequent independent inspection found the correctly named SQL, snapshot and journal entry. No rename was needed, and generation was not repeated to obtain a cleaner status.

The single blocked connection attempt's runtime origin was not logged, so it remains unverified. Installed bin.cjs lines 14846–14876 contain the bundled tsx parent IPC client: module initialization immediately calls createConnection(getPipePath(process.ppid)), with errors suppressed. This is a concrete source-based explanation consistent with the counter; **it is an inference, not a runtime attribution**. The counter covers IPC/socket attempts as well as network requests; it is not a DB-connection counter. It was blocked before the wrapped connection function ran. No database client was called by the inspected local generate path.

These are process-local guards for the inspected trusted config/schema/toolchain, not a universal OS sandbox for arbitrary malicious code or child processes. The schema's runtime imports are canonical constants; type imports are erased. Config and schema loading use the inspected bundled tsx register path, not the dormant old esm-loader path. Trusted esbuild transforms may start a compiler service; no serve mode, untrusted config, dependency override/install or CI execution was introduced.

## Advisory review

Read SEC-M0-01/02 and their installed-chain evidence. Old @esbuild-kit/core-utils still carries esbuild 0.18.20; its inspected code calls transform/transformSync and contains no serve invocation. Rechecked the [official esbuild advisory](https://github.com/evanw/esbuild/security/advisories/GHSA-67mh-4wv8-2f99): affected <=0.24.2, patched >=0.25.0, involving the development server's CORS behavior. This does not make the installed dependency chain patched or close SEC-M0-02. No fresh npm audit or upstream replacement/version certification is claimed.

SEC-M0-01 remains the tracked lint/glob risk, with trusted repository patterns only. No dependency or central risk-register changes were made. The earlier production0/dev9 audit figures are historical, not a new audit result for this slice.

## Manual SQL changes after generation

Raw generated SQL had no archive/quarantine UPDATEs and placed composite version FKs **before** their referenced new unique constraints. It also changed popularity's type before preserving the legacy ordinal. It was not acceptable to apply as generated.

Final sequence:

1. Add all new columns with exactly their declared nullable/default shapes. content_version defaults to 0; new parent published fields default false. No facts, dates, keys, sources or other reviewed payload is backfilled.
2. Copy old integer popularity into legacy_popularity for version 0 while its old type/default/nullability still exist. Drop the old default/NOT NULL, clear version-0 popularity to NULL, then change it to unconstrained numeric. The archived ordinal is preserved, not reinterpreted as a measurement.
3. Explicitly unpublish all four version-0 parent tables, then relax the declared legacy-only requirements/defaults and set technology publication's default false.
4. Create content_sources; replace only the nine FK constraint names taken from 0000. This is a structural FK replacement, not a table/row/column drop. Keep category and legacy step technology FKs.
5. Create the four referenced composite unique constraints, then reviewed CHECKs, then new version FKs, then indexes. Version columns exist on both endpoints before each new FK. Partial v1 uniqueness does not clean or reject legacy duplicate positions/reversed pairs.

Retained all existing columns, primary keys, rows and serial step IDs. No DELETE/TRUNCATE/DROP TABLE/DROP COLUMN/sequence reset/renaming/generated step keys. The only six UPDATEs are archive, clear and four unpublication statements, all explicitly restricted to version 0. The canonical required payload and empty/omitted semantics remain B2a's accepted definitions.

The migration contains no BEGIN/COMMIT/ROLLBACK: the reviewed B3 runner must place **all pending DDL/backfills/journal updates in one transaction**, with writers stopped and expected public schema/search path. Do not apply chunks individually or use the disabled HTTP migrator. Existing parent PKs still allow only one version per slug; this migration quarantines the graph and does not promote parents outside their owned relational graph.

No automatic down migration is provided: scope is forward-only history plus the future transactional recovery protocol. Reverting application code cannot safely restore old publication flags or erase reviewed content later. B3/S11 must prove rollback-before-commit and unknown-commit reconciliation. No CONCURRENTLY indexes were added because those conflict with the proposed single transaction; DDL lock/maintenance impact remains to assess before any apply.

## Tests and actual results

Initial RED: six migration-contract tests failed before config/artifacts existed. After generation, two passed and four failed: missing archive/quarantine plus two test expectations needing installed-format corrections (index expressions omit table qualifiers; CREATE TABLE carries its CHECK inline). Corrected those expectations without changing schema semantics. Then manually added/ordered the transition; six tests passed.

Expanded to eight tests covering:

- Pure config evaluation with import/env/network boundaries blocked, plus type-only import AST checks.
- Frozen 0000 SQL/snapshot hashes, exact entry 0, one appended entry/name, snapshot lineage and two-SQL-file inventory.
- Every table's snapshot columns/types/defaults/nullability, PKs, CHECK expressions, FKs/actions, unique constraints and indexes/partial predicates compared with the accepted Drizzle declarations.
- Exact added-column clauses, legacy default/NOT NULL relaxation, every CHECK expression, FK endpoints/actions and new index clauses in SQL.
- Archive-before-nullability/clear/type conversion; all four quarantine UPDATEs before new FK/CHECK guards; exactly nine inspected FK drops; no fake payload/row or identity reset.
- Mutation copies removing archive/quarantine/column creation, adding an early guard or destructive statement. For **each of nine version FKs**, moving it before referenced unique dependencies or moving its referenced version column after the FK must fail. No artifact file is mutated by these cases.

| Final command | Result |
| --- | --- |
| npm.cmd run test:run -- src/db/migration-contract.test.ts src/db/schema.test.ts | 35 passed, 2 files |
| npm.cmd run test:run | 248 passed, 26 files, no skipped tests |
| npm.cmd run typecheck | Passed |
| npm.cmd run lint | Passed |
| git -c core.safecrlf=false diff --check | Passed; owned-file whitespace and local links also passed at closeout |

This is bounded, trusted-artifact static verification, not a general SQL parser/security scanner and not PostgreSQL execution. It cannot prove constraint acceptance/rejection, data preservation, actual lock duration, numeric/JSON round trips, server-version compatibility, transactional rollback or migration journal atomicity.

## Integrity and remaining gates

Protected hashes match the pre-generation values:

| File | SHA256 |
| --- | --- |
| 0000 SQL | 01fb865977f5277634dc8b447e6e224590cfcbe1da9d5ca3b63d8185815fdd99 |
| 0000 snapshot | 36cc190eb35e1f810da04e22ff5a9f5208de12ad11533046025f68ef7c5ae7ea |
| schema.ts | d81bd33749e894a2fc6f9726b634113bc7d914ba74038ed993c7959899863866 |
| schema.test.ts | f914bb03fcfbd58af079dc1c8db973f48ab72bafa5d7d76a6c00683549aae9eb |

Final SQL SHA256: 5aece84265590b75927a013dceae803b8891edc3daee67b1972ccfb0521efdca. Snapshot SHA256: 93045958b3c923035a02bf1afcc895179ce7f2c43c7053133799b136bed3010e. Snapshot id c1edd751-5cfc-441c-a606-d43de719c75b points to original 47760df7-9a11-43f5-83de-19ea8c947362. Journal entry 1 has idx=1, tag=0001_reviewed_content_v1, when=1792587994974 and breakpoints=true; the timestamp is generated metadata, not an application-date reinterpretation.

B3 runner implementation remains pending. S09 must validate payload immediately before atomic writes and handle graph promotion/cleanup explicitly. S10 typed numeric-string/canonical reader remains pending. S11 must verify fresh and 0000 legacy paths, dirty legacy failure without deletion/adoption, SQL constraints and numeric boundaries, migration failure before/after journal writes, concurrency and unknown COMMIT recovery on confirmed isolated development targets.

No database read/connection, migration application, seed/check/readiness/grants, production, Git mutation/commit/push or deployment was performed. The unguarded help env uncertainty above is retained as a limitation. SEC-DB-02, the other security gates and actual DB proof remain open. Pause before B3; root owns central updates.
