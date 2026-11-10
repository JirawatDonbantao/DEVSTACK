# DEVSTACK — behavior handoff

19 October 2026 · Design → coordinator/developer · Ready for coordinator review

Jirawat accepted the 47-image set as a visual direction and authorized the coordinator to sequence implementation. This accepts a baseline, not every pixel, all design milestones, or every interaction below. This handoff changes no application, tokens, assets, data or database. The existing image index/manifest remains unchanged.

## Decision status and first slice

**L — locked constraint:** directly required by the current dispatch or existing canonical contracts. **P — proposed behavior:** designer recommendation awaiting coordinator acceptance; not an existing implementation. **R — ready-to-implement behavior:** sufficiently specified for the first slice once its stated data/UI dependency is available. R does not assert shipped behavior or replace the coordinator's implementation dispatch.

I support **Home → Explore → Technology detail** as the first UI slice. It exercises navigation, discovery, publication boundaries and factual explanation without requiring the recommendation engine. Use the shared shell and visual hierarchy from the main mockups for later pages. Do not redesign all 47 images or wait for Figma. Backend schema/migration planning can proceed in parallel; applying migrations remains subject to its own authorization and engineering gates.

| Decision | Status | Consequence |
|---|---|---|
| First UI slice is Home → Explore → Detail | L | Build the factual discovery path first; recommendation, comparison and Builder are subsequent functional slices. |
| Main visual direction and name → role hierarchy | L | Use the accepted image set as baseline; font metrics, exact tokens and responsive behavior still need implementation checks. |
| Reviewed source ≠ published content | L | Public reads must not expose unpublished samples; local/internal examples retain their label. A query parameter is not permission to view draft records. |
| Next.js selected once; authored coverage supplies backend | L | Show one selected row with both responsibilities, never duplicate its selection to fill an eight-slot grid. |
| Unknown ≠ compatible; no fake winner/score | L | Preserve missing evidence and setup conditions. Do not reuse legacy scores as new engine output. |
| About stays accessible from the footer | L / R | Keep `/about` in every ordinary page footer, including compact/mobile layouts; the drawings' abbreviated footer did not remove it. |
| Technology detail route `/technologies/[slug]`; Explore default A–Z | L | Invalid slug or successful lookup with no public record → Not found; query failure → error/retry. Legacy popularity default is not authoritative. |
| Explore URL keys/filter semantics and detail CTA initialization | P | Resolve the small interface decisions below with S10/S13 before their adapters; not blockers for schema work. |

No auth, admin, cloud synchronization, AI API or new public API product is introduced.

## Repository evidence and important gaps

These are observations from the current files, not a claim that the repository is static while other work proceeds.

- [Canonical reviewed types](D:/Jirawat/Project/L/DEVSTACK/src/types/content.ts) and [content persistence contract](D:/Jirawat/Project/L/DEVSTACK/docs/contracts/content-persistence-v1.md) preserve source review, publication, evidence, editorial rationale, roles, related references and learning keys.
- [Stack/decision contract](D:/Jirawat/Project/L/DEVSTACK/docs/contracts/stack-decision-v1.md), [answer normalization](D:/Jirawat/Project/L/DEVSTACK/src/lib/decision-validation.ts) and [Builder URL helpers](D:/Jirawat/Project/L/DEVSTACK/src/lib/builder-url.ts) already define defaults, canonical roles and strict restore issues. Helpers do not prove browser integration or a working new engine.
- Existing routes include `/`, `/technologies`, `/stacks`, `/compare`, `/recommend`, `/builder`, `/learning-paths`, `/favorites`, `/about`. The Explore route currently renders a feature preview. Technology/stack/path dynamic detail routes are not yet present in the inspected route inventory.
- [Legacy filtering](D:/Jirawat/Project/L/DEVSTACK/src/lib/catalog.ts) searches legacy description/tags/useCases and defaults to numeric popularity. It does not implement the reviewed-content filter proposal below.
- [Current queries](D:/Jirawat/Project/L/DEVSTACK/src/db/queries.ts) return legacy types and use draft catalog fallback when no DB is configured. They must not become the public reviewed-content reader merely because the new design is accepted. Empty/failure semantics and public filtering need the planned S10 reader.
- [Header](D:/Jirawat/Project/L/DEVSTACK/src/components/layout/site-header.jsx) currently has direct Compare navigation; Tools grouping is a planned change. [Footer](D:/Jirawat/Project/L/DEVSTACK/src/components/layout/site-footer.jsx) already includes About. [Theme provider](D:/Jirawat/Project/L/DEVSTACK/src/components/providers/theme-provider.jsx) defaults to system; current CSS still uses the earlier green palette and an Inter/system font stack.

