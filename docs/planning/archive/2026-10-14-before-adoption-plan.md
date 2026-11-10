# DEVSTACK MVP Implementation Plan

## Design planning track — 2026-10-14

The current UX/UI study and Figma delivery plan are in [design plan](../../design/plan.md), with [discovery evidence](../../design/discovery.md) and [design tasks](../../design/todo.md). This design track can specify future screens while the engineering gates below remain open. It does not mark existing implementation tasks complete or replace their dependencies.

DEVSTACK is an English-language, JavaScript-first technology discovery and stack recommendation product. TypeScript is reserved for contracts and decision-critical logic. Neon PostgreSQL stores shared catalog data; browser-only preferences remain local; Vercel hosts the production MVP.

## Delivery dependency

```text
Project Foundation
→ UI Foundation
→ Neon Database + Data Contracts
→ Explore / Detail
→ Stacks / Compare
→ Recommendation
→ Builder / Favorites
→ Learning Paths
→ Content Completion
→ Quality / Testing
→ Vercel Production
```

A phase may start only after the preceding checkpoint passes. `tasks/todo.md` is the live, item-level status record.

## Architecture contracts

- JavaScript/JSX: pages, layouts, hooks, and UI components.
- TypeScript: Drizzle schema, database queries, validation, recommendation, compatibility, and URL serialization.
- Data: Neon PostgreSQL with Drizzle ORM; catalog pages revalidate every hour.
- Browser storage: versioned localStorage for favorites and learning progress because the MVP has no login.
- UI: Tailwind CSS, focused shadcn-style Radix primitives, Lucide icons, next-themes, and Sonner.
- Quality: ESLint, TypeScript, Vitest, Testing Library, Playwright, and production builds.
- Deployment: Vercel Hobby and Neon Free on a `.vercel.app` production URL.

## Phase gates

| Phase | Depends on | Status | Exit criteria |
| --- | --- | --- | --- |
| 0 — Project Foundation | None | Remediation in progress | Plan and checklist exist; JS-first Next.js scaffold, scripts, smoke tests, lint, typecheck, and build pass. |
| 1 — UI Foundation | Phase 0 | Locally verified 2026-10-14; awaiting reviewer | Semantic tokens, persistent light/dark theme, accessible primitives, responsive shell, and reusable loading/empty/error/not-found states work at 375px, 768px, and 1280px. |
| 2 — Neon Database Foundation | Phase 1 | Prepared locally | A fresh Neon database can migrate, seed idempotently, and pass typed query checks without exposing credentials. |
| 3 — Discovery | Phase 2 | Pending | Home → Explore → search/filter → valid detail works against Neon; invalid slugs show Not Found. |
| 4 — Stacks and Compare | Phase 3 | Pending | Twelve stacks and six presets resolve valid technologies; comparison URLs are shareable and contextual. |
| 5 — Recommendation | Phase 4 | Pending | Deterministic 0–100 scoring builds compatible Top 3 stacks and explains the factors that affected each result. |
| 6 — Builder and Favorites | Phase 5 | Pending | Builder URLs round-trip deterministically and versioned favorites persist safely across reloads. |
| 7 — Learning Paths | Phase 6 | Pending | Eight linked paths work end-to-end and versioned step progress persists and resets safely. |
| 8 — Content Completion | Phase 7 | Pending | 60–80 validated technologies have working references and contextual, English-language claims. |
| 9 — SEO, Accessibility, Performance | Phase 8 | Pending | Public metadata is specific, critical flows are keyboard accessible, layouts do not overflow, and catalog data is cached efficiently. |
| 10 — Complete Test Pass | Phase 9 | Pending | Unit, database integration, E2E, manual QA, and final local commands pass without critical console errors. |
| 11 — Production Deployment | Phase 10 | Pending | Isolated production data is migrated and seeded; preview and public Vercel deployments pass smoke tests and handoff is documented. |

## Task-level execution contracts

Every task below inherits the phase gate above. A task is only complete when its stated proof exists in code, tests, or a documented manual check; a checked task never bypasses its phase checkpoint.

