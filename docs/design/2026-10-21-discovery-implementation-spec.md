# DEVSTACK — discovery implementation spec

21 October 2026 · DESIGN delivery for coordinator review · Home → Explore → Technology detail

Authority: [approved dispatch](../handoffs/2026-10-21-parallel-dispatch.md), [accepted alignment](../handoffs/2026-10-19-design-system-alignment.md), [behavior handoff](2026-10-19-behavior-handoff.md). This document refines the first increment; it does not approve implementation, publish content, change canonical types, or complete the full MVP. **Locked** means accepted constraint; **Default proposal** means a concrete recommendation for REVIEW/DEV to accept before the relevant implementation.

## 1. Scope and visual references

- **Locked:** use the existing [47-screen package](mockups-v2/README.md). References: [Home desktop](mockups-v2/home-desktop-dark.png), [Home mobile](mockups-v2/home-mobile-dark.png), [Explore desktop](mockups-v2/explore-desktop-dark.png), [Explore mobile](mockups-v2/explore-mobile-dark.png), [Detail desktop](mockups-v2/technology-detail-desktop-dark.png), [Detail mobile](mockups-v2/technology-detail-mobile-dark.png), [state sheet](mockups-v2/states-1-mobile-dark.png). No new frames are required to unblock backend work.
- **Locked:** `/`, `/technologies`, `/technologies/[slug]`; public content comes from the reviewed, published reader after the appropriate data/query gates. Source-reviewed samples are still unpublished. Never copy the mockup's 12 examples into the public catalog or turn a query failure into a fixture fallback.
- **Locked:** `Explore tools` is the initial Home primary. Hide Recommend/Compare/Builder and all other actions whose destination is not functional; hide Tools when it has no available children. Keep About/footer on all sizes, including unavailable/error pages. Reintroduce full-design actions when those features work.
- **Locked:** direct visits to recognized but unready routes show an unavailable state with Explore. Unknown routes and missing tool records remain Not found. No automatic redirect that conceals why a saved link stopped working.
- **Default proposal:** English interface copy, matching the approved images. Keep the name → role → summary hierarchy. Product discussion being Thai does not itself authorize a new localization system.

## 2. Copy and actions

Quoted text below is intended interface copy. Braced values are canonical data, not literal sample content. Preserve authored wording in tool content; do not substitute the drawing script's shorter tool descriptions.

| Block | Copy / content | Action and behavior |
|---|---|---|
| Shared header | `DEVSTACK`, `Explore`, `Theme`; mobile `Open menu` / `Close menu` | Brand → `/`; Explore → `/technologies`. Show only available destinations. Do not repeat an extra primary Explore button beside the same header link. |
| Home hero | `Choose your project’s tools.` / `Know what each tool does. Understand its strengths and trade-offs.` | **Primary:** `Explore tools` → `/technologies`. Remove the redundant secondary Explore link when it becomes primary. |
| Home illustration | `How tools connect` / `Browser UI → HTTP API → Data storage` | Static, generic role diagram in the existing illustration area. Caption: `A conceptual flow. The tools and setup depend on your project.` No implied ready-to-use stack or unreviewed brand pairing. |
| Home steps heading | `Understand before you choose` | Existing three-step layout retained. |
| Step 01 | `Explore tools` / `Browse by name or the job they do.` | Explanatory text, not another competing button. |
| Step 02 | `Read the details` / `See strengths, trade-offs and limitations.` | Explanatory text. |
| Step 03 | `Check the sources` / `Read the references behind the facts.` | Explanatory text. |
| Explore heading | `Find the right tool` / `Browse tools by the job they do.` | Primary task is opening a tool. Do not hard-code `12 example tools`. |
| Search | Visible label `Search tools`; placeholder `Name, role or keyword`; submit `Search`; clear `Clear search` | Search only the fields in section 5. Placeholder is not the accessible label. |
| Filters and count | Label `Role`; initial `All roles`; `Clear filters`; `Sorted A–Z`; `{n} tools` or `1 tool` | One selector; show Clear filters only when a role/group is active. Count is the actual matching published count. No sort dropdown with one choice. |
| Tool card/list row | `{name}`, mapped role labels, `{summary}` | Tool name is the link to `/technologies/{slug}`; use one link per card with no nested buttons. No Compare checkbox, Save or Add action while unavailable. |
| Detail return | `Back to results` when an origin exists; otherwise `Explore tools` | Restore recorded list context; cold entry goes to `/technologies`. |
| Detail identity | `{name}`, `{summary}`, mapped roles; optional `Languages: {resolved names}` | **Primary:** `Read {name} documentation` → validated `documentation`. Secondary `Visit website` only when its destination differs. |
| Detail facts | `What it does` → `facts[].text`; `Scope` → `scope` | Fact citations lead to the corresponding source entry. Scope remains visible, never hidden behind the source disclosure. |
| Detail editorial | `Good fit` → `bestFor`; `Less suitable for` → `notIdealFor`; `Strengths` → `strengths`; `Trade-offs` → `weaknesses` | Small label `Editorial guidance` groups these blocks. Omit an empty section; do not duplicate summary as fabricated detail. |
| Detail sources | `Sources ({n})`; `Content checked {date}` | Sources disclosure and linked fact citations as specified below. Date from the technology record, not current date. |
| Footer | `DEVSTACK / Understand before you choose.` / `About` | About → `/about` on all page states and viewport sizes. |
| Known unready feature | `{feature} isn’t available yet.` / `You can explore tools and read their details.` | `Explore tools` → `/technologies`. No working-feature claim or delivery date. |