## Actions and destinations for all page families

Destination paths marked **P** are proposed routes, not routes verified to exist. Query encodings for Compare/Questions are deliberately not invented as implemented contracts. A link to an existing feature-preview route is not completion of the destination feature.

| Page/context | Primary action and destination | Secondary action / preserved context |
|---|---|---|
| Home | Help me choose → `/recommend` | Explore tools → `/technologies`; home example must remain labeled when it uses unpublished sample data. |
| Explore | Open selected tool → `/technologies/[slug]` (**L**) | Carry the list's search/filter URL, selected Compare tools and return position in navigation state, not an unrestricted external return URL. |
| Technology detail | Compare tool → `/compare`, initialized with this slug; choose the second tool | For the authored React example, Compare with Next.js is allowed only when both valid records are available. Generic detail must not choose a rival from category alone. Official documentation is a separate link; Add to Builder opens eligible-role choice. Compare initialization is **P**, deferred to that slice. |
| Stack examples | View stack → **P** `/stacks/[slug]` | List context survives return; do not make each logo a competing primary CTA. |
| Stack detail | Open in Builder → `/builder` using canonical selections | Link only to an available related learning path. Keep source stack identity separately from edited draft identity. |
| Compare | Add/change the tools when selection is incomplete; otherwise read comparison | No forced winner CTA. A tool's details link → `/technologies/[slug]`; editing selection retains task and valid other tools. |
| Questions | Continue steps 1–3; See starting stack after step 4 | Results can remain within `/recommend` as a view (**P**); Back and Edit retain answers. No new `/results` route is required by the design. |
| Results | Customize stack → `/builder` with selected result's canonical selections | Edit answers → question draft; conditions and uncertainty stay adjacent to Customize. Show only actual validated output when the engine slice exists. |
| Builder | Copy stack link, staying on page | Change a tool opens a role-specific chooser. Copy shares selections, not an assertion of compatibility or an account save. |
| Learning paths | View learning path → **P** `/learning-paths/[slug]` | Preserve list context. |
| Path detail | Start/continue step → that path's step panel/anchor (**P**) | Official sources remain accessible; expand/collapse does not mark completed. |
| Saved | Open a saved item → its current valid detail route | Empty state: Explore tools → `/technologies`. Removing/resetting is distinct from opening. UI label Saved maps to existing `/favorites`; no duplicate `/saved` route needed. |
| About | Explore tools → `/technologies` | Explain editorial/source/compatibility terms. Footer and brand offer return navigation. |
| Not found | Explore tools → `/technologies` | Home → `/`; return to the last list only when an in-app return context exists. A database error is not a 404. |

**P — staging incomplete destinations:** keep existing feature-preview destinations honest in internal development. Do not declare the first slice's Compare/Builder/Recommend end-to-end journey complete while it lands on a preview, invent results to fill it, or silently replace the destination. Public release needs a coordinator decision on which functional routes/actions are included; that decision does not block schema planning.

## Shared navigation, theme and focus

| Current state → event | Next state / feedback | Context retained | Status |
|---|---|---|---|
| Desktop Tools closed → activate | Disclosure opens below Tools; Compare tools → `/compare`, Build a stack → `/builder`; approximately 240 px wide, two clear link rows with at least 44 px targets | Current route, query, scroll and form values | P; destinations L |
| Tools open → Escape / trigger again | Close; Escape returns focus to Tools | Same page and values | P / R |
| Tools open → outside pointer / Tab outside | Close without dragging focus back from the clicked/focused control | Same page | P / R |
| Mobile menu closed → activate | Modal navigation opens; focus enters Close or first navigation control; background cannot be operated or scrolled | Invoking route including query/hash and its scroll position | P / R |
| Mobile menu open → Close / Escape / backdrop | Close on the invoking page; restore scroll and focus to menu trigger | No navigation or answer/filter reset | L / R |
| Mobile menu open → destination link | Close and navigate once; focus new main heading when navigation completes | Carry only relevant feature context; do not restore focus to the old page's menu trigger | P / R |
| Mobile menu open → viewport becomes desktop | Close modal and release focus/scroll lock; focus the corresponding visible navigation control or brand if trigger disappears | Same route and draft values | P |
| Theme System/Light/Dark → choice | Apply without navigating; indicate the selected choice; System follows OS | All page state | P / R; preserve existing system default unless coordinator changes it |
| Theme preference cannot persist | Apply for this session; small persistence feedback, not a page error | Current theme choice and inputs until reload | P |

