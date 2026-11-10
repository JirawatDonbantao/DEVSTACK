# DEVSTACK — Product context

> Discovery snapshot dated 2026-10-14. For current design acceptance, implementation status and evidence, start at [docs/README.md](docs/README.md). The observations below retain their original date.

<!-- impeccable:product-schema 1 -->

Recorded 2026-10-14 (Asia/Bangkok). This records product facts from the existing brief and delivery plan. Design proposals and unvalidated hypotheses live in `docs/design/`; they are not approved visual decisions.

## Platform

web

## Users

The original brief identifies beginner developers, students choosing a project stack, junior developers comparing options, and experienced developers exploring alternatives. Prioritizing beginners and students in the primary journey is a design proposal, not a finding from user interviews.

## Product Purpose

Help people answer: “For what I want to build, which technologies should I use, and why?” Connect technology discovery, contextual comparisons, explained recommendations, stack composition, and learning paths.

## Operating Context

Users may arrive with a project idea, a technology name, or a shortlist. They should be able to move between those entry points without restarting their decision. The product uses English copy; project communication is Thai.

## Capabilities and Constraints

- Planned MVP: Explore/search/filter/detail, stack templates/detail, compare 2–3 technologies, rule-based recommendations, eight-role stack builder, shareable URLs, local favorites, learning paths and local progress, About, responsive light/dark UI, and recovery states.
- No login, accounts, cloud synchronization of personal data, admin UI, or AI API in the MVP.
- Recommendation technology scores use 1–5 fields; recommendation match scores use 0–100. Neither is verified benchmark evidence or a probability of project success.
- Compatibility must distinguish supported, configuration required, incompatible, and absence of evidence. Unknown pairs must not be presented as proven compatible or automatically blocked.
- The current delivery plan governs implementation: JavaScript/JSX UI, TypeScript contracts/core logic, Next.js App Router, Tailwind/Radix, Neon PostgreSQL/Drizzle, and Vercel. It supersedes the original static-data-first implementation direction.
- Existing engineering phase gates remain in force. Design work can specify future behavior without claiming that behavior is implemented.

## Brand Commitments

DEVSTACK is the current working name. The brief calls for a clean, readable, restrained developer tool, combining documentation, discovery, and decision support. Copy should explain technical terms without talking down to beginners. Avoid universal “best tool” claims.

## Evidence on Hand

- `DEVSTACK_CODEX_PROJECT_PLAN.md`: original product intent, audiences, functionality, voice, and design constraints.
- `tasks/plan.md` and `tasks/todo.md`: current delivery scope, dependencies, and implementation status.
- `src/types/domain.ts`, `src/data/catalog.ts`, `src/lib/`: contracts, seed content, and initial logic.
- Catalog exports inspected during discovery: 72 technologies across 14 categories, 12 stacks, 6 comparison presets, 8 learning paths, 7 explicit compatibility rules.
- Home, theme, navigation, primitives, and shared states exist. Most feature routes remain previews; technology/stack/learning-path detail routes are absent at discovery.
- Seed descriptions, scores, links, and licensing statements require editorial verification. No user interviews, behavioral analytics, customer testimonials, or benchmark evidence were supplied or conducted.

## Product Principles

1. Start from the user's project and explain each tool's responsibility.
2. Show reasons and trade-offs alongside every recommendation.
3. Preserve a useful next step between discovery, comparison, building, and learning.
4. Make uncertainty visible and actionable.
5. Keep the MVP usable without an account.

## Accessibility & Inclusion

The brief requires semantic structure, keyboard navigation, visible focus, labeled controls, and sufficient contrast. Both themes and smartphone-to-desktop layouts are required. Detailed accessibility acceptance targets are proposals in the design plan and must be verified in the implemented browser experience.