The illustration/steps copy is a deliberate first-increment change: the original Home promises questionnaire and Builder interactions that are not available. Detail's `Compare with Next.js`, `Add to Builder`, `In this example stack` and inferred setup notice are not generic tool fields. Omit those blocks in this increment; keep genuinely authored scope and limitations visible. Later relationship panels require their own reviewed relation/compatibility data, not a category-based guess.

## 3. Field mapping and missing-data rules

Authority: [ReviewedTechnology / ContentSource](../../src/types/content.ts), [StackTechnology](../../src/types/domain.ts), [persistence contract](../contracts/content-persistence-v1.md). DTO names/storage columns are DEV's adapter responsibility; the UI consumes canonical meaning.

| UI field | Canonical source | Rule |
|---|---|---|
| Identity/link | `slug`, `name` | Stable slug; never title/index identity. Name always visible. Required invalid/missing data is a reader/content failure, not an anonymous card. |
| Summary | `summary` | Full authored summary on detail; cards wrap naturally. No legacy `shortDescription` fallback. |
| Role labels/search capabilities | `eligibleRoles` plus optional `covers` | Dedupe in canonical role order; labels from section 5. There is **no `capabilityLabels` property**. Mapping is frontend/shared query presentation configuration, not a schema field. |
| Category | `category` | Authored classification, separate from role/eligibility. If no roles exist, show `Category: {humanized category}`; keep that tool in All roles. Do not infer roles from category. |
| Languages | optional `languageSlugs` → public technology names | Omit if absent. Resolve references through the reviewed reader. An invalid required reference is not permission to invent a language name. |
| Facts and scope | `facts[].text`, `facts[].evidenceRefs`, `scope` | Facts require resolved relevant sources. Retain qualifiers; no rewrite into unconditional compatibility claims. |
| Editorial blocks | `editorial.bestFor/notIdealFor/strengths/weaknesses` | Arrays exist in the contract; render nonempty sections in authored order. Do not treat an invalid missing object as valid empty content. |
| Source entries | referenced `ContentSource`: `id/title/url/publisher/checkedOn/scope/supports/subjects` | Resolve refs, dedupe by id in first-citation order; `subjects` validates relevance and is not a public tag list. |
| Review date/publication | `checkedOn`, `reviewStatus`, `publicationStatus` | Published filtering belongs at read boundary. Source review is not runtime verification. Show actual date only. |
| Documentation/website | `documentation`, `website` | Validated destinations; do not synthesize links from tool names. |
| Logo | local asset registry keyed by `slug` | Existing [asset provenance](mockups-v2/assets/sources.json); `nextjs` maps to `nextdotjs.svg`. No DB logo requirement. |
| Difficulty | `difficulty` | Available canonical field; defer filter in this increment, not because data is missing. Optional detail line `Learning level: {label}` may use it, without claiming a measured learning time. |
| Ratings/popularity | `ratings`, `popularity` | Omit from this increment. Editorial ratings are not benchmarks; unmeasured popularity is not zero or an A–Z tie-breaker. |
| License, tags, use cases, long description | No corresponding canonical fields | Omit; do not import legacy values or relabel `bestFor` as an approved use-case taxonomy. Their MVP content/search scope needs a separate decision. |

