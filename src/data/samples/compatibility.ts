import type { ContentCompatibility } from "@/types/content";
import { sampleCheckedOn } from "./sources";

export type SampleCompatibility = ContentCompatibility;

export const sampleCompatibility: readonly SampleCompatibility[] = [
  {
    id: "typescript-nextjs", leftSlug: "typescript", rightSlug: "nextjs", status: "compatible", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "Language support, not a tested compiler/framework tuple.",
    reason: "Next.js documents built-in TypeScript support.", evidenceRefs: ["next-typescript"],
    conditions: ["Choose supported compiler/framework versions and type-check the actual project."],
  },
  {
    id: "javascript-react", leftSlug: "javascript", rightSlug: "react", status: "compatible", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "Component implementation language.", reason: "The React quick start defines components as JavaScript functions.", evidenceRefs: ["react-quick-start"],
    conditions: ["Choose a build/runtime environment; this pair does not provide an API server."],
  },
  {
    id: "typescript-react", leftSlug: "typescript", rightSlug: "react", status: "needs-configuration", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "JSX and React web type definitions.", reason: "React documents TypeScript with JSX configuration and React type packages.", evidenceRefs: ["react-typescript"],
    conditions: ["Configure JSX and install matching React type definitions."],
  },
  {
    id: "python-fastapi", leftSlug: "python", rightSlug: "fastapi", status: "compatible", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "Python implementation language; tutorial examples, no newest-interpreter certification.",
    reason: "FastAPI's first endpoint is implemented in Python.", evidenceRefs: ["fastapi-first-steps"],
    conditions: ["Select and test compatible Python, FastAPI and Pydantic versions."],
  },
  {
    id: "nextjs-drizzle", leftSlug: "nextjs", rightSlug: "drizzle", status: "needs-configuration", critical: true, checkedOn: sampleCheckedOn,
    basis: "inferred", scope: "Server-side Next.js plus TypeScript ORM/Node PostgreSQL driver; not an Edge or pinned-version guarantee.",
    reason: "Server-side ORM access and Drizzle's documented Node PostgreSQL drivers support this architectural composition; no integration was executed.", evidenceRefs: ["next-server-orm", "drizzle-overview", "drizzle-postgresql"],
    conditions: ["Use a server-only Node-compatible runtime and an appropriate PostgreSQL driver.", "Review connection pooling, secrets and migration/version differences before implementation."],
  },
  {
    id: "drizzle-postgresql", leftSlug: "drizzle", rightSlug: "postgresql", status: "needs-configuration", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "Named PostgreSQL drivers; rolling docs use RC setup examples.", reason: "Drizzle documents PostgreSQL connections through node-postgres or postgres.js.", evidenceRefs: ["drizzle-postgresql"],
    conditions: ["Choose a driver, connection configuration and schema/migration policy for the actual installed versions."],
  },
  {
    id: "nextjs-vercel", leftSlug: "nextjs", rightSlug: "vercel", status: "needs-configuration", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "Next.js deployment only; database remains a separate provisioned service.", reason: "Vercel documents its Next.js framework and server rendering integration.", evidenceRefs: ["vercel-nextjs"],
    conditions: ["Review project settings, secrets, database connectivity, runtime regions and current plan limits before deployment."],
  },
  {
    id: "react-fastapi", leftSlug: "react", rightSlug: "fastapi", status: "needs-configuration", critical: true, checkedOn: sampleCheckedOn,
    basis: "inferred", scope: "Separate browser UI and Python HTTP API; framework-neutral integration, not a special adapter.",
    reason: "React's data-fetching guidance and FastAPI's browser-origin guidance support a separate HTTP boundary.", evidenceRefs: ["react-fetch-effects", "fastapi-cors"],
    conditions: ["Agree request/response/error contracts and show loading/failure states.", "For different browser/API origins configure an explicit CORS policy; add authentication separately."],
  },
  {
    id: "sqlalchemy-postgresql", leftSlug: "sqlalchemy", rightSlug: "postgresql", status: "needs-configuration", critical: true, checkedOn: sampleCheckedOn,
    basis: "documented", scope: "SQLAlchemy 2.1 psycopg dialect; no live database/driver tuple verified.", reason: "The PostgreSQL dialect documents psycopg engine and connection URL choices.", evidenceRefs: ["sqlalchemy-postgresql"],
    conditions: ["Use explicit postgresql+psycopg URLs rather than ambiguous default-driver wording.", "Choose a consistent sync/async engine and session model, then verify the installed tuple."],
  },
  {
    id: "fastapi-sqlalchemy", leftSlug: "fastapi", rightSlug: "sqlalchemy", status: "unknown", critical: true, checkedOn: sampleCheckedOn,
    basis: "unresolved", scope: "Direct current integration tuple, distinct from SQLModel.", reason: "The reviewed FastAPI SQL tutorial implements SQLModel; direct SQLAlchemy integration has not been established for this sample.", evidenceRefs: ["fastapi-sql-databases"],
    conditions: ["Obtain scoped direct integration evidence and verify request/session/driver behavior before using this critical pair in a recommendation."],
  },
];
