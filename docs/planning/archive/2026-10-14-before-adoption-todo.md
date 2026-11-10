# DEVSTACK MVP Checklist

## Design planning track — 2026-10-14

- [x] Record repository-backed discovery and the UX/UI/Figma plan in [docs/design/](../../design/plan.md).
- [ ] Complete design tasks D01–D17 in the [design checklist](../../design/todo.md). Design completion does not close the engineering checkpoints below.

This is the live status record for `tasks/plan.md`. A checked implementation item does not open the next phase until its phase checkpoint is also checked.

## Phase 0 — Project Foundation

- [x] 1. Record the full plan, dependencies, acceptance criteria, and live checklist.
- [x] 2. Scaffold JavaScript-first Next.js App Router with `src/`, TypeScript core, Tailwind, ESLint, and npm.
- [x] 3. Add lint, typecheck, unit, E2E, build, and database scripts with smoke coverage.
- [x] Security maintenance (2026-09-06): pin Next.js, `@next/env`, and `eslint-config-next` to `16.3.4`; production dependency audit is clean.
- [ ] Checkpoint: lint, typecheck, unit smoke tests, and production build pass. (Local checks passed again on 2026-10-14; aggregate Foundation remediation remains open for atomic seed, schema constraints, environment loading, and cache/server-only boundaries.)

## Phase 1 — UI Foundation

- [x] 4. Add semantic color, typography, spacing, radius, focus, light, and dark design tokens. (Core text/focus contrast and reduced-motion checks passed again on 2026-10-14; danger foreground repaired. Visual palette remains provisional and does not close the design planning track.)
- [x] 5. Add focused accessible primitives: Button, Input, Select, Dialog, Drawer, Tabs, Accordion, Tooltip, Progress, Skeleton, and Toast. (2026-10-14: primitive semantics/keyboard audit, 11 Progress regression cases, light/dark contrast and short-viewport overlays pass. See docs/handoffs/2026-10-14-foundation-checkpoint.md.)
- [x] 6. Add the responsive application shell: header, desktop navigation, mobile menu, footer, container, theme control, and skip link. (2026-10-14: responsive routes, short landscape, theme persistence and mobile keyboard navigation pass; skip-link focus repaired.)
- [x] 7. Add reusable loading, empty, error, and not-found states plus connected route foundations. (2026-10-14: state unit tests pass; actual Not Found route now uses h1 and browser return-home flow passes. Next.js `retry()` recovery remains covered.)
- [x] Checkpoint: production UI checked at 375px, 768px, and 1280px; light/dark theme, persistence, mobile navigation, routes, and console pass. (2026-10-14: lint/typecheck, 33 unit tests, build and 50 production Chromium/Pixel 7 E2E tests pass. Screenshots inspected. Local proof complete; pause for reviewer before database work. Aggregate Foundation remediation and MVP remain open.)

## Phase 2 — Neon Database Foundation

- [ ] 8. Create and connect Vercel and Neon development projects; keep `DATABASE_URL` out of Git.
- [ ] 9. Define indexed Drizzle schema with slugs, foreign keys, and constraints. (Foundation remediation in progress: domain constraints and stable learning-step keys pending.)
- [ ] 10. Add repeatable migrations and idempotent seed pipeline. (Foundation remediation in progress: environment loading and atomic replacement pending.)
- [ ] 11. Seed a catalog large enough for product development (currently 72 technologies). (Technology relations are generated and written; fresh-database seed integrity remains pending.)
- [ ] 12. Add typed server-only query contracts and one-hour catalog revalidation. (Foundation remediation in progress: server-only boundary and cache policy pending.)
- [ ] Checkpoint: provision a fresh Neon database, migrate, seed twice, and pass query checks.

## Phase 3 — Discovery: Home, Explore, Detail

- [ ] 13. Connect the Home page to featured Neon technologies, categories, stacks, and primary calls to action.
- [ ] 14. Build Technology Card and responsive catalog Grid with shared states.
- [ ] 15. Add URL-persisted, case-insensitive search across names, descriptions, tags, categories, and use cases.
- [ ] 16. Add combinable URL-persisted filters and sorting.
- [ ] 17. Build Technology Detail with trade-offs, alternatives, compatibility, links, and valid Not Found behavior.
- [ ] Checkpoint: Home → Explore → Search/Filter → Detail E2E passes.

## Phase 4 — Stack Templates and Compare

