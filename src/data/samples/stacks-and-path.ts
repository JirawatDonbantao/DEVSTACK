import type { ContentReview, ReviewedLearningPath, ReviewedStack } from "@/types/content";
import { sampleCheckedOn } from "./sources";

type SampleReview = ContentReview & { publicationStatus: "unpublished" };
export type SampleStack = ReviewedStack & SampleReview;
export type SampleLearningPath = ReviewedLearningPath & SampleReview;
const review: SampleReview = { reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: sampleCheckedOn };

export const sampleStacks: readonly SampleStack[] = [
  {
    ...review, slug: "nextjs-integrated", name: "Integrated Next.js application",
    description: "A TypeScript React framework with HTTP handlers, PostgreSQL persistence and an optional managed deployment choice.",
    selections: [{ role: "language", technologySlug: "typescript" }, { role: "frontend", technologySlug: "nextjs" }, { role: "database", technologySlug: "postgresql" }, { role: "orm", technologySlug: "drizzle" }, { role: "deployment", technologySlug: "vercel" }],
    requiredRoles: ["language", "frontend", "backend", "database", "orm"],
    architecture: { kind: "integrated", languageRole: "backend", explanation: "Next.js is selected once; its server handlers supply implicit backend coverage. TypeScript implements that framework's server code." },
    compatibilityRefs: ["typescript-nextjs", "nextjs-drizzle", "drizzle-postgresql", "nextjs-vercel"],
    rationale: "Use one framework boundary for a small UI and server workflow. The ORM integration is an explicitly scoped architectural inference that still needs runtime verification.",
    tradeoffs: ["The database is a separate service; Vercel is not the PostgreSQL engine.", "Choose a Node-compatible server driver/runtime and validate the actual version tuple; no deployment has been tested.", "UI and testing tools are additional optional decisions, not required slots."],
    relatedPathSlugs: [],
  },
  {
    ...review, slug: "react-python-api", name: "React with a separate Python API",
    description: "A JavaScript React browser interface communicating with a separately implemented FastAPI backend.",
    selections: [{ role: "language", technologySlug: "python" }, { role: "frontend", technologySlug: "react" }, { role: "backend", technologySlug: "fastapi" }],
    requiredRoles: ["language", "frontend", "backend"],
    architecture: { kind: "separate-backend", languageRole: "backend", explanation: "The language slot identifies Python for FastAPI. React's JavaScript UI is a separate browser implementation; the two communicate over HTTP." },
    compatibilityRefs: ["python-fastapi", "react-fastapi"],
    rationale: "Keep a browser UI and Python API independently understandable when Python is a project requirement. The HTTP/CORS composition is an inference from the two official guides.",
    tradeoffs: ["Two build/runtime boundaries require shared API/error contracts and deliberate origin/authentication configuration.", "Persistence and hosting are undecided. No database, ORM or Vercel support for the Python service is implied."],
    relatedPathSlugs: ["python-api-foundations"],
  },
  {
    ...review, slug: "python-api", name: "Python HTTP API foundations",
    description: "A small FastAPI service for learning JSON endpoints, typed input and request tests.",
    selections: [{ role: "language", technologySlug: "python" }, { role: "backend", technologySlug: "fastapi" }],
    requiredRoles: ["language", "backend"],
    architecture: { kind: "api", languageRole: "backend", explanation: "Python implements the only selected backend. No browser frontend or implicit framework backend is added." },
    compatibilityRefs: ["python-fastapi"],
    rationale: "Start with the smallest coherent HTTP learning task; choose persistence and deployment only after their constraints are known.",
    tradeoffs: ["This is not a persistent production starter: no database, authentication, secrets policy or deployment tuple is supplied.", "Python endpoint testing follows the FastAPI TestClient/pytest reading; the Vitest sample record is for JavaScript/TypeScript."],
    relatedPathSlugs: ["python-api-foundations"],
  },
];

