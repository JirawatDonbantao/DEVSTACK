import type { Difficulty, LearningPath, StackTemplate, Technology, TechnologyCategory, TechnologyScores } from "@/types/domain";
import { technologyDetails } from "./technology-details";

const baseScores: Record<Difficulty, TechnologyScores> = {
  beginner: { beginnerFriendly: 5, performance: 3, scalability: 3, seo: 3, realtime: 2, developmentSpeed: 5, ecosystem: 4, costEfficiency: 5 },
  intermediate: { beginnerFriendly: 3, performance: 4, scalability: 4, seo: 3, realtime: 3, developmentSpeed: 4, ecosystem: 4, costEfficiency: 4 },
  advanced: { beginnerFriendly: 2, performance: 5, scalability: 5, seo: 3, realtime: 4, developmentSpeed: 2, ecosystem: 4, costEfficiency: 3 },
};

type TechnologySpec = [string, string, TechnologyCategory, string, Difficulty, string[], string[], number, Partial<TechnologyScores>?];

function createTechnology([slug, name, category, summary, difficulty, languages, useCases, popularity, scoreOverrides = {}]: TechnologySpec): Technology {
  const detail = technologyDetails[slug];
  if (!detail) throw new Error(`Missing technology details for ${slug}`);
  // description/strengths/weaknesses below are legacy generated text kept for the DB contract tests.
  // The public site reads lib/technologies.ts, which uses technology-details.ts and reviewed samples instead.
  return {
    id: slug,
    slug,
    name,
    category,
    shortDescription: summary,
    description: `${name} is ${summary.charAt(0).toLowerCase()}${summary.slice(1)} It is commonly selected when its conventions and ecosystem fit the team's delivery goals.`,
    languages,
    difficulty,
    bestFor: useCases,
    notIdealFor: ["Projects whose constraints conflict with its primary design goals"],
    strengths: [difficulty === "beginner" ? "Approachable developer experience" : "Strong capabilities for its target workloads", "Established learning resources and community"],
    weaknesses: [difficulty === "advanced" ? "Requires deeper operational knowledge" : "May need additional tools as requirements grow"],
    useCases,
    worksWith: [],
    alternatives: [],
    tags: [...new Set([category, ...languages.map((language) => language.toLowerCase()), ...useCases.map((useCase) => useCase.toLowerCase())])],
    website: detail.website,
    documentation: detail.documentation,
    popularity,
    license: "Open source / service-specific",
    scores: { ...baseScores[difficulty], ...scoreOverrides },
  };
}

