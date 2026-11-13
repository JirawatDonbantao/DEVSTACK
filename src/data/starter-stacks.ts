// Six starter stacks for v1. Each lists tools in the order a request travels (browser → server → data → hosting)
// and says why each one is there. Editorial guidance, not tested deployments. "nextjs-fullstack" and
// "react-python-api" follow the source-reviewed samples in data/samples/stacks-and-path.ts.

// Answers used by the Recommend questions (lib/stack-recommender.ts).
export type ProjectTypeId = "content" | "webapp" | "api" | "realtime" | "data-ai" | "enterprise";
export type LanguageId = "javascript" | "python" | "java";

export type StarterStack = {
  slug: string;
  name: string;
  /** Short label for how the pieces are arranged. */
  tagline: string;
  description: string;
  projectTypes: string[];
  level: "beginner" | "intermediate" | "advanced";
  tools: { slug: string; job: string; why: string }[];
  why: string;
  beforeYouUse: string[];
  tradeoffs: string[];
  basedOnReviewedSample: boolean;
  /** Project types this stack suits, best fit first; and the language the visitor mainly writes in it. */
  fits: { projectTypes: ProjectTypeId[]; language: LanguageId };
};

export const starterStacks: StarterStack[] = [
  {
    slug: "portfolio-site",
    name: "Portfolio or blog",
    tagline: "Static content site",
    description: "A fast personal site for projects, writing or documentation.",
    projectTypes: ["Portfolio", "Blog", "Documentation"],
    level: "beginner",
    tools: [
      { slug: "astro", job: "Pages and content", why: "Turns Markdown and components into plain HTML pages that load quickly." },
      { slug: "tailwindcss", job: "Styling", why: "Lets you build a custom look without writing a separate stylesheet for every page." },
      { slug: "vercel", job: "Hosting", why: "Deploys from your Git repository and gives each change a preview link." },
    ],
    why: "A portfolio is mostly content. Shipping HTML with little JavaScript keeps it fast and cheap to host, and there is no server or database to maintain.",
    beforeYouUse: ["There is no database: content lives in files in your repository.", "A contact form needs a separate form service or a small serverless function."],
    tradeoffs: ["App-like features such as logins or dashboards need extra pieces later.", "Netlify or Cloudflare Pages are equally reasonable hosts for a static site."],
    basedOnReviewedSample: false,
    fits: { projectTypes: ["content"], language: "javascript" },
  },
  {
    slug: "nextjs-fullstack",
    name: "Next.js full-stack app",
    tagline: "Web + server in one project",
    description: "One TypeScript project for the interface and server code, with a relational database.",
    projectTypes: ["Web app", "SaaS", "Final-year project"],
    level: "intermediate",
    tools: [
      { slug: "typescript", job: "Language", why: "Shared types catch mistakes between pages, server code and database queries." },
      { slug: "nextjs", job: "Browser UI + server", why: "Pages, routing and API handlers live in one framework, so there is one app to run and deploy." },
      { slug: "drizzle", job: "Data access", why: "Type-safe queries that still read like SQL." },
      { slug: "postgresql", job: "Database", why: "Reliable relational storage for users, orders and anything with relationships." },
      { slug: "vercel", job: "Hosting", why: "Has a documented Next.js integration with preview deployments." },
    ],
    why: "Keeping the UI and server in one framework is the shortest path from idea to a working full-stack app, and TypeScript connects every layer.",
    beforeYouUse: ["PostgreSQL runs as a separate service (for example Neon or Supabase); Vercel does not host the database.", "Authentication, file uploads and email are separate choices."],
    tradeoffs: ["You need to understand Next.js rendering modes and where code runs.", "Choose a database driver that works with your hosting runtime and test it early."],
    basedOnReviewedSample: true,
    fits: { projectTypes: ["webapp", "content"], language: "javascript" },
  },
  {
    slug: "react-python-api",
    name: "React + Python API",
    tagline: "Separate browser and server",
    description: "A React interface talking to a FastAPI service over HTTP.",
    projectTypes: ["Web app", "AI or data app"],
    level: "intermediate",
    tools: [
      { slug: "react", job: "Browser UI", why: "Builds the interactive screens people use." },
      { slug: "python", job: "Server language", why: "Lets the server use Python’s data and AI libraries." },
      { slug: "fastapi", job: "Server", why: "Validates request data with Python types and generates API docs automatically." },
    ],
    why: "Use this when the project needs Python on the server, for example for data processing or machine learning, but you still want a modern interactive UI.",
    beforeYouUse: ["Define the API requests and responses and configure CORS so the browser may call the API.", "A database and hosting are still undecided in this starter."],
    tradeoffs: ["Two projects, two languages and two deployments to keep in sync.", "Errors and authentication must be designed across the HTTP boundary."],
    basedOnReviewedSample: true,
    fits: { projectTypes: ["data-ai", "webapp"], language: "python" },
  },
  {
    slug: "node-rest-api",
    name: "Node.js REST API",
    tagline: "API only, JavaScript",
    description: "An HTTP API in JavaScript or TypeScript with a relational database.",
    projectTypes: ["API", "Mobile app backend"],
    level: "beginner",
    tools: [
      { slug: "nodejs", job: "Server runtime", why: "Runs JavaScript on the server, so you can reuse what you know from the browser." },
      { slug: "express", job: "Server", why: "A small framework that makes routes and middleware easy to understand." },
      { slug: "prisma", job: "Data access", why: "A readable schema file and a generated client for queries." },
      { slug: "postgresql", job: "Database", why: "Stores structured data with relationships and transactions." },
      { slug: "render", job: "Hosting", why: "Runs a long-lived Node.js service and can host the database too." },
    ],
    why: "A good first backend: few concepts, one language you may already know, and a clear separation between routes, data access and storage.",
    beforeYouUse: ["Express leaves validation, error handling and security headers to you.", "Free hosting tiers can sleep, so the first request after a pause is slow."],
    tradeoffs: ["As the API grows, a structured framework such as NestJS may be easier to organise.", "There is no UI: pair it with a frontend or a mobile app."],
    basedOnReviewedSample: false,
    fits: { projectTypes: ["api"], language: "javascript" },
  },
  {
    slug: "realtime-prototype",
    name: "Realtime app prototype",
    tagline: "Web app + managed backend",
    description: "A web app with sign-in and live data, using a hosted backend platform.",
    projectTypes: ["Chat", "Live dashboard", "Hackathon"],
    level: "intermediate",
    tools: [
      { slug: "nextjs", job: "Browser UI + server", why: "Builds the pages and any server-side logic you need." },
      { slug: "supabase", job: "Database + auth + realtime", why: "Gives you PostgreSQL, sign-in and live updates without writing a backend first." },
      { slug: "tailwindcss", job: "Styling", why: "Fast to style screens while the idea is still changing." },
      { slug: "vercel", job: "Hosting", why: "Deploys the Next.js app with a preview for each change." },
    ],
    why: "When speed of building matters more than owning every part, a managed backend lets you show a working realtime feature in days.",
    beforeYouUse: ["Set up row-level security rules in Supabase before real users sign up.", "Check the free-tier limits for database size and realtime connections."],
    tradeoffs: ["Parts of the app depend on one platform’s services and pricing.", "Moving away later means replacing auth and realtime code."],
    basedOnReviewedSample: false,
    fits: { projectTypes: ["realtime", "webapp"], language: "javascript" },
  },
  {
    slug: "java-spring-api",
    name: "Java Spring API",
    tagline: "Enterprise backend",
    description: "A structured Java service of the kind many companies run in production.",
    projectTypes: ["Enterprise system", "Internship preparation"],
    level: "advanced",
    tools: [
      { slug: "java", job: "Language", why: "A stable, typed language widely used in company backends." },
      { slug: "springboot", job: "Server", why: "Provides web APIs, configuration and dependency injection with production defaults." },
      { slug: "hibernate", job: "Data access", why: "Maps Java classes to database tables." },
      { slug: "postgresql", job: "Database", why: "Reliable relational storage for business data." },
      { slug: "docker", job: "Packaging", why: "Packages the service so it runs the same on any machine or server." },
    ],
    why: "Useful when you want to practise the patterns used in larger organisations: layered code, typed models and containers.",
    beforeYouUse: ["Expect more setup and code than the JavaScript or Python starters.", "A frontend and a hosting platform for the container are separate choices."],
    tradeoffs: ["Hibernate can run unexpected queries, so learn to read the SQL it generates.", "Slower to start a small project than lighter frameworks."],
    basedOnReviewedSample: false,
    fits: { projectTypes: ["enterprise", "api"], language: "java" },
  },
];