Implement Tools as a disclosure with ordinary navigation links unless the developer deliberately implements the full ARIA menu keyboard model. A visual dropdown alone does not justify menu roles. Mobile uses actual dialog semantics and accessible name. Only one navigation overlay is open at a time. Footer links include About even at 375 px. Logo graphics with adjacent text are decorative to assistive technology; an icon-only control needs a descriptive name.

Focus behavior is an acceptance target, not proved by PNG/SVG. Verify keyboard traversal, visible focus, modal focus containment, dismissal, route focus, reduced motion, contrast, touch targets and responsive wrapping in the implemented slice. No new animation is necessary to make the navigation work.

## Questions: values, defaults and transitions

The four groups and canonical values come from `domain.ts` / `normalizeRecommendationAnswers`. Do not send UI bookkeeping such as touched/defaulted flags as extra answer fields; normalization rejects unknown fields.

| Group | Values / default | Rule |
|---|---|---|
| Project | portfolio, blog, webapp, dashboard, ecommerce, api, saas, realtime, ai | **L:** required; normalizer has no project default. **P:** fresh flow starts unselected; the mockup's selected Web application is an example, not an instruction to silently assume it. No Skip. |
| Experience | beginner / intermediate / advanced | **L:** omitted/null normalizes to beginner. **P:** show the default explicitly; never hide the assumption. |
| Priorities | beginnerFriendly, performance, scalability, seo, realtime, developmentSpeed, ecosystem, costEfficiency | **L:** default `[]`, deduplicate; multiple choices permitted. UI displays eight choices; no invented ranking weights. |
| Language | none, javascript, typescript, python, php, java, csharp | **L:** default none; preference, not a hard compatibility guarantee. |

**P — draft policy:** keep an editable draft distinct from the submitted answer snapshot associated with displayed results. Retain draft through same-tab navigation. Reload persistence can use versioned session storage if available, with the same denied/corrupt handling as below; it is not required in schema. No cross-device claim. Acceptance of storage/URL encoding for this flow is a per-slice decision.

| Current state → event | Next state / feedback | Context that must survive | Status |
|---|---|---|---|
| Step n → select/toggle | Update only that group's draft; changing project does not erase language/priorities | Other groups and current step | L preservation; P mechanics |
| Step 1 unselected → Continue | Inline project-required error, focus group legend/first radio; remain on step 1 | Every existing draft value | L / R behavior specification |
| Valid step 1–3 → Continue | Next step; focus its heading | All answers; avoid duplicate history entries from re-renders | P |
| Step 2–4 → Skip | If genuinely unanswered, use stated default; if a value already exists, preserve it and continue. Label the latter action Continue with current choice rather than misleading Skip | Existing choices; no silent reset to default | P |
| Any step → Back | Previous step; step 1 returns Home without discarding draft | All choices and draft | L preservation; P return policy |
| Step 4 → See starting stack | Validate snapshot, display loading; summary reflects exactly that snapshot | Editable draft and prior submitted snapshot, if any | L validation; P view structure |
| Results → Edit answers | Open draft prefilled from that result's submitted snapshot; targeted Edit can focus a group | Existing result remains associated with old snapshot until resubmit | P |
| Editing → Cancel edits | Restore submitted snapshot and result view | Old result and its answers, not a partly edited summary | P |
| Resubmit → response arrives | Replace results only if response belongs to latest submitted request/snapshot; ignore late older response | Current draft, active snapshot | L consistency; P implementation mechanism |
| Normalize fails / response shape invalid | Show correction or generic load failure as appropriate; do not label corrupt output insufficient-data | All user-entered valid answers; errors tied to actual fields | L |

## Loading, empty and failure are different states

