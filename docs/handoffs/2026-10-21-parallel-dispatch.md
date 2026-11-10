# Approved parallel dispatch — 2026-10-21

Jirawat approved the joint next-step proposal and explicitly requested reasoned disagreement. B1 accepted. Work below begins; no automatic authorization for later database writes or deployment.

DEV B2a owns src/db/schema.ts, new src/db/schema.test.ts and docs/handoffs/2026-10-21-s08b2a-schema.md. Implement reviewed canonical storage locally, preserve legacy/history, validate metadata/compiled constraints with focused tests, lint/typecheck. No SQL generation or DB access. Pause before B2b. Challenge duplicated SQL business validation and accidental narrowing of canonical values; structural SQL invariants and semantic application validation need distinct responsibilities. Local metadata tests do not prove PostgreSQL constraint enforcement.

DESIGN owns docs/design/2026-10-21-discovery-implementation-spec.md and docs/handoffs/2026-10-21-discovery-design.md. Prepare actionable Home/Explore/Detail copy, canonical field mapping, logo fallback, source panel, responsive/keyboard/state and return-context checks using the accepted images. No new visual overhaul or application edits. Explore primary until recommendation is ready; hide unavailable actions and empty Tools, handle direct URLs honestly. Compare-state verification waits for the real feature. Existing MVP scope is retained.

REVIEW owns central records and reviews evidence before accepting either delivery. Challenge filter complexity, missing authored fields, excessive text, SQL overengineering and false completion claims. Resolve disagreements using source contracts, concrete user journeys and tests rather than forcing consensus. No auth/admin, private environment inspection, DB connection/write, grants, production, commit/push/deploy in this dispatch.

Next checkpoint: review both deliveries; schema goes to forward migration artifact preparation only after review. UI implementation follows the appropriate data/query gates, not static-image approval alone.

## Reviewer progress check — 2026-10-21

Designer delivered discovery implementation spec and handoff. Reviewer inspected canonical fields, source/publication semantics and query/state behavior. Accept core copy/mapping/states/source and logo handling as an implementation baseline. Reviewer requested two corrections: explicit Enter/Search submission only (defer debounce), and no misleading 120-characters claim for a proposed UTF-16 bound. Designer corrected both; source grep confirms the new length-warning copy. Role/Data parser, ordering/count contract and final semantic-token/browser checks remain open before their implementation. No UI runtime evidence is claimed.

DEV remains active on B2a. At inspection schema.ts still had the legacy declaration; schema.test.ts exists in progress. No B2a handoff or final results were available. Reviewer did not run unfinished tests or mark B2a accepted. Reminder sent to cover parents/children, version FKs, stable keys, uniqueness and provenance, with local declaration checks explicitly distinguished from PostgreSQL enforcement. No duplicate task or scope expansion dispatched.

Next: inspect final B2a source and fresh test evidence when delivered, resolve defects within scope, then decide B2b. Previous B1 counts remain historical evidence, not new B2a results. No database access or source edits by reviewer in this progress check.
