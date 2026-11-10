# DESIGN handoff — discovery increment

21 October 2026 · Ready for REVIEW · Documentation only

Delivered [Home → Explore → Detail implementation spec](../design/2026-10-21-discovery-implementation-spec.md) under the [approved parallel dispatch](2026-10-21-parallel-dispatch.md). The existing 47-image set remains the visual baseline. This is a specification delivery, not UI implementation or full-MVP acceptance.

## Specified decisions

- Explore is the temporary primary CTA. Hide unready Recommend/Compare/Builder and other unavailable actions; hide Tools if empty. Recognized direct routes show unavailable + Explore; About/footer remain available.
- Exact Home/Explore/state copy and data-bound Detail copy; no hard-coded 12-tool count or mockup tool descriptions on public pages. Home steps explain the working discovery journey.
- Field mapping uses ReviewedTechnology, StackTechnology and ContentSource. `capabilityLabels` is not a canonical property: role labels derive from authored eligibility/coverage through a shared presentation mapping. No invented license/tags/use-case/long-description fields.
- Source panel distinguishes facts, editorial guidance, record review date and source review date. Visible scope/limitations plus compact citations avoid a wall of reference text. Source resolution errors are failures, not “no sources”.
- Separate loading, empty published catalog, no search matches, not found, query failure/retry and unavailable feature. Restore same-tab list query/filter/scroll/focus. Compare-state proof waits for its actual implementation.
- Logo registry fallback retains name and tile footprint. Palette/font measurements point to the existing drawing source; proposed system-font implementation avoids a new dependency.

## Concrete defaults submitted for acceptance

1. Text search + one Role selector (8 canonical roles plus explicit Data group); A–Z only. Do not require all category/difficulty/use-case filters to ship this increment, and do not call S13 complete.
2. Shared q/role/group/sort normalization in spec section 5: proposed 120 UTF-16-code-unit q bound, mapped-role search, role OR authored coverage, Data as database/ORM group, invalid/repeated-input feedback, deterministic name/slug order and history rules. These need joint S10/S13 acceptance; the exact bound and any input `maxlength` need DEV agreement before parser implementation. No DEV agreement is asserted here.
3. Source references in one disclosure, with fact-citation access and visible limitations. Replace unavailable mockup CTAs and omit sample-specific stack/setup panels rather than inventing relationships.
4. Artifact palette with local system font and existing system theme preference, followed by browser verification of reflow/interactive colors. Current green runtime palette is a real mismatch; this handoff does not modify it.

## Conflicts REVIEW must resolve

- Accept the limited filter increment while retaining the full original discovery scope. Difficulty/category exist; use-case taxonomy is missing. Those are different reasons for deferral.
- Confirm q parsing/collation/count semantics and role mapping with DEV before UI/query work. Matching count alone cannot distinguish an empty public catalog from zero search matches.
- Accept the temporary Home illustration/steps and Detail/source layout differences from static images, including official documentation as Detail's primary action.
- Accept font strategy and scope a later semantic-token/interaction review. No new image batch is necessary for B2a schema work.

## Coordinator review corrections

Core copy/field mapping, states, sources/logo and Explore CTA are accepted as the implementation baseline; UI work has not started. Text search is now locked to Enter/Search submission for this increment. Typing causes no requests/history changes; debounce is deferred unless future evidence justifies it. Over-limit copy is `Search is too long. Shorten it and try again.` Input remains intact, with no truncation or misleading user-perceived character count. Role/Data semantics remain subject to the shared contract, and deferring category/difficulty/use-case filters does not complete S13. This correction changes only these two documents; source-panel and font proposals are unchanged.

## Evidence and boundaries

Read the approved dispatch/alignment, prior behavior handoff, canonical types, persistence contract, sample publication policy, drawing source and current CSS. Inspected the existing mobile Detail image to confirm the Compare/sample-stack/source-layout gaps. Checked this delivery's local Markdown link targets and whitespace after writing. No application, browser, build, SQL or accessibility tests were run for this documentation-only change; acceptance checkboxes are future implementation checks, not passing test claims.

Only new files owned/written by DESIGN:

- `docs/design/2026-10-21-discovery-implementation-spec.md`
- `docs/handoffs/2026-10-21-discovery-design.md`

No app/DB/environment/dependency/image/Figma/runtime-token/central-record changes, no Git mutation or deployment. B2a proceeds independently under DEV ownership. DESIGN pauses here for coordinator review; this handoff does not dispatch UI work.