| State / trigger | User feedback and next action | Retained context | Must not do |
|---|---|---|---|
| Initial catalog loading | Loading indicator/skeleton; label region busy | Current URL query/filters and pending detail slug | Show fabricated content or announce no results before completion |
| Search input is empty | Show all eligible published records under current filters; All tools label | Role/category filter and sort | Treat blank query as an error or insufficient recommendation data |
| Search/filter returns zero | No matches; Clear filters, Clear search, or explicitly Clear search and filters | Query unless search is explicitly cleared; other filters unless explicitly cleared; Compare selection always retained | Erase questionnaire, Compare or Builder state |
| Successful public catalog query has no published items | Catalog not available yet; retry/navigation remains available | Current search/filter state | Substitute unpublished samples or suggest the user merely mistyped |
| Query refresh loading with old data | Keep old data visibly pending if retained; prevent labeling old results as the new filter response | Query draft and prior result snapshot | Allow a stale response to overwrite the latest query |
| Catalog/query failure | Could not load; Retry same request; avoid exposing raw exception text | Inputs, filters, slug, valid previous state | Convert failure to empty array, 404, or draft fallback |
| Recommendation returns validated insufficient-data | Explain scope/missing roles; Edit answers / Explore tools | Submitted answers and editing draft | Fabricate a complete result, winner, score or compatible badge |
| Recommendation query/engine fails | Retry same submitted snapshot or Edit | All answers and previous result snapshot when present | Claim that lack of output proves no suitable technologies exist |
| Detail slug invalid, or missing/unpublished under successful public read | Not found/unavailable with return-to-list action | Origin list URL/scroll and selected Compare tools | Reveal draft details or distinguish unpublished records through content leakage; query failure must instead remain error/retry |

**L — default sort:** A–Z is confirmed. The current `lib/catalog.ts` popularity default is legacy behavior, not an authority for this slice. **P — Explore URL contract for S10/S13 acceptance:** keep `/technologies`; proposed keys `q`, `role`, optional `group`, `sort`. `sort=alphabetical` or omitted both mean A–Z; canonical URL omits the default. `q` trims outer whitespace for matching; empty means no text restriction. Match reviewed name and summary plus authored capability labels, case-insensitively. Do not claim search over legacy tags, useCases or long descriptions absent from reviewed content. Proposed initial text bound: 120 characters, with validation feedback rather than silently truncating a user's input.

`role` uses canonical stack-role values; labels such as Browser UI and Server are presentation mappings. Include a tool when the role is in authored `eligibleRoles` or explicit authored `covers`; this is discovery by capability, not permission to bind a covered-only role in Builder. Category is a separate taxonomy. An All roles result may include a tool with no eligible Builder role. A category-only implementation must be relabeled Categories, not silently shipped as this role filter. Initial filter is proposed as single-select. Difficulty, use-case chips, alternative sorts and pagination can wait; they are not new schema requirements today.

**L — context preservation:** Search/filter URL and Back preserve the query, filters and selected Compare tools. Clear filters must not silently clear `q`. **P — URL/history mechanics:** typed search uses replace after a short debounce or Enter commit; discrete filter changes push one entry. Back/Forward restores committed search/filter state. Preserve a draft input while request is pending. Invalid filter values are ignored with a small reset notice, never an exception. Clear search removes only `q`; Clear filters removes only `role`/`group`, retaining `q` and sort; an explicitly labeled Clear search and filters removes all search/filter restrictions and returns A–Z. None of these clears Compare selection. A detail's Back to results uses recorded in-app list URL and scroll; a cold deep link offers Explore without calling browser Back to an unknown site. Exact timing/debounce is not a data-schema decision.

### Concrete filter shape to lock with S10/S13

This is a proposed contract, not code or a new database model. S10 owns parsing/query behavior; S13 owns URL controls/history and must share the accepted normalization rules. Resolve these together before their filter implementation; schema planning does not wait.

| URL input | Proposed normalized meaning | Validation / canonicalization |
|---|---|---|
| `q` | Search string over name, summary and shared authored-capability label mapping | Trim for matching; preserve visible draft input while pending; 120-character bound proposed. Blank omitted from canonical URL. Over-limit input produces correction feedback and no truncated search request. |
| `role` | One canonical role, e.g. `frontend` | Match authored eligibility OR authored coverage for discovery. Unknown value removed with notice. This never changes Builder eligibility. |
| `group=data` | UI group mapping `roles: [database, orm]`, OR matching the same capability predicate | `data` is not a canonical role or a new category. Keep this explicit mapping in a shared presentation/filter registry. No DB enum or new eligibility is inferred. Other groups are not yet proposed. |
| `sort` | `alphabetical` only in first slice | Omitted/explicit alphabetical canonicalize to omitted; unknown sort falls back to A–Z with notice. Use name plus slug as deterministic tie-breaker; choose the same collation policy in query and client parity tests. |
| Both `role` and `group` | Invalid single-select filter combination | Clear both filter selectors with a notice; retain `q`, sort and Compare selection. Do not silently guess which selection wins. |
| Repeated keys | One value when all repeats agree; conflicting repeats invalid for that key | Preserve other valid keys, explain reset; conflicting `q` becomes blank with notice rather than first/last-value guessing. |