export const sampleLearningPaths: readonly SampleLearningPath[] = [
  {
    ...review, slug: "python-api-foundations", title: "Build and explain a small Python HTTP API", difficulty: "beginner",
    description: "Practice Python, typed HTTP input, dependency cleanup and endpoint tests before choosing persistence or deployment.",
    prerequisites: ["Basic programming familiarity: variables, branches and functions.", "Ability to use a terminal and install a supported Python interpreter in a disposable learning environment."],
    outcomes: ["Explain a JSON endpoint and its OpenAPI description.", "Demonstrate valid/invalid request behavior and resource cleanup.", "Write endpoint assertions and describe a separate browser/API origin boundary."],
    estimatedHours: { minimum: 12, maximum: 20, basis: "editorial-estimate" },
    relatedTechnologySlugs: ["python", "fastapi", "react"], relatedStackSlugs: ["python-api", "react-python-api"],
    steps: [
      {
        key: "python-api-foundations-python-basics", title: "Practice Python data and functions",
        objective: "Use functions, collections and exceptions to describe a small data transformation.",
        exercise: "Write a function that transforms a list of records and reports invalid input; explain the error path.",
        technologySlugs: ["python"], evidenceRefs: ["python-tutorial"],
      },
      {
        key: "python-api-foundations-isolated-environment", title: "Isolate the learning environment",
        objective: "Distinguish the chosen interpreter, environment and installed package set.",
        exercise: "Create a disposable environment and record its interpreter/package versions; do not use production credentials.",
        technologySlugs: ["python"], evidenceRefs: ["python-venv"],
      },
      {
        key: "python-api-foundations-json-endpoint", title: "Create and inspect a JSON endpoint",
        objective: "Connect a Python function, HTTP route, JSON response and generated API schema.",
        exercise: "Implement one local endpoint and compare its response with the interactive documentation/OpenAPI description.",
        technologySlugs: ["fastapi"], evidenceRefs: ["fastapi-first-steps"],
      },
      {
        key: "python-api-foundations-type-hints", title: "Describe values with type hints",
        objective: "Read and explain annotations for scalar values and collections before using API models.",
        exercise: "Annotate a function's inputs/output and explain what the hints describe versus what a running request must validate.",
        technologySlugs: ["python", "fastapi"], evidenceRefs: ["fastapi-python-types"],
      },
      {
        key: "python-api-foundations-body-validation", title: "Validate request bodies",
        objective: "Use a declared body model and distinguish accepted input from a validation error.",
        exercise: "Send one valid and one invalid body, then explain the returned status and schema constraints.",
        technologySlugs: ["fastapi"], evidenceRefs: ["fastapi-request-body"],
      },
      {
        key: "python-api-foundations-dependency-cleanup", title: "Manage dependency cleanup",
        objective: "Explain setup, yield and teardown across successful and failed requests.",
        exercise: "Use a disposable resource to demonstrate cleanup on success and exception; this exercise does not establish SQLAlchemy integration.",
        technologySlugs: ["fastapi"], evidenceRefs: ["fastapi-yield-dependencies"],
      },
      {
        key: "python-api-foundations-endpoint-tests", title: "Assert the HTTP behavior",
        objective: "Turn the endpoint's valid and invalid request expectations into executable assertions.",
        exercise: "Follow TestClient/pytest guidance to assert response status and JSON fields; include a malformed-input case.",
        technologySlugs: ["fastapi", "python"], evidenceRefs: ["fastapi-testing"],
      },
      {
        key: "python-api-foundations-browser-boundary", title: "Explain a separate browser client",
        objective: "Distinguish frontend/backend languages and understand origin rules, loading/errors and obsolete responses.",
        exercise: "Sketch a React-to-API request, choose explicit development origins and explain cleanup/error states; CORS does not supply authentication.",
        technologySlugs: ["react", "fastapi"], evidenceRefs: ["react-fetch-effects", "fastapi-cors"],
      },
    ],
  },
];