- [ ] 18. Validate and connect 12 seeded stack templates with rationale, pros, cons, and alternatives.
- [ ] 19. Build Stack List and Detail with roles, difficulty, audience, and learning-path links.
- [ ] 20. Validate and connect 6 comparison presets containing 2–3 real technologies.
- [ ] 21. Build shareable comparison UI for scores, strengths, weaknesses, and contextual use cases.
- [ ] Checkpoint: stack and comparison unit, E2E, and responsive checks pass.

## Phase 5 — Recommendation Engine

- [ ] 22. Define project profiles, questions, weights, and required stack roles.
- [ ] 23. Add deterministic 0–100 technology scoring.
- [ ] 24. Generate complete candidate stacks and exclude incompatible pairs.
- [ ] 25. Rank Top 3 results and explain score-driving advantages and trade-offs.
- [ ] 26. Build an accessible multi-step recommendation wizard.
- [ ] 27. Build results with technology scores, compatibility, Builder links, and Detail links.
- [ ] Checkpoint: recommendation engine unit fixtures pass before UI result approval.

## Phase 6 — Stack Builder and Favorites

- [ ] 28. Add single-selection controls for Language, Frontend, Backend, Database, ORM, UI, Testing, and Deployment roles.
- [ ] 29. Explain Compatible, Needs Configuration, and Incompatible feedback without blocking unknown pairs.
- [ ] 30. Serialize Builder state into a stable, round-trippable query string.
- [ ] 31. Add versioned, corruption-tolerant localStorage favorites for technologies and stacks.
- [ ] 32. Build a synchronized Favorites page with a useful empty state.
- [ ] Checkpoint: Builder URL and Favorites persistence E2E pass.

## Phase 7 — Learning Paths

- [ ] 33. Validate and connect 8 paths of 6–10 steps with outcomes, difficulty, and prerequisites.
- [ ] 34. Build Learning Path List and Detail with duration, steps, resources, and product entry points.
- [ ] 35. Add versioned, resettable local learning progress.
- [ ] 36. Cross-link Technologies, Stacks, and Learning Paths without dead ends.
- [ ] Checkpoint: Learning Path navigation and progress persistence E2E pass.

## Phase 8 — Content Completion

- [ ] 37. Complete and balance the 60–80 technology catalog by category.
- [ ] 38. Verify official URLs, descriptions, licenses, references, and contextual claims.
- [ ] 39. Complete English About and How It Works content for Discover → Compare → Choose → Build → Learn.
- [ ] Checkpoint: seed validation is 100% clean and every feature uses real data.

## Phase 9 — SEO, Accessibility, Performance

- [ ] 40. Add route-specific metadata, canonicals, sitemap, and robots.
- [ ] 41. Audit semantic HTML, labels, focus, keyboard behavior, and contrast.
- [ ] 42. Audit every route at 375px, 768px, and 1280px.
- [ ] 43. Reduce client code, bundle weight, repeated database calls, and uncached catalog work.
- [ ] Checkpoint: SEO, accessibility, responsive, and performance acceptance criteria pass.

## Phase 10 — Complete Test Pass

- [ ] 44. Complete unit coverage for validation, catalog controls, recommendation, compatibility, URL, and storage logic.
- [ ] 45. Complete database integration coverage for migration, constraints, queries, and seed idempotency.
- [ ] 46. Complete Playwright flows for Explore, Detail, Compare, Recommend, Builder, Favorites, and Learning Paths.
- [ ] 47. Complete manual QA for theme, keyboard, console, malformed URLs, responsive layouts, and database failures.
- [ ] Final local gate: lint, typecheck, unit, database integration, build, and E2E pass with no critical console errors.

## Phase 11 — Production Deployment

- [ ] 48. Create an isolated Neon production branch.
- [ ] 49. Migrate and seed production with the validated data set.
- [ ] 50. Deploy and smoke-test a Vercel preview environment.
- [ ] 51. Promote the verified build to the public `.vercel.app` production URL.
- [ ] 52. Verify logs, console, mobile/desktop flows, free-tier usage, and document migrate/seed/redeploy/rollback handoff.
- [ ] Final checkpoint: public MVP acceptance criteria pass and V2 boundaries remain documented.

หมายเหตุการจัดเอกสาร 2026-10-23: ปรับเฉพาะลิงก์ออกแบบให้ตรงกับตำแหน่ง archive; ข้อเสนอและสถานะเดิมคงตามวันที่. สถานะปัจจุบันอ่าน [checklist กลาง](../../../tasks/todo.md).