Examples: `/technologies?q=python&role=backend` means Python text AND backend capability. `/technologies?q=sql&group=data` means SQL text AND (database OR ORM capability). Clear filters on the latter becomes `/technologies?q=sql`. A Data chip must use the defined UI mapping; the category column is not rewritten and cannot grant Builder roles. If S10/S13 prefer taxonomy browsing instead, propose a separate category filter and label it accordingly before shipping, rather than changing this meaning behind an unchanged label.

The query layer receives only normalized search/filter inputs. Compare's ordered selected slugs/task are separate feature state retained across list/detail navigation; this proposal does not invent a Compare URL encoding or persist it in DB. S13 should preserve that state on search, filter, clear and Back transitions. Cross-reload Compare serialization can be finalized in the Compare slice. Likewise, public publication gating comes from the read boundary, never `published=false` or another caller-controlled URL flag.

**S10/S13 acceptance cases to agree:** blank query lists the public set; A–Z is stable for ties; text+role and text+Data produce identical results through deep link and UI; Clear filters keeps `q`; invalid/duplicate selectors recover visibly; browser Back restores search/filter state without discarding Compare selection; rejected/failed query does not become zero matches. These are checks for the future implementation, not tests run by this documentation task.

## Compare transitions (subsequent slice)

Comparison describes trade-offs for a shared task, not generic global superiority. The task and selected role are explicit context, not inferred permanently from the first tool's category. Pairwise coexistence is distinct from being alternatives. Do not create a new comparison preset record merely because two tools were selected.

| Current state → event | Next state / feedback | Context retained | Status |
|---|---|---|---|
| Zero/one tool → Compare | Ask for enough tools; comparison requires 2–3 unique available slugs | Selected tool, task, role, origin | L size; P chooser |
| Detail → Compare tool | Start/merge an explicit selection containing this tool; choose second tool; React/Next sample pair only when explicitly offered | Origin detail and task if user already chose it | P |
| Valid pair → add third | Chooser filters by shared task/role context; commit selected unique tool; preserve order | First two tools and selected criteria/task | P |
| Three tools → add fourth | Explain maximum three; offer explicit replacement selection | All existing tools; no automatic eviction | L max; P replacement flow |
| Selection → remove/change | Remove only selected slug or replace only confirmed target; one remaining returns to chooser | Others, task, role and mobile criterion focus | P |
| Mixed roles → role/task chooser | Show each role clearly; user chooses shared task/role where meaningful; complements may remain with Different roles notice | Original tools until explicit confirmation | L no fake winner; P chooser |
| Task changes | Recompute which criteria apply; mark not-applicable/missing data; show explanatory difference | Tool selection unless user changes it | P |
| Tool unavailable on restore | Explain unavailable item and remove it from active comparison; let user replace | Valid remaining slugs and task | P |
| Query failure | Retry; maintain selection and task | Full draft and previous comparison snapshot | L preservation |

**P:** ordered slugs plus optional task/role are candidates for a bounded shareable URL, but its encoding is not accepted yet. It must validate availability and duplicates. It does not require storing anonymous comparisons in DB. Ratings, if later shown, must carry rubric/context/rationale; absent data is not zero. No winner or aggregated fit score is introduced by this slice.

## Builder transitions (subsequent slice)

Use strict `restoreBuilderState` with validated authored metadata, not the legacy syntax-only parser. Selections, derived coverage and compatibility assessments are distinct state. A role-eligible selection may still make a pair incompatible; do not hide that conflict by deleting another user's tool.