| # | Depends on | Done when |
| --- | --- | --- |
| 1 | None | This plan names every task, its dependency, acceptance check, and live status location. |
| 2 | 1 | A JavaScript-first Next.js App Router scaffold with `src/`, Tailwind, ESLint, and TypeScript contracts starts locally. |
| 3 | 2 | Lint, typecheck, unit, E2E, build, and DB commands exist and a smoke test runs. |
| 4 | Phase 0 checkpoint | Semantic tokens support light/dark themes, contrast, focus, and motion preferences. |
| 5 | 4 | The named primitives share tokens, work with keyboard input, and preserve their accessibility contracts. |
| 6 | 5 | Header, footer, navigation, and content shell work at 375px, 768px, and 1280px. |
| 7 | 5 | Loading, empty, error, and not-found states have correct semantic headings and reusable actions. |
| 8 | Phase 1 checkpoint | Vercel and Neon development resources exist; `DATABASE_URL` works locally and is not committed. |
| 9 | 8 | Drizzle tables include stable keys, foreign keys, indexes, and domain constraints. |
| 10 | 9 | Migrations run from a fresh database and seed is atomic, repeatable, and leaves no stale records. |
| 11 | 10 | The seed contains at least 60 technologies plus linked stacks, presets, paths, compatibility rules, and relations. |
| 12 | 10 | Typed server-only queries expose catalog data and cache catalog reads for one hour. |
| 13 | Phase 2 checkpoint | Home renders featured catalog content from the query layer and sends users to Explore or Recommend. |
| 14 | 12 | Technology cards and grids show real data with loading and empty states. |
| 15 | 14 | Case-insensitive search covers name, description, tags, category, and use cases; its query is shareable. |
| 16 | 15 | Category, difficulty, use-case, and sort controls combine and restore from the URL. |
| 17 | 16 | Valid technology slugs show full contextual detail; invalid slugs return Not Found. |
| 18 | Phase 3 checkpoint | Twelve stack templates reference existing technologies and describe their trade-offs. |
| 19 | 18 | Stack list and detail routes resolve roles, audience, difficulty, and related learning paths. |
| 20 | 18 | Six comparison presets contain two or three valid technology references. |
| 21 | 19, 20 | Compare accepts two or three items, has a shareable URL, and gives contextual rather than absolute conclusions. |
| 22 | Phase 4 checkpoint | Project profiles, questions, weights, and required roles cover all nine MVP project types. |
| 23 | 22 | Scoring is deterministic, validated, and bounded from 0 to 100. |
| 24 | 23 | Candidate stacks contain every required role and exclude incompatible pairs. |
| 25 | 24 | The top three stacks include score-driven reasons, advantages, and trade-offs. |
| 26 | 22 | The keyboard-accessible wizard supports back, next, skip, and incomplete answers safely. |
| 27 | 25, 26 | Results show scores, compatibility, and links to Builder and Technology detail. |
| 28 | Phase 5 checkpoint | Builder selects one tool per required role and can reset. |
| 29 | 28 | Compatibility labels and explanations distinguish compatible, configured, and incompatible pairs without treating unknown as broken. |
| 30 | 28 | Builder state serializes in a stable order and restores from a copied URL. |
| 31 | 28 | Versioned favorites storage safely survives reloads and malformed values. |
| 32 | 31 | Favorites page stays synchronized with add and remove actions elsewhere. |
| 33 | Phase 6 checkpoint | Eight learning paths have six to ten linked steps, prerequisites, outcomes, and difficulty. |
| 34 | 33 | List and detail pages expose duration, resources, steps, and related entry points. |
| 35 | 34 | Versioned local progress persists, reports completion, and resets. |
| 36 | 34 | Technology, stack, and learning-path links lead somewhere useful without dead ends. |
| 37 | Phase 7 checkpoint | Technology catalog is balanced at 60–80 verified entries across key categories. |
| 38 | 37 | URLs, descriptions, licenses, and claims are checked against primary sources and avoid unsupported “best” claims. |
| 39 | 38 | English About and How It Works content accurately describes the live workflow. |
| 40 | Phase 8 checkpoint | Public routes have specific title, description, canonical metadata, sitemap, and robots instructions. |
| 41 | 40 | Semantic structure, labels, focus, keyboard paths, and contrast pass the critical accessibility audit. |
| 42 | 41 | Every public route has no horizontal overflow or unreachable control at 375px, 768px, and 1280px. |
| 43 | 42 | Catalog reads are cached, client boundaries are minimal, and unused heavy dependencies are absent. |
| 44 | Phase 9 checkpoint | Unit tests cover validation, catalog controls, recommendation, compatibility, URL, and browser storage. |
| 45 | 44 | Database tests cover a fresh migration, constraints, queries, relations, and repeated seeding. |
| 46 | 44 | Playwright covers all seven core product flows with route, keyboard, console, and responsive checks. |
| 47 | 45, 46 | Manual QA records theme, keyboard, malformed URL, database failure, responsive, and console results. |
| 48 | Phase 10 checkpoint | A production Neon branch has isolated credentials available only in Vercel production settings. |
| 49 | 48 | Production migration and seed finish with the validated counts and relationships. |
| 50 | 49 | A Vercel preview receives environment variables and passes deploy smoke tests. |
| 51 | 50 | The verified preview is promoted to the public `.vercel.app` URL. |
| 52 | 51 | Production logs, console, free-tier usage, recovery steps, and V2 boundaries are recorded for handoff. |