const specs: TechnologySpec[] = [
  ["javascript", "JavaScript", "language", "the language of the web platform.", "beginner", ["JavaScript"], ["Web App", "Frontend", "API"], 5],
  ["typescript", "TypeScript", "language", "JavaScript with static type checking for maintainable applications.", "intermediate", ["TypeScript"], ["Web App", "SaaS", "API"], 5],
  ["python", "Python", "language", "a readable general-purpose language with strong web and data ecosystems.", "beginner", ["Python"], ["API", "AI App", "Automation"], 5],
  ["php", "PHP", "language", "a pragmatic server-side language used across the web.", "beginner", ["PHP"], ["Web App", "E-Commerce", "CMS"], 4],
  ["java", "Java", "language", "a mature language for long-lived backend and enterprise systems.", "intermediate", ["Java"], ["Enterprise", "API", "Backend"], 5],
  ["csharp", "C#", "language", "a modern typed language for the .NET ecosystem.", "intermediate", ["C#"], ["Enterprise", "Web App", "API"], 4],
  ["go", "Go", "language", "a compact compiled language for network services and tooling.", "intermediate", ["Go"], ["API", "Cloud", "DevOps"], 4, { performance: 5 }],
  ["rust", "Rust", "language", "a systems language focused on performance and memory safety.", "advanced", ["Rust"], ["Systems", "API", "Tooling"], 4, { performance: 5 }],
  ["ruby", "Ruby", "language", "an expressive language optimized for developer productivity.", "beginner", ["Ruby"], ["Web App", "SaaS", "Prototype"], 3],
  ["dart", "Dart", "language", "a typed language designed for cross-platform application development.", "intermediate", ["Dart"], ["Mobile", "Web App"], 3],

  ["react", "React", "frontend", "a component library for interactive user interfaces.", "intermediate", ["JavaScript", "TypeScript"], ["Web App", "Dashboard", "SaaS"], 5],
  ["vue", "Vue", "frontend", "a progressive framework with an approachable component model.", "beginner", ["JavaScript", "TypeScript"], ["Web App", "Dashboard"], 5],
  ["svelte", "Svelte", "frontend", "a compiler-led framework with concise components and small runtime output.", "beginner", ["JavaScript", "TypeScript"], ["Web App", "Interactive UI"], 4, { performance: 5 }],
  ["angular", "Angular", "frontend", "a batteries-included frontend framework for structured applications.", "advanced", ["TypeScript"], ["Enterprise", "Dashboard"], 4],
  ["solidjs", "SolidJS", "frontend", "a reactive UI library with fine-grained updates.", "intermediate", ["JavaScript", "TypeScript"], ["Web App", "Performance"], 3, { performance: 5 }],
  ["alpinejs", "Alpine.js", "frontend", "a lightweight layer for adding behavior to server-rendered HTML.", "beginner", ["JavaScript"], ["Website", "Progressive Enhancement"], 3],

  ["nextjs", "Next.js", "fullstack", "a React framework for full-stack, server-rendered web applications.", "intermediate", ["JavaScript", "TypeScript"], ["SaaS", "E-Commerce", "Blog", "Portfolio"], 5, { seo: 5, developmentSpeed: 5 }],
  ["nuxt", "Nuxt", "fullstack", "a Vue framework for server-rendered and full-stack applications.", "intermediate", ["JavaScript", "TypeScript"], ["Web App", "Blog", "E-Commerce"], 4, { seo: 5 }],
  ["sveltekit", "SvelteKit", "fullstack", "a full-stack framework built around Svelte and web standards.", "intermediate", ["JavaScript", "TypeScript"], ["Web App", "Portfolio", "SaaS"], 4, { performance: 5, seo: 5 }],
  ["astro", "Astro", "fullstack", "a content-focused web framework that ships minimal client JavaScript.", "beginner", ["JavaScript", "TypeScript"], ["Portfolio", "Blog", "Documentation"], 4, { seo: 5, performance: 5 }],
  ["remix", "Remix", "fullstack", "a web framework centered on nested routes and web platform primitives.", "intermediate", ["JavaScript", "TypeScript"], ["Web App", "SaaS"], 3, { seo: 5 }],
  ["django", "Django", "fullstack", "a Python framework with an ORM, admin, and strong defaults.", "intermediate", ["Python"], ["Web App", "CMS", "SaaS"], 5],

  ["nodejs", "Node.js", "backend", "a JavaScript runtime for servers, tools, and network applications.", "intermediate", ["JavaScript", "TypeScript"], ["API", "Realtime", "Tooling"], 5, { realtime: 5 }],
  ["express", "Express", "backend", "a minimal Node.js framework for HTTP APIs and middleware.", "beginner", ["JavaScript", "TypeScript"], ["API", "Prototype"], 5],
  ["nestjs", "NestJS", "backend", "a structured Node.js framework for scalable server applications.", "advanced", ["TypeScript"], ["API", "Enterprise", "SaaS"], 4],
  ["fastapi", "FastAPI", "backend", "a typed Python framework for high-productivity APIs.", "beginner", ["Python"], ["API", "AI App"], 5, { performance: 4, developmentSpeed: 5 }],
  ["springboot", "Spring Boot", "backend", "a Java platform for production-grade services and enterprise systems.", "advanced", ["Java", "Kotlin"], ["Enterprise", "API"], 5],
  ["aspnetcore", "ASP.NET Core", "backend", "a cross-platform .NET framework for web APIs and applications.", "intermediate", ["C#"], ["Enterprise", "API", "Web App"], 5, { performance: 5 }],
  ["gin", "Gin", "backend", "a fast, compact HTTP framework for Go.", "intermediate", ["Go"], ["API", "Microservices"], 4, { performance: 5 }],

  ["postgresql", "PostgreSQL", "database", "a relational database for structured data and complex queries.", "intermediate", ["SQL"], ["SaaS", "E-Commerce", "API"], 5, { scalability: 5 }],
  ["mysql", "MySQL", "database", "a widely deployed relational database with a large hosting ecosystem.", "beginner", ["SQL"], ["Web App", "CMS", "E-Commerce"], 5],
  ["sqlite", "SQLite", "database", "an embedded relational database stored in a single file.", "beginner", ["SQL"], ["Prototype", "Mobile", "Small App"], 5, { beginnerFriendly: 5, costEfficiency: 5 }],
  ["mongodb", "MongoDB", "database", "a document database for flexible JSON-like data.", "beginner", ["JavaScript"], ["Web App", "Content", "Prototype"], 5],
  ["redis", "Redis", "database", "an in-memory data store for caching, queues, and realtime workloads.", "intermediate", ["Multiple"], ["Cache", "Realtime", "Queue"], 5, { realtime: 5, performance: 5 }],
  ["supabase", "Supabase", "database", "a hosted PostgreSQL platform with authentication, storage, and realtime APIs.", "beginner", ["SQL", "TypeScript"], ["Realtime", "SaaS", "Prototype"], 5, { realtime: 5, developmentSpeed: 5 }],
  ["firebase", "Firebase", "database", "a managed application platform with realtime data and client SDKs.", "beginner", ["JavaScript", "TypeScript"], ["Realtime", "Mobile", "Prototype"], 5, { realtime: 5 }],

  ["drizzle", "Drizzle ORM", "orm", "a TypeScript ORM with SQL-like queries and lightweight tooling.", "intermediate", ["TypeScript"], ["Web App", "SaaS", "API"], 5],
  ["prisma", "Prisma", "orm", "a type-safe ORM with a declarative schema and polished tooling.", "beginner", ["TypeScript"], ["Web App", "SaaS", "API"], 5],
  ["typeorm", "TypeORM", "orm", "a decorator-oriented ORM for TypeScript applications.", "intermediate", ["TypeScript"], ["API", "Enterprise"], 4],
  ["sqlalchemy", "SQLAlchemy", "orm", "a comprehensive Python SQL toolkit and ORM.", "intermediate", ["Python"], ["API", "Data App"], 5],
  ["hibernate", "Hibernate", "orm", "a mature object-relational mapper for Java applications.", "advanced", ["Java"], ["Enterprise", "API"], 5],

  ["tailwindcss", "Tailwind CSS", "ui", "a utility-first CSS framework for composing custom interfaces.", "beginner", ["CSS"], ["Web App", "Design System"], 5],
  ["bootstrap", "Bootstrap", "ui", "a component-oriented CSS toolkit for rapidly assembling interfaces.", "beginner", ["CSS", "JavaScript"], ["Prototype", "Dashboard"], 5],
  ["shadcn", "shadcn/ui", "ui", "a collection of accessible component source code for React projects.", "intermediate", ["TypeScript", "React"], ["Web App", "Design System"], 5],
  ["materialui", "Material UI", "ui", "a React component library implementing Material Design.", "beginner", ["JavaScript", "TypeScript"], ["Dashboard", "Web App"], 5],
  ["chakraui", "Chakra UI", "ui", "an accessible React component system with style props.", "beginner", ["JavaScript", "TypeScript"], ["Web App", "Prototype"], 4],
  ["antdesign", "Ant Design", "ui", "an extensive React UI system for data-heavy business applications.", "intermediate", ["JavaScript", "TypeScript"], ["Dashboard", "Enterprise"], 4],

  ["vitest", "Vitest", "testing", "a fast unit test runner designed for modern JavaScript projects.", "beginner", ["JavaScript", "TypeScript"], ["Unit Testing", "Component Testing"], 5],
  ["jest", "Jest", "testing", "a mature JavaScript testing framework with a broad ecosystem.", "beginner", ["JavaScript", "TypeScript"], ["Unit Testing"], 5],
  ["playwright", "Playwright", "testing", "a browser automation framework for reliable end-to-end tests.", "intermediate", ["JavaScript", "TypeScript"], ["E2E", "Browser Testing"], 5],
  ["cypress", "Cypress", "testing", "an interactive browser testing framework for web applications.", "beginner", ["JavaScript", "TypeScript"], ["E2E", "Component Testing"], 5],
  ["pytest", "Pytest", "testing", "a concise Python testing framework with a rich plugin ecosystem.", "beginner", ["Python"], ["Unit Testing", "API Testing"], 5],

  ["vite", "Vite", "tooling", "a fast development server and build tool for modern web projects.", "beginner", ["JavaScript", "TypeScript"], ["Frontend", "Library"], 5],
  ["webpack", "Webpack", "tooling", "a highly configurable JavaScript module bundler.", "advanced", ["JavaScript"], ["Frontend", "Legacy App"], 5],
  ["eslint", "ESLint", "tooling", "a configurable static analysis tool for JavaScript and TypeScript.", "beginner", ["JavaScript", "TypeScript"], ["Code Quality"], 5],
  ["turborepo", "Turborepo", "tooling", "a build system for JavaScript and TypeScript monorepos.", "intermediate", ["JavaScript", "TypeScript"], ["Monorepo", "Build"], 4],

  ["docker", "Docker", "devops", "a container platform for reproducible application environments.", "intermediate", ["Multiple"], ["Deployment", "Development"], 5],
  ["githubactions", "GitHub Actions", "devops", "an automation platform integrated with GitHub repositories.", "intermediate", ["YAML"], ["CI/CD", "Automation"], 5],
  ["kubernetes", "Kubernetes", "devops", "an orchestration platform for containerized workloads.", "advanced", ["YAML"], ["Cloud", "Enterprise"], 5],
  ["terraform", "Terraform", "devops", "an infrastructure-as-code tool for managing cloud resources.", "advanced", ["HCL"], ["Cloud", "Infrastructure"], 5],

  ["vercel", "Vercel", "hosting", "a frontend cloud optimized for Next.js and web deployments.", "beginner", ["JavaScript", "TypeScript"], ["Deployment", "SaaS", "Portfolio"], 5, { developmentSpeed: 5 }],
  ["cloudflare", "Cloudflare", "hosting", "a global application network with edge compute and security services.", "intermediate", ["JavaScript", "TypeScript"], ["Edge", "Deployment", "Security"], 5],
  ["netlify", "Netlify", "hosting", "a web platform for static sites and serverless applications.", "beginner", ["JavaScript", "TypeScript"], ["Deployment", "Portfolio"], 4],
  ["render", "Render", "hosting", "a managed platform for web services, jobs, and databases.", "beginner", ["Multiple"], ["Deployment", "API"], 4],
  ["railway", "Railway", "hosting", "a developer platform for deploying applications and databases quickly.", "beginner", ["Multiple"], ["Deployment", "Prototype"], 4],

  ["aws", "Amazon Web Services", "cloud", "a broad cloud platform for infrastructure and managed services.", "advanced", ["Multiple"], ["Cloud", "Enterprise", "Scalability"], 5],
  ["googlecloud", "Google Cloud", "cloud", "a cloud platform with strong data, AI, and container services.", "advanced", ["Multiple"], ["Cloud", "AI App", "Data"], 5],
  ["azure", "Microsoft Azure", "cloud", "a cloud platform integrated with Microsoft and enterprise ecosystems.", "advanced", ["Multiple"], ["Cloud", "Enterprise", ".NET"], 5],

  ["git", "Git", "version-control", "a distributed version control system for tracking source changes.", "beginner", ["Multiple"], ["Version Control", "Collaboration"], 5],
  ["github", "GitHub", "version-control", "a collaboration platform for Git repositories and software delivery.", "beginner", ["Multiple"], ["Version Control", "CI/CD"], 5],
  ["postman", "Postman", "api-tool", "a collaborative client and platform for designing and testing APIs.", "beginner", ["Multiple"], ["API Testing", "Documentation"], 5],
  ["openapi", "OpenAPI", "api-tool", "a standard format for describing HTTP APIs and generating tooling.", "intermediate", ["YAML", "JSON"], ["API", "Documentation"], 5],
];