**Logo fallback:** preserve the tile footprint with initials from the display name when the registry entry is absent or the image fails. Keep full text name beside it. A decorative logo/initial tile is hidden from assistive technology when adjacent name supplies identity. A broken image must not remove the link or replace the tool name with “Unknown”. Asset provenance exists; final trademark/license release review remains separate.

**Source panel default proposal:** keep facts and limitations visible, show small numbered links such as `Source 1` beside supported facts, and put the full reference list in one native disclosure near the bottom. Activating a fact citation opens the disclosure and focuses its source heading; provide `Back to fact` for the originating citation. Each source row shows linked `title`, `publisher`, and `Source checked {date}`. Within a per-row `Evidence details` disclosure show `scope` and `supports` verbatim. Panel note: `Sources support the cited facts. They do not verify your installed stack.` No repeated URLs or large source prose on every card. Missing/broken evidence resolution must be reported as a content/query failure rather than silently removing citations. A network error loading only sources may be localized if the typed reader supports independent results: `Sources couldn’t load. Try again.` Never mark that state as source-verified.

## 4. State copy and recovery

| State | Visible copy | Recovery/context |
|---|---|---|
| Initial list loading | `Loading tools…` | Busy results region and noninteractive skeletons; retain q/filters. Do not show 0 results yet. |
| Initial detail loading | `Loading tool details…` | Keep return navigation and footer available. |
| Updating search/filter | `Updating results…` | Keep input editable and focus stable. If old rows remain, identify them as previous results; do not announce their count as current. Only latest request may replace results. |
| Successful read, zero public catalog records | `No tools published yet.` / `Check back later for tool details.` | `Try again` repeats the request; `Back to Home` is secondary. Preserve entered q/filter. Requires knowledge of total public catalog count, not inference from zero matches. |
| Catalog exists, zero matches | `No tools match your search.` / `Try another keyword or change the role filter.` | Show relevant `Clear search` / `Clear filters`; `Clear search and filters` may clear both explicitly. Never clear other features' state. |
| List read failure | `We couldn’t load the tools.` / `Try again. Your search is still here.` | `Try again` repeats current normalized request. Preserve visible draft, committed q/filter and prior context; no fake empty catalog. |
| Detail read failure | `We couldn’t load this tool.` / `Try again or return to Explore.` | `Try again` repeats same slug; `Back to results` or `Explore tools` as appropriate. No raw exception/DB detail. |
| Invalid/missing/unpublished slug under successful read | `Tool not found.` / `This tool isn’t available. Explore the published tools instead.` | Restore-origin return if available, otherwise Explore. Missing/unpublished are indistinguishable publicly. |
| Query too long | `Search is too long. Shorten it and try again.` | Keep complete visible input; do not issue a silently truncated search. Old results remain explicitly previous results. |
| Invalid filter/sort/repeated input | `Some search settings were reset. Review the current filters.` | Normalize only affected settings; show effective state. A conflicting repeated q clears q with this notice, never arbitrarily takes first/last. |

## 5. Proposed shared URL contract for DEV / S10 / S13

This is a proposed interface, not a claim of agreement with DEV. Freeze it jointly before query/controls implementation; it does not change canonical/schema. Recommendation: implement **text search + one role selector**, including Data as a grouped option, with fixed A–Z. Defer extra category/difficulty/use-case controls and pagination design until their own data/UX scope is accepted. One selector is clearer than role chips plus a second Filters dialog with overlapping choices.

| Key | Proposed meaning and normalization |
|---|---|
| `q` | Trim outer whitespace; empty omitted; case-insensitive substring over name, summary, and mapped labels of authored eligible/covered roles. Technical proposal: 120 JavaScript UTF-16 code units, identical on server/client. The exact bound and any input `maxlength` require joint DEV agreement before parser implementation; code units are not user-perceived characters, including Thai and emoji. Preserve input and disclose error rather than truncate. No accent folding or fuzzy-match promise. |
| `role` | One of the 8 canonical roles; matches membership in `eligibleRoles OR covers`. No Builder binding permission inferred from covers. |
| `group=data` | One UI option `Data (database + ORM)`; matches database OR orm via the same role predicate. Not a new category/role/DB enum. Other values invalid. |
| `sort` | Only `alphabetical`; omitted/default canonicalizes to omitted. Unknown resets with notice. Propose shared English case-insensitive natural-name comparator, numeric segments ordered numerically, then raw slug ascending as deterministic tie-break. DEV must confirm query parity and total-result semantics before implementation. |
| Combined/repeated values | q AND role/group. Both role and group invalid for this single-select model: clear both with notice, retain q/sort. Identical repeats collapse; conflicting repeats invalidate that key. Unknown keys do not affect filtering or publication. |