| Current state → event | Next state / feedback | Context retained | Status |
|---|---|---|---|
| Result/template → Open in Builder | Import canonical selections; show any import issues; derive coverage and required-role gaps | Selected result/template origin, submitted answers in separate navigation context | L |
| Integrated Next.js → render | One Next.js row: web + server covered; no second selected backend row | Canonical selection contains Next.js once | L |
| Integrated → choose separate eligible backend | Explain separate-backend architecture and changed language/runtime conditions; commit only user's explicit choice | Existing frontend and other choices unless invalid binding is explicitly rejected | L coverage; P confirmation wording |
| Add/change role → chooser | Only authored eligible roles can be bound; when adding a multi-role tool from Detail, user chooses its eligible role | Existing stack and invoking control | L eligibility; P chooser |
| Invalid role choice / duplicate tool | Explain why not added; retain previous valid binding; focus chooser | Unchanged valid stack | L; duplicate URL behavior below remains contract-defined |
| Remove selected tool | Remove that binding, recompute implicit coverage; report new missing roles | Every other selection; never auto-fill alternatives | L |
| Partial stack / required role missing | Missing role prompt and Add action; optional roles remain optional | Partial draft is editable/shareable as selections | L profiles; P share policy |
| Unknown critical pair | Not established; show reason/missing evidence and change-tool action; no green or ready-result claim | User draft remains editable | L |
| Incompatible pair | Show conflict and affected tools; no recommended/ready result; allow deliberate correction | Conflicting draft unless invalid role binding itself was rejected | L |
| Needs configuration | Show explicit conditions beside relevant action plus source/scope details | Choices and explanation | L |
| URL restore with discarded bindings | Explain exactly which bindings could not restore; keep valid ones; require review before presenting cleaned share URL | Valid restored selections; original issues until acknowledged | L |
| URL repeats Next.js frontend/backend | Retain frontend once, show redundant-coverage explanation | Canonical valid selections | L existing importer |
| Conflicting duplicate role / oversize URL | Duplicate role: discard that slot and ask selection; oversize: empty draft + recoverable notice | Other valid slots for duplicate-role case; no false successful restore for oversize | L existing importer |
| Copy canonical stack link → success | Announce Copied only after clipboard succeeds | Stack, issues and focus | P behavior; L no false success |
| Copy → denied/failure | Show read-only current share URL with Select link / retry; allow native manual copy | Exact canonical choices and warning context | P |

**P:** sharing partial/unknown/incompatible drafts is allowed as sharing choices with explicit status, not as recommendations. Copy does not write Favorites. URL contains canonical role/slug bindings only, not scores, secrets or personal answers. Strict restore currently limits query to 2,048 JavaScript code units and 32 entries; reuse its issue reporting. A URL captures selections, not a frozen version of the compatibility evidence; recompute against the current allowed catalog and disclose changes.

## Favorites and Learn: local state transitions

**L:** no account or device sync. Learning identity is `(pathSlug, authoredStepKey)`, never title/index/serial alone. Proposed local storage envelopes are versioned; exact key names/version migration belong to those slices. Store identifiers and progress, not copies of factual content treated as a new source of truth. Saving a custom Builder draft separately from authored stack favorites is **P**, not implied by Copy link.

| Current state → event | Next state / feedback | Context retained | Status |
|---|---|---|---|
| Storage not read yet → mount | Loading/unknown local status before deciding empty; handle unavailable storage | Current route and content | P |
| Tool/stack not saved → Save | Persist identity, then show Saved; duplicate save is idempotent | Page/query and other saved entries | P |
| Saved → Remove | Remove only selected entry; allow Undo within session if implemented | Other saved identities and page context | P |
| Save/remove fails due denied/quota | Do not claim persisted success; retain previous persisted state; optionally show temporary session choice explicitly | Existing local data and current action draft | L honesty; P session fallback |
| Stored JSON invalid / unsupported version | Recoverable local-data message; preserve raw stored value, disable automatic overwrite until explicit reset/recovery choice | Current valid in-memory state and unrelated storage keys | P |
| Saved identity no longer publicly available | Unavailable entry, remove option; do not display old cached draft details | Other favorites and unavailable identifier until user removes | L publication; P UI |
| Open path / expand a step | Show objective, exercise and sources; no implicit completion | Existing progress keyed by stable step keys | L identity; P panel |
| Mark complete / undo completion | Persist only that step; update completed count from currently valid steps | Other step marks, active step and path | P |
| Step reordered/renamed | Completion follows authored key; display order follows content order | Progress for unchanged keys | L |
| Step key removed / unknown progress key | Exclude from current denominator; explain content changed if meaningful; do not silently map by index or erase unrelated progress | Unrecognized records pending explicit cleanup/migration | L no remapping; P recovery |
| Progress write denied | Say completion is only in this session if retaining it in memory; no saved-in-browser claim | Current step and prior persisted progress | L honesty; P memory fallback |
| Reset path progress → confirm | Reset only this path; Cancel changes nothing; failure leaves prior state visible with feedback | Favorites, other paths, theme and answers | P |
| Clear saved items / reset corrupt store → confirm | Name exactly which feature data will be removed; clear only its namespaced keys after confirmation | All unrelated local state | P |

Reset is explicit and scoped; never use global `localStorage.clear()`. Same-tab action feedback and reload semantics need real browser verification. Multi-tab reconciliation can be decided in the local-state slice; there is no cloud merge requirement.