export const technologies = specs.map(createTechnology);

export const stackTemplates: StackTemplate[] = [
  ["beginner-portfolio", "Beginner Portfolio", "A fast, low-maintenance personal site.", "beginner", ["Portfolio"], [["Framework", "astro"], ["UI", "tailwindcss"], ["Deployment", "vercel"]]],
  ["modern-full-stack", "Modern Full Stack", "A typed React stack for product applications.", "intermediate", ["SaaS", "Web App"], [["Language", "typescript"], ["Framework", "nextjs"], ["Database", "postgresql"], ["ORM", "drizzle"], ["UI", "shadcn"], ["Deployment", "vercel"]]],
  ["simple-blog", "Simple Blog", "A content-first stack with excellent delivery performance.", "beginner", ["Blog"], [["Framework", "astro"], ["UI", "tailwindcss"], ["Deployment", "netlify"]]],
  ["saas-starter", "SaaS Starter", "A maintainable foundation for a subscription product.", "intermediate", ["SaaS"], [["Language", "typescript"], ["Framework", "nextjs"], ["Database", "postgresql"], ["ORM", "prisma"], ["Deployment", "vercel"]]],
  ["rest-api", "REST API", "A productive Python API with relational storage.", "beginner", ["API"], [["Language", "python"], ["Backend", "fastapi"], ["Database", "postgresql"], ["ORM", "sqlalchemy"]]],
  ["realtime-app", "Realtime App", "A web application with managed realtime data.", "intermediate", ["Realtime"], [["Framework", "nextjs"], ["Database", "supabase"], ["UI", "tailwindcss"], ["Deployment", "vercel"]]],
  ["ecommerce", "E-Commerce", "A search-friendly commerce application foundation.", "intermediate", ["E-Commerce"], [["Framework", "nextjs"], ["Database", "postgresql"], ["ORM", "drizzle"], ["Deployment", "vercel"]]],
  ["python-web", "Python Web App", "A balanced React and Python application stack.", "intermediate", ["Web App"], [["Frontend", "react"], ["Backend", "fastapi"], ["Database", "postgresql"], ["Deployment", "render"]]],
  ["php-web", "PHP Web App", "A pragmatic server-rendered application stack.", "intermediate", ["Web App"], [["Language", "php"], ["Database", "mysql"], ["UI", "tailwindcss"]]],
  ["java-enterprise", "Java Enterprise", "A structured stack for long-lived organizational systems.", "advanced", ["Enterprise"], [["Frontend", "angular"], ["Backend", "springboot"], ["Database", "postgresql"], ["ORM", "hibernate"]]],
  ["dotnet-web", ".NET Web App", "A typed Microsoft-oriented web application stack.", "intermediate", ["Enterprise", "Web App"], [["Frontend", "react"], ["Backend", "aspnetcore"], ["Database", "postgresql"], ["Cloud", "azure"]]],
  ["static-docs", "Static Documentation Site", "A fast documentation site with minimal operations.", "beginner", ["Documentation"], [["Framework", "astro"], ["UI", "tailwindcss"], ["Deployment", "cloudflare"]]],
].map(([slug, name, description, difficulty, suitableFor, pairs]) => ({
  slug: slug as string,
  name: name as string,
  description: description as string,
  difficulty: difficulty as Difficulty,
  suitableFor: suitableFor as string[],
  technologies: (pairs as string[][]).map(([role, technologySlug]) => ({ role, technologySlug })),
  pros: ["Uses well-documented tools", "Components have clear responsibilities"],
  cons: ["Still requires project-specific validation and operational choices"],
  rationale: "This combination balances delivery speed, maintainability, and ecosystem support for its target projects.",
}));