## Foundation remediation checkpoint

The first implementation pass created the scaffold and visual shell, but the checks below must now pass before Phase 2 is treated as ready. These six items make prior claims verifiable rather than aspirational.

1. Task-level plan and status records are complete and accurate.
2. UI primitives, states, and responsive navigation meet the identified accessibility requirements.
3. Query modules are server-only and catalog reads have an explicit one-hour cache policy.
4. Migration, seed, and check commands load Next-style local environment files.
5. Seed writes technology relations, is atomic, and produces the same database state on each run.
6. Unit and browser regression tests protect the repaired contracts.

## Current checkpoint evidence

On 2026-10-14, Task 5 and the local Phase 1 UI checkpoint passed: lint, typecheck, 33 unit tests, production build, and 50 Chromium/Pixel 7 production E2E tests. The audit also repaired Not Found's missing h1 and skip-link focus. See `docs/handoffs/2026-10-14-foundation-checkpoint.md` for changes, screenshots, reproduction, limitations, and preserved pre-existing work. Pause here for reviewer acceptance before starting database work. The aggregate Foundation remediation still needs items 3–5 above and live development-database proof; no Phase 2 or MVP completion is claimed.

The original Phase 0 and Phase 1 scaffold checks passed, and the UI accessibility claims now have current local proof. The live checklist remains the source of truth for reviewer acceptance and the outstanding database portions of the aggregate Foundation checkpoint.

```text
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:run
npm.cmd run build
```

Historical evidence: Phase 1 was exercised against the production build in Chromium at 375px, 768px, and 1280px on 2026-09-08. Automated desktop/mobile coverage verified connected routes across navigation and reload, short-landscape navigation, theme persistence, reduced motion, and application console. The then-pending primitive audit is covered by the 2026-10-14 checkpoint above.

## MVP definition of done

- All public routes and core features use real Neon data.
- Recommendation scoring and explanations are derived from actual inputs.
- Builder URLs, favorites, and learning progress persist and restore correctly.
- The catalog includes 60–80 technologies, 12 stacks, 6 comparison presets, and 8 learning paths.
- Lint, typecheck, unit, database integration, build, and Playwright E2E gates pass.
- Critical flows work on mobile and desktop without critical console errors.
- The public `.vercel.app` deployment uses only free-tier project services.
- Login, Admin UI, AI APIs, and a full TypeScript UI conversion remain explicitly outside the MVP and belong to V2.

หมายเหตุการจัดเอกสาร 2026-10-23: ปรับเฉพาะลิงก์ออกแบบให้ตรงกับตำแหน่ง archive; ข้อเสนอและสถานะเดิมคงตามวันที่. สถานะปัจจุบันอ่าน [checklist กลาง](../../../tasks/todo.md).