## First-slice development handoff

### Ready behavior and observable acceptance

| Slice | R: specified behavior | Evidence the developer must produce | Boundary still pending |
|---|---|---|---|
| Shared shell + Home | Main headline/one primary CTA, secondary Explore; brand→Home; footer→About; labeled internal example; mobile menu closes back to invoking context | Keyboard open/close/Escape and focus; 375/1280 layouts plus intermediate width; no horizontal overflow; About reachable | Final tokens/font and public-vs-internal content source; Help me choose still deferred feature route |
| Explore list core | Loading/success/zero/error distinguishable; visible name/summary/role; open detail by stable slug; A–Z default | Successful empty vs failing query tests; public filtering; list→detail→return retains search/filter/Compare context; no stale request overwrites | Accept proposed URL keys/role/group mapping with S10/S13; reviewed reader/query adapter |
| Technology detail core | `/technologies/[slug]`; name/summary/scope; good-fit/trade-off from editorial fields; factual evidence reachable; valid documentation link; unavailable vs query failure distinct | Direct valid/invalid/missing slug and failed lookup; source labels resolve correctly; back-to-results context; keyboard reading order | Implement locked route; source panel presentation; Compare/Builder adapters belong to later slices |

The table makes these core behaviors ready to implement; it does not mark the full routes or every action ready. Before app code, developer must read relevant installed Next.js guides under `node_modules/next/dist/docs/` as required by AGENTS. This handoff supplies no new Next.js API recommendation and does not certify graphic mockups as accessibility evidence.

### Minimal data needed by the first slice

| UI need | Canonical source | Missing/empty handling and dependency |
|---|---|---|
| Stable route identity, title, card copy | `slug`, `name`, `summary` | Do not derive slug from title; no fake descriptions. New detail route still needs implementation. |
| Tool category and capabilities | `category`, `eligibleRoles`, `covers`, `languageSlugs` | Keep category and binding eligibility distinct. Role label mapping belongs in presentation; decide before filter query parity. |
| Good fit / limitations / trade-offs | `editorial.bestFor`, `notIdealFor`, `strengths`, `weaknesses`, `scope` | Omit truly absent block rather than writing an endorsement. Mock copy is layout guidance, not permission to rewrite canonical facts silently. |
| Facts and sources | `facts[].text/evidenceRefs`, resolved `ContentSource` fields, checkedOn | Link each factual claim to resolved references; source-reviewed is not installed-version testing. Missing evidence must remain explicit. |
| Documentation | `documentation` (and website if useful) | Use validated URL; label external destination; no dead placeholder source links. |
| Review/publication | `reviewStatus`, `publicationStatus`, `checkedOn` | Public reader fails closed for unpublished content; internal fixture mode is explicit and labeled. All 12 current samples remain unpublished. |
| Compatibility snippet on detail | `ContentCompatibility` status/reason/basis/scope/conditions/evidenceRefs plus selected endpoints | Show only when the relationship is actually authored and allowed; sharing a stack or a category does not prove compatibility. |
| Example/related stack | Allowed stack selections and authored references | A missing published related stack can be omitted. Do not manufacture alternatives/works-with edges from category similarity. |
| Logo | Versioned frontend asset registry keyed by tool slug | `nextjs` maps to `nextdotjs.svg`; source/hash is in existing asset inventory. Registry version tracks asset changes separately from content identity. Missing logo may use honest generic icon plus name. No DB column/table is needed merely to render the mockup logos. |
| Ratings/popularity | Canonical ratings + rubric/rationale; measured/unmeasured union | Not necessary for first discovery slice. Unmeasured is null/unknown, not 0 or an ordinal score. Never route legacy numeric popularity into a credible-looking metric. |

Canonical reviewed content does not currently provide the legacy tags, long description or complete technology-license fields. Omit an unsupported block or explicitly explain unavailable information; do not fill it with fake values or expand the canonical schema simply to match a picture. `scope`, `summary`, facts and editorial fields should retain their existing meanings. Asset license/trademark review is separate from the technology's software license; neither can stand in for the other.

### Small decisions still needed before corresponding UI work