export const comparisonPresets = [
  { slug: "react-vue-svelte", name: "React vs Vue vs Svelte", items: ["react", "vue", "svelte"] },
  { slug: "next-nuxt-sveltekit", name: "Next.js vs Nuxt vs SvelteKit", items: ["nextjs", "nuxt", "sveltekit"] },
  { slug: "postgres-mysql-mongo", name: "PostgreSQL vs MySQL vs MongoDB", items: ["postgresql", "mysql", "mongodb"] },
  { slug: "tailwind-bootstrap", name: "Tailwind CSS vs Bootstrap", items: ["tailwindcss", "bootstrap"] },
  { slug: "fastapi-django", name: "FastAPI vs Django", items: ["fastapi", "django"] },
  { slug: "express-nest", name: "Express vs NestJS", items: ["express", "nestjs"] },
];

export const compatibilityRules = [
  { left: "nextjs", right: "vercel", status: "compatible", note: "First-class deployment workflow." },
  { left: "nextjs", right: "drizzle", status: "compatible", note: "Works well in server-side TypeScript applications." },
  { left: "drizzle", right: "postgresql", status: "compatible", note: "A direct, type-safe relational pairing." },
  { left: "prisma", right: "postgresql", status: "compatible", note: "Widely used with relational applications." },
  { left: "fastapi", right: "sqlalchemy", status: "compatible", note: "A common typed Python API combination." },
  { left: "react", right: "tailwindcss", status: "compatible", note: "Composable UI and utility styling." },
  { left: "angular", right: "shadcn", status: "incompatible", note: "shadcn/ui targets React projects." },
] as const;