Label registry in canonical order: `language → Language`, `frontend → Browser UI`, `backend → Server`, `database → Database`, `orm → Data access (ORM)`, `ui → UI styling`, `testing → Testing`, `deployment → Deployment`. These are capability/role labels, not per-tool editorial summaries such as “Python API”. Dropdown order: All roles, these eight roles, Data (database + ORM). Multi-role tools show all unique role labels wrapped. Category-only records remain discoverable by name/summary and All roles.

- **Locked for this increment:** text search submits only with Enter or the Search button; typing does not issue requests or change history. This limits request/history races and implementation scope. Debounced search is a future proposal only if evidence establishes a need. **Proposed history contract:** submitted text edits replace the current list history entry; discrete filter changes push one entry. Back/Forward rehydrates committed controls. Search-only edits do not create a history entry for every character.
- `Clear search` removes q only. `Clear filters` removes role/group only, keeping q/sort. `Clear search and filters` removes q/role/group and returns A–Z. None is a global reset.
- Example: `/technologies?q=sql&group=data` → Clear filters → `/technologies?q=sql`. `/technologies?q=python&role=backend` means text AND backend role. Tests must compare UI selection and direct-link results.
- Result contract must distinguish total published catalog count from matching count, and errors from successful empty reads. The complete-result/ordering approach is for S10 to choose; no silent truncation to a first page sorted locally.
- Full category/difficulty/use-case discovery remains open in S13 or an explicitly approved scope change. This first increment does not satisfy the original entire search/filter scope.

## 6. Responsive, keyboard and return-context checklist

- [ ] At 1280 px, use the reference's centered content area (1168 px, 56 px side margins), three-column Explore cards, and comfortable reading width on Detail (about 770 px). At 375 px use 20 px side padding and single-column rows. These are visual reference measurements, not fixed viewport assumptions.
- [ ] Default proposal: below 768 px single column/mobile menu; 768–1023 px two Explore columns; 1024+ three. At 320 px, 200% text zoom and long names/URLs, content wraps without page overflow; targets remain at least 44 × 44 px. No fixed card heights that clip authored content.
- [ ] One h1 per page; landmarks and `Skip to content`; real links for navigation, buttons for state changes. Card name link is keyboard reachable once. Search input has a persistent label; results updates use a polite status region without moving typing focus.
- [ ] Menu button announces expanded state; mobile menu supports Escape and close, restores trigger focus and prior scroll. If implemented as modal drawer, trap focus/inert background; if ordinary disclosure, retain natural tab order. Do not mix the two models.
- [ ] Theme change keeps route/search/filter/scroll; theme control's accessible name reflects its action. Verify both supported themes, reduced motion, visible focus and contrast in the eventual browser implementation.
- [ ] Detail entry focuses the page heading on client navigation. Before opening it, record internal list URL, committed q/filter, clicked slug, scroll position and input draft in bounded same-tab navigation state. Return URL must be an internal `/technologies` list URL, never an arbitrary external URL parameter.
- [ ] Both browser Back and `Back to results` restore the same list and scroll once its rows are available, then restore the clicked link's focus without jumping the viewport. Avoid inserting another history entry when returning to the originating entry. If item disappeared, focus results heading and clamp scroll to available content.
- [ ] Cold detail entry offers Explore. URL retains q/filter across reload; exact scroll restoration is required for the same-tab list/detail journey, not promised across devices or cold sessions. No database persistence is required.
- [ ] Compare-selection preservation remains a future integration criterion. No test in the three-page increment can prove it before actual Compare state exists.

## 7. Visual values and decisions still requiring implementation review

Values below are extracted from the approved package's [drawing source](mockups-v2/draw_mockups.py), not inferred from the current application CSS.