| Open item | Recommendation | Decision owner / when |
|---|---|---|
| Detail route (locked; implementation outstanding) | `/technologies/[slug]`; invalid/unpublished → Not found, failed query → error/retry | Coordinator confirmed; developer implements when detail slice is dispatched |
| Filter URL and semantics (partially locked) | A–Z confirmed; `q`, canonical `role`, optional `group=data` proposed above; defer useCase/popularity sort | Coordinator + S10/S13 accept shape, UI group mapping and normalization before filtering implementation |
| Public content vs current unpublished samples | Separate explicit internal preview fixtures from public reviewed reads; successful public empty remains empty | Coordinator/editorial release decision; query contract must not fall back to draft |
| Source/details panel fields | Resolve canonical source refs without new editorial model; start with semantic details/accordion | Designer recommendation; developer can implement within detail slice after fields mapped |
| Asset rights | Source/hash inventory is provenance, not release license clearance; check each relevant license/trademark requirement | Coordinator release/content review; does not block local schema planning |
| Theme | Preserve system default with explicit light/dark override; map accepted blue/cyan direction to semantic tokens | Coordinator/developer before shared UI styling; light examples exist only for Home/Explore |
| Font | Mockups used Segoe UI; app declares Inter/system. Prefer existing system stack initially, then verify wrapping; no font download assumed | Coordinator chooses exact family before pixel-sensitive polish, not before schema |
| First-slice secondary Compare/Builder actions | Specify destination context now; complete functional adapters with their slices; do not report preview links as working features | Coordinator scheduling; not a reason to delay Home/Explore/core Detail |

## Schema/query sequence: decisions now versus per slice

I support schema and migration-strategy work now, but would not implement a broad query layer against the legacy shape and postpone publication/evidence semantics until UI integration. That would force the new UI either to invent missing facts or to leak draft fallback content. Use the existing reviewed-content contract as the boundary; table layout is the developer's engineering choice.

| Preserve/decide now | Why design depends on it | Can defer |
|---|---|---|
| Stable tool/stack/path slugs and authored learning step keys | Links, favorites and progress survive rename/reorder | Exact URL encoding for question/compare drafts; local storage key names |
| Publication separate from source review, all entity types; related record availability | List/detail and recommended references must not expose unpublished endpoints | Timing of publishing the sample content; editorial release acceptance |
| Full role capabilities and compatibility reason/basis/conditions/critical flag/evidence | Integrated coverage, unknown and setup UI cannot be reconstructed from category alone | Chooser layout, placement of expanded explanation, recommendation weights |
| Nullable popularity + provenance and rating rationale/rubric | Unknown must remain unknown; no fabricated ranking | Whether later screens expose optional metrics or measured popularity sorting |
| Query distinguishes success(empty), failure and unavailable detail | Correct loading/empty/error/404 recovery without lost input | Final query library/cache implementation, skeleton animation |
| Ordered stack/preset/path children; source reference resolution | Reading order and honest evidence must survive persistence | Compare task vocabulary, accordion styling, expanded path-step layout |
| Agree small Explore search/role semantics before implementing its query | UI and query need the same capability meaning | More filters, pagination and advanced search after catalog scope warrants them |

No need to create tables for every transient UI state, anonymous answer drafts, dialogs, local favorites or per-browser progress. Do not change canonical reviewed types solely to persist a button label or mockup layout. The first query adapter should preserve the fields above and explicitly separate internal preview data from public reads.

Developer may proceed with the scoped schema/migration strategy under the coordinator's authorization, then a minimal reviewed read boundary, then the Home/Explore/Detail slice. Later Compare, Questions/Results, Builder, Saved and Learn behaviors are captured here so contracts do not obstruct them; they are **not a new requirement to finish every state before starting backend work**. Migration atomicity/recovery, actual DB writes, cache behavior and production publication remain engineering/release work outside this design handoff.

## Handoff result and stop point

Locked: first-slice order, `/technologies/[slug]`, A–Z default, search/filter/Compare context retention, Clear filters retaining `q`, publication separation, canonical role/coverage and restore rules, truthful unknown/error semantics, local-only identity constraints, About navigation and no fabricated recommendations. Logos belong in a versioned frontend asset registry; category is not Builder eligibility; absent legacy fields are not fabricated or a reason to expand canonical schema from a picture. Proposed: other detail routes, precise filter query shape and Data mapping for S10/S13, draft persistence, menu mechanics, chooser transitions and local reset UX. Ready core behaviors and their unresolved adapters are listed separately above.

The coordinator has directly reviewed the image direction; independent finish-review had no verdict because its agent hit a usage limit. No accessibility, browser journey, user-data persistence, schema execution or new engine tests were run in this documentation task. No app/DB writes or other-chat messages were made. This file is the only deliverable of this round; pause here for coordinator review without modifying the accepted image package.