const path = (slug: string, title: string, description: string, difficulty: Difficulty, outcome: string, estimatedHours: number, items: [string, string, string?][]): LearningPath => ({
  slug, title, description, difficulty, outcome, estimatedHours,
  steps: items.map(([stepTitle, stepDescription, technologySlug]) => ({ title: stepTitle, description: stepDescription, technologySlug })),
});

export const learningPaths: LearningPath[] = [
  path("frontend-fundamentals", "Frontend Fundamentals", "Build a durable base before choosing a framework.", "beginner", "Create accessible, responsive websites.", 45, [["HTML structure", "Learn semantic documents."], ["CSS layout", "Practice responsive layout."], ["JavaScript basics", "Add behavior with the language of the web.", "javascript"], ["Git workflow", "Track and review changes.", "git"], ["Ship a portfolio", "Deploy a complete website.", "vercel"]]),
  path("react-nextjs", "React and Next.js", "Move from components to production full-stack React.", "intermediate", "Build and deploy a search-friendly web application.", 60, [["Modern JavaScript", "Review modules and async code.", "javascript"], ["TypeScript", "Model application data.", "typescript"], ["React", "Build composable interfaces.", "react"], ["Next.js", "Add routing and server rendering.", "nextjs"], ["Testing", "Protect critical behavior.", "vitest"], ["Deployment", "Ship with production checks.", "vercel"]]),
  path("rest-api", "REST API Engineering", "Design, implement, test, and document an HTTP API.", "intermediate", "Deliver a tested relational API.", 50, [["HTTP fundamentals", "Understand methods, status, and caching."], ["API contracts", "Describe requests and responses.", "openapi"], ["Backend framework", "Implement handlers.", "fastapi"], ["Relational data", "Model persistent state.", "postgresql"], ["Data access", "Use transactions and queries.", "sqlalchemy"], ["API testing", "Verify behavior and failure modes.", "pytest"]]),
  path("python-fastapi", "Python and FastAPI", "Build typed Python services for web and AI products.", "beginner", "Deploy a maintainable Python API.", 48, [["Python", "Learn functions, modules, and typing.", "python"], ["FastAPI", "Create typed endpoints.", "fastapi"], ["PostgreSQL", "Store relational data.", "postgresql"], ["SQLAlchemy", "Connect application and database.", "sqlalchemy"], ["Pytest", "Test core and API behavior.", "pytest"]]),
  path("php-web", "PHP Web Development", "Build pragmatic database-backed web applications.", "beginner", "Create and deploy a PHP web app.", 52, [["PHP language", "Learn request-oriented server code.", "php"], ["Relational SQL", "Model application data.", "mysql"], ["UI styling", "Build responsive interfaces.", "tailwindcss"], ["API testing", "Exercise endpoints.", "postman"]]),
  path("java-spring", "Java and Spring", "Develop structured services for long-lived systems.", "advanced", "Build a production-oriented Java backend.", 80, [["Java", "Master types, collections, and concurrency.", "java"], ["Spring Boot", "Structure web services.", "springboot"], ["Hibernate", "Map relational data.", "hibernate"], ["PostgreSQL", "Design reliable schemas.", "postgresql"], ["Docker", "Package the service.", "docker"]]),
  path("dotnet-web", ".NET Web Development", "Build typed web APIs in the Microsoft ecosystem.", "intermediate", "Ship a tested .NET web service.", 65, [["C#", "Learn modern language features.", "csharp"], ["ASP.NET Core", "Build APIs and middleware.", "aspnetcore"], ["PostgreSQL", "Persist relational data.", "postgresql"], ["React", "Build a client application.", "react"], ["Azure", "Understand deployment choices.", "azure"]]),
  path("fullstack-saas", "Full-stack SaaS", "Combine product UI, application logic, data, and deployment.", "intermediate", "Build a production-ready SaaS foundation.", 90, [["TypeScript", "Share reliable domain models.", "typescript"], ["Next.js", "Build the full-stack application.", "nextjs"], ["PostgreSQL", "Design product data.", "postgresql"], ["Drizzle", "Keep queries type-safe.", "drizzle"], ["shadcn/ui", "Compose accessible product UI.", "shadcn"], ["Playwright", "Protect critical customer flows.", "playwright"], ["Vercel", "Deploy and observe the application.", "vercel"]]),
];

export const categoryLabels: Record<TechnologyCategory, string> = {
  language: "Languages", frontend: "Frontend", fullstack: "Full-stack frameworks", backend: "Backend",
  database: "Databases", orm: "ORM & data access", ui: "CSS & UI", testing: "Testing",
  tooling: "Build & tooling", devops: "DevOps", hosting: "Hosting", cloud: "Cloud",
  "version-control": "Version control", "api-tool": "API tools",
};
