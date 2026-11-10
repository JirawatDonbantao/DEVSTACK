// Official links and short editorial notes for every catalog technology.
// Links: official project pages (link-checked 2026-11-10). Notes: DEVSTACK editorial judgment, not benchmarks
// and not source-reviewed. The 12 source-reviewed records in data/samples take precedence where they exist.

export type TechnologyDetail = {
  website: string;
  documentation: string;
  /** One sentence: the situation where this tool is a natural choice. */
  goodFit: string;
  /** One sentence: the main cost or limitation to know before choosing it. */
  tradeoff: string;
};

export const technologyDetails: Record<string, TechnologyDetail> = {
  javascript: { website: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", documentation: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", goodFit: "Anything that runs in the browser, and servers when paired with a runtime such as Node.js.", tradeoff: "Dynamic types let mistakes slip through until the code runs." },
  typescript: { website: "https://www.typescriptlang.org/", documentation: "https://www.typescriptlang.org/docs/", goodFit: "JavaScript projects that will grow or be shared by several people.", tradeoff: "Adds a compile step and a type system to learn on top of JavaScript." },
  python: { website: "https://www.python.org/", documentation: "https://docs.python.org/3/", goodFit: "APIs, automation, data and AI work where readable code matters.", tradeoff: "Not a browser language, so web UIs need a separate frontend." },
  php: { website: "https://www.php.net/", documentation: "https://www.php.net/docs.php", goodFit: "Server-rendered sites and CMS work on widely available shared hosting.", tradeoff: "Older tutorials teach outdated patterns, so pick learning material carefully." },
  java: { website: "https://dev.java/", documentation: "https://dev.java/learn/", goodFit: "Long-lived backend systems in organisations that value stability.", tradeoff: "More code and setup than lighter languages for a small project." },
  csharp: { website: "https://learn.microsoft.com/en-us/dotnet/csharp/", documentation: "https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/", goodFit: "Web APIs, desktop apps and games in the .NET ecosystem.", tradeoff: "Most guidance assumes Microsoft tooling and hosting choices." },
  go: { website: "https://go.dev/", documentation: "https://go.dev/doc/", goodFit: "Network services and command-line tools that should be fast and simple to deploy.", tradeoff: "A deliberately small language, so some patterns need more explicit code." },
  rust: { website: "https://www.rust-lang.org/", documentation: "https://doc.rust-lang.org/book/", goodFit: "Performance-critical services and tools where memory safety matters.", tradeoff: "The ownership model has a steep learning curve for a first project." },
  ruby: { website: "https://www.ruby-lang.org/en/", documentation: "https://www.ruby-lang.org/en/documentation/", goodFit: "Quick product prototypes, especially with Ruby on Rails.", tradeoff: "A smaller job market and ecosystem than JavaScript or Python today." },
  dart: { website: "https://dart.dev/", documentation: "https://dart.dev/guides", goodFit: "Cross-platform mobile apps built with Flutter.", tradeoff: "Mostly used with Flutter, so the skills transfer less to other web stacks." },

  react: { website: "https://react.dev/", documentation: "https://react.dev/learn", goodFit: "Interactive interfaces built from reusable components.", tradeoff: "Only the UI layer: routing, data loading and rendering strategy are separate choices." },
  vue: { website: "https://vuejs.org/", documentation: "https://vuejs.org/guide/introduction.html", goodFit: "Interactive UIs with a gentle learning curve and official router and state tools.", tradeoff: "Fewer jobs and third-party libraries than React in many markets." },
  svelte: { website: "https://svelte.dev/", documentation: "https://svelte.dev/docs/svelte/overview", goodFit: "Fast, small interfaces written with very little boilerplate.", tradeoff: "A younger ecosystem with fewer ready-made components and answers online." },
  angular: { website: "https://angular.dev/", documentation: "https://angular.dev/overview", goodFit: "Large business applications that benefit from one opinionated structure.", tradeoff: "Many concepts to learn before a beginner can build something small." },
  solidjs: { website: "https://www.solidjs.com/", documentation: "https://docs.solidjs.com/", goodFit: "Highly interactive UIs where fine-grained updates and speed matter.", tradeoff: "Looks like React but behaves differently, and the community is small." },
  alpinejs: { website: "https://alpinejs.dev/", documentation: "https://alpinejs.dev/start-here", goodFit: "Adding small interactions to server-rendered HTML without a build step.", tradeoff: "Becomes hard to organise once the interface grows into a full app." },

  nextjs: { website: "https://nextjs.org/", documentation: "https://nextjs.org/docs", goodFit: "React apps that need routing, server rendering and API handlers in one project.", tradeoff: "Many framework conventions and rendering modes to understand." },
  nuxt: { website: "https://nuxt.com/", documentation: "https://nuxt.com/docs", goodFit: "Vue apps that need routing, server rendering and server routes in one project.", tradeoff: "Framework conventions add a layer to learn on top of Vue." },
  sveltekit: { website: "https://svelte.dev/docs/kit/introduction", documentation: "https://svelte.dev/docs/kit/introduction", goodFit: "Full-stack Svelte apps built on web standards like forms and fetch.", tradeoff: "Fewer tutorials, hosting guides and integrations than Next.js." },
  astro: { website: "https://astro.build/", documentation: "https://docs.astro.build/", goodFit: "Content sites such as portfolios, blogs and docs that should load fast.", tradeoff: "Not the natural choice for app-like pages with lots of shared client state." },
  remix: { website: "https://remix.run/", documentation: "https://remix.run/docs", goodFit: "Web apps built around forms, nested routes and web platform features.", tradeoff: "The project has changed direction between versions, so check which docs you follow." },
  django: { website: "https://www.djangoproject.com/", documentation: "https://docs.djangoproject.com/", goodFit: "Database-backed Python sites that benefit from a built-in admin, ORM and auth.", tradeoff: "Its batteries-included structure can feel heavy for a tiny API." },

  nodejs: { website: "https://nodejs.org/", documentation: "https://nodejs.org/docs/latest/api/", goodFit: "Running JavaScript on the server for APIs, realtime apps and tooling.", tradeoff: "A runtime, not a framework, so structure and libraries are your choice." },
  express: { website: "https://expressjs.com/", documentation: "https://expressjs.com/en/starter/installing.html", goodFit: "Small HTTP APIs and learning how requests and middleware work.", tradeoff: "Minimal by design, so validation, structure and security setup are up to you." },
  nestjs: { website: "https://nestjs.com/", documentation: "https://docs.nestjs.com/", goodFit: "Larger TypeScript APIs that benefit from modules and dependency injection.", tradeoff: "Decorators and architecture concepts are a lot to learn for a small service." },
  fastapi: { website: "https://fastapi.tiangolo.com/", documentation: "https://fastapi.tiangolo.com/tutorial/", goodFit: "Python APIs with typed input validation and automatic API docs.", tradeoff: "API only: a web UI, database and auth are separate choices." },
  springboot: { website: "https://spring.io/projects/spring-boot", documentation: "https://docs.spring.io/spring-boot/", goodFit: "Production Java services in enterprise environments.", tradeoff: "A large framework with many conventions to understand." },
  aspnetcore: { website: "https://dotnet.microsoft.com/en-us/apps/aspnet", documentation: "https://learn.microsoft.com/en-us/aspnet/core/", goodFit: "Fast, typed web APIs and apps in C#.", tradeoff: "Most useful when you are already committed to the .NET ecosystem." },
  gin: { website: "https://gin-gonic.com/", documentation: "https://gin-gonic.com/en/docs/", goodFit: "Lightweight, fast HTTP APIs written in Go.", tradeoff: "Minimal features, so you assemble validation and structure yourself." },

  postgresql: { website: "https://www.postgresql.org/", documentation: "https://www.postgresql.org/docs/", goodFit: "Structured data with relationships, transactions and complex queries.", tradeoff: "Schema design and SQL take time to learn well." },
  mysql: { website: "https://www.mysql.com/", documentation: "https://dev.mysql.com/doc/", goodFit: "Classic web apps and CMS sites with broad hosting support.", tradeoff: "Fewer advanced data types and features than PostgreSQL." },
  sqlite: { website: "https://sqlite.org/", documentation: "https://sqlite.org/docs.html", goodFit: "Prototypes, local apps and small sites that need a database with no server.", tradeoff: "One file on one machine, which limits many simultaneous writers." },
  mongodb: { website: "https://www.mongodb.com/", documentation: "https://www.mongodb.com/docs/", goodFit: "Data that fits naturally as flexible JSON-like documents.", tradeoff: "Relationships and data consistency need more care than in a relational database." },
  redis: { website: "https://redis.io/", documentation: "https://redis.io/docs/latest/", goodFit: "Caching, sessions, queues and fast counters next to a main database.", tradeoff: "Usually a helper store, not a replacement for your primary database." },
  supabase: { website: "https://supabase.com/", documentation: "https://supabase.com/docs", goodFit: "Getting PostgreSQL, auth, storage and realtime running quickly.", tradeoff: "Ties parts of your app to one platform's services and pricing." },
  firebase: { website: "https://firebase.google.com/", documentation: "https://firebase.google.com/docs", goodFit: "Mobile and web prototypes that need auth and realtime data fast.", tradeoff: "Its document database makes complex queries harder, and you depend on Google's platform." },

  drizzle: { website: "https://orm.drizzle.team/", documentation: "https://orm.drizzle.team/docs/overview", goodFit: "TypeScript projects that want type-safe queries that still look like SQL.", tradeoff: "A younger tool, so APIs and docs change between versions." },
  prisma: { website: "https://www.prisma.io/", documentation: "https://www.prisma.io/docs", goodFit: "TypeScript apps that want a readable schema file and generated client.", tradeoff: "Adds a generate step and its own schema language." },
  typeorm: { website: "https://typeorm.io/", documentation: "https://typeorm.io/", goodFit: "TypeScript APIs, often NestJS, that model data with decorated classes.", tradeoff: "Has a reputation for slower maintenance and surprising edge cases." },
  sqlalchemy: { website: "https://www.sqlalchemy.org/", documentation: "https://docs.sqlalchemy.org/", goodFit: "Python apps that need full control over SQL and an ORM.", tradeoff: "Powerful but large, with two styles (Core and ORM) to understand." },
  hibernate: { website: "https://hibernate.org/", documentation: "https://hibernate.org/orm/documentation/", goodFit: "Mapping Java objects to relational tables in enterprise apps.", tradeoff: "Hidden queries and caching can surprise you without careful tuning." },

  tailwindcss: { website: "https://tailwindcss.com/", documentation: "https://tailwindcss.com/docs", goodFit: "Building custom designs quickly with utility classes in your markup.", tradeoff: "Long class lists in markup, and you still design components yourself." },
  bootstrap: { website: "https://getbootstrap.com/", documentation: "https://getbootstrap.com/docs/", goodFit: "Assembling a clean, responsive interface fast from ready components.", tradeoff: "Sites can look alike unless you customise the theme." },
  shadcn: { website: "https://ui.shadcn.com/", documentation: "https://ui.shadcn.com/docs", goodFit: "React projects that want accessible components whose code you own and can edit.", tradeoff: "Copied into your project, so you maintain and update the code yourself." },
  materialui: { website: "https://mui.com/material-ui/", documentation: "https://mui.com/material-ui/getting-started/", goodFit: "React dashboards and admin tools that follow Material Design.", tradeoff: "A recognisable look, and a large library that takes effort to restyle." },
  chakraui: { website: "https://chakra-ui.com/", documentation: "https://chakra-ui.com/docs/get-started/installation", goodFit: "Accessible React components styled with props.", tradeoff: "Major versions have changed its API, so tutorials can be out of date." },
  antdesign: { website: "https://ant.design/", documentation: "https://ant.design/docs/react/introduce", goodFit: "Data-heavy business apps with tables, forms and filters.", tradeoff: "A large dependency with a strong default style." },

  vitest: { website: "https://vitest.dev/", documentation: "https://vitest.dev/guide/", goodFit: "Fast unit and component tests in Vite or modern TypeScript projects.", tradeoff: "Unit-level only, so full browser journeys need a tool like Playwright." },
  jest: { website: "https://jestjs.io/", documentation: "https://jestjs.io/docs/getting-started", goodFit: "Unit tests in established JavaScript projects with many existing examples.", tradeoff: "ES modules and TypeScript need extra configuration." },
  playwright: { website: "https://playwright.dev/", documentation: "https://playwright.dev/docs/intro", goodFit: "End-to-end tests that drive real browsers through user journeys.", tradeoff: "Slower than unit tests and needs a running app." },
  cypress: { website: "https://www.cypress.io/", documentation: "https://docs.cypress.io/", goodFit: "Browser tests with an interactive runner that shows each step.", tradeoff: "Runs inside the browser, which limits multi-tab and some cross-origin cases." },
  pytest: { website: "https://pytest.org/", documentation: "https://docs.pytest.org/", goodFit: "Testing Python code and APIs with simple functions and fixtures.", tradeoff: "Fixture magic can be confusing in bigger test suites." },

  vite: { website: "https://vite.dev/", documentation: "https://vite.dev/guide/", goodFit: "Fast dev server and builds for frontend projects and libraries.", tradeoff: "A build tool, not an app framework: routing and server rendering are separate." },
  webpack: { website: "https://webpack.js.org/", documentation: "https://webpack.js.org/concepts/", goodFit: "Existing projects that need very specific bundling control.", tradeoff: "Complex configuration and slower than newer tools for new projects." },
  eslint: { website: "https://eslint.org/", documentation: "https://eslint.org/docs/latest/", goodFit: "Catching mistakes and keeping JavaScript and TypeScript code consistent.", tradeoff: "Rule configuration takes effort and can become noisy." },
  turborepo: { website: "https://turborepo.com/", documentation: "https://turborepo.com/docs", goodFit: "Monorepos with several JavaScript apps and packages.", tradeoff: "Unnecessary overhead for a single small project." },

  docker: { website: "https://www.docker.com/", documentation: "https://docs.docker.com/", goodFit: "Packaging an app with its dependencies so it runs the same everywhere.", tradeoff: "Adds images, containers and networking concepts to learn." },
  githubactions: { website: "https://github.com/features/actions", documentation: "https://docs.github.com/en/actions", goodFit: "Running tests and deployments automatically on each push to GitHub.", tradeoff: "YAML workflows can be hard to debug, and it is tied to GitHub." },
  kubernetes: { website: "https://kubernetes.io/", documentation: "https://kubernetes.io/docs/home/", goodFit: "Running many containers reliably at scale.", tradeoff: "Operationally heavy and rarely needed for a first project." },
  terraform: { website: "https://developer.hashicorp.com/terraform", documentation: "https://developer.hashicorp.com/terraform/docs", goodFit: "Describing cloud infrastructure as code that can be reviewed and repeated.", tradeoff: "Needs cloud knowledge first, and state files must be handled carefully." },

  vercel: { website: "https://vercel.com/", documentation: "https://vercel.com/docs", goodFit: "Deploying Next.js and frontend apps with previews for each change.", tradeoff: "Not a database host, and costs depend on usage and plan limits." },
  cloudflare: { website: "https://www.cloudflare.com/", documentation: "https://developers.cloudflare.com/", goodFit: "Fast static sites and edge functions served close to users.", tradeoff: "Edge runtimes do not support every Node.js library." },
  netlify: { website: "https://www.netlify.com/", documentation: "https://docs.netlify.com/", goodFit: "Static sites and Jamstack apps with simple Git-based deploys.", tradeoff: "Long-running servers and databases need other services." },
  render: { website: "https://render.com/", documentation: "https://render.com/docs", goodFit: "Hosting a backend service, worker or database without managing servers.", tradeoff: "Free instances can sleep, so the first request after idle is slow." },
  railway: { website: "https://railway.com/", documentation: "https://docs.railway.com/", goodFit: "Deploying an app and database together in a few clicks.", tradeoff: "Usage-based pricing needs watching as traffic grows." },

  aws: { website: "https://aws.amazon.com/", documentation: "https://docs.aws.amazon.com/", goodFit: "Teams that need a very wide range of managed cloud services.", tradeoff: "Huge and complex, and billing mistakes are easy for beginners." },
  googlecloud: { website: "https://cloud.google.com/", documentation: "https://cloud.google.com/docs", goodFit: "Data, AI and container workloads on Google's infrastructure.", tradeoff: "Many services and billing settings to understand before production." },
  azure: { website: "https://azure.microsoft.com/", documentation: "https://learn.microsoft.com/en-us/azure/", goodFit: "Organisations already using Microsoft tools and .NET.", tradeoff: "A large portal and service catalog that is hard to navigate at first." },

  git: { website: "https://git-scm.com/", documentation: "https://git-scm.com/doc", goodFit: "Tracking every change to your code and working on branches.", tradeoff: "Commands and concepts like rebase and merge take practice." },
  github: { website: "https://github.com/", documentation: "https://docs.github.com/", goodFit: "Hosting Git repositories, reviewing code and showing your portfolio.", tradeoff: "A hosted service, so private work and automation depend on its plans." },
  postman: { website: "https://www.postman.com/", documentation: "https://learning.postman.com/docs/introduction/overview/", goodFit: "Sending and saving API requests while you build or test an API.", tradeoff: "Many features sit behind accounts and paid team plans." },
  openapi: { website: "https://www.openapis.org/", documentation: "https://spec.openapis.org/oas/latest.html", goodFit: "Describing an HTTP API so docs, clients and tests can be generated.", tradeoff: "Specs can drift from the real code unless they are generated or checked." },
};