| Semantic use | Dark | Light |
|---|---|---|
| Background / surface / raised | `#0A1423` / `#132238` / `#1B2D47` | `#F5F8FD` / `#FFFFFF` / `#EAF0F9` |
| Text / secondary / border | `#EEF5FF` / `#A6B8D0` / `#2D425E` | `#15263E` / `#52657D` / `#D0DBE9` |
| Primary / text on primary | `#8AC5FF` / `#071A30` | `#175CD3` / `#FFFFFF` |
| Logo/role accent | `#68E0ED` | `#006D85` |
| Warning / warning surface | `#F3CA7A` / `#30291D` | `#79530A` / `#FFF3D9` |
| Error text | `#FFABA3` | `#AC302A` |

Reference font is Segoe UI regular/700; drawing body 14–17 px, detail body 16 px, hero 58/68 desktop and 36/43 mobile, other page titles 38 desktop/28 mobile. Reference buttons are 48 px high with 8 px radius; cards use 10 px radius. These are starting measurements, not browser accessibility certification.

**Default proposal:** keep a local system font stack with Segoe UI on Windows; do not add a font dependency solely to match a bitmap. Use at least 16 px for main reading text and search. Current app CSS specifies Inter/system and green tokens, which differs from the accepted artwork. REVIEW should accept system-font reflow and the above semantic palette for a future scoped UI-token task. Exact hover/pressed/disabled/focus colors are not defined by the artwork; DEV/DESIGN must validate those states and contrast in that task. Keep current system theme preference behavior; dark screenshots do not require forcing every visitor into dark mode. No runtime tokens are changed by this document.

## 8. Acceptance and disagreements to resolve

Implementation sequence after data/query gates: shared available navigation + Home; Explore reader/controls/cards/states; Detail/source panel/return journey; responsive/accessibility verification. Each is a bounded implementation package with its own dispatch, not permission from this document.

- [ ] Home CTA reaches a working public Explore; all visible actions work. Unready known routes give honest unavailable recovery. Footer About works throughout.
- [ ] Published records only; actual counts; stable A–Z; UI and deep-link normalized filters agree. Blank/invalid/repeated/oversized inputs recover as specified.
- [ ] Independent fixtures or injected reader outcomes prove loading, no published catalog, zero matches, failure/retry, missing/unpublished slug and malformed evidence without exposing drafts.
- [ ] Detail displays canonical text, real source links/dates and editorial distinction; missing optional blocks and logo fallback remain readable. No fictitious popularity/license/related stack.
- [ ] Browser journey proves typed query + selected role → tool → Back restores inputs/filter/scroll/focus; Clear filters preserves q; retry preserves current request. Keyboard and mobile checks from section 6 pass.
- [ ] Report only the discovery increment as complete. Compare, Recommendation, Builder, Learning, expanded discovery, publication/release gates and runtime integration evidence remain separately tracked.

| Issue / reasoned objection | Recommended default | REVIEW / DEV resolution needed |
|---|---|---|
| Requiring every filter immediately delays a usable path and introduces overlapping controls; deferring everything also makes “browse by job” misleading. | Search + one role/Data selector now; fixed A–Z. Category/difficulty/use-case expansion later. | Accept limited increment explicitly; keep full S13 scope open. Canonical difficulty/category already exist; use-case taxonomy does not. |
| Role and category are different: fullstack category is not a role; a framework can cover multiple roles. | Label selector Role; match authored roles/coverage; All roles includes category-only tools. Never call it Categories. | Agree shared label registry/coverage semantics with DEV. No schema change. |
| Sources can bury the actual explanation, but hiding qualifiers would overstate claims. | Visible facts + scope, compact citations, one full source disclosure with per-source evidence detail. | Accept incremental source layout beyond the static Detail; preserve source failure semantics. |
| Static Home/Detail copy promises recommendation/comparison and a sample relationship. | Apply the temporary copy/actions in section 2; retain full feature scope elsewhere. | Accept these intentional differences from images; do not revise all 47 images. |
| URL parsing/order/history are proposed, not a jointly accepted implementation contract. | Section 5 supplies one concrete default, including UTF-16 bound and deterministic order. | S10/S13 sign-off; reader must expose enough information for catalog-empty distinction and order the complete result set. |
| CSS/font differ from approved artwork, and static pictures cannot prove focus/contrast. | Use artifact palette and local system font in a separately scoped UI task. | Accept font strategy; verify metrics/interaction colors in browser before claiming visual acceptance. |

This delivery changes only two documentation files. No app, canonical/schema, images/Figma, DB, environment, dependencies, runtime tokens, central records, Git operations or deployment were modified by DESIGN.
