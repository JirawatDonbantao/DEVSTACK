# S06 Python API source research

Checked: **2026-10-15** (Asia/Bangkok). Status: research for an editorial sample; no software was installed, executed, provisioned, or benchmarked. Every source in the table was opened and its relevant content read. These are factual claim references, not approval of all draft catalog records or production deployment instructions.

## Source registry

IDs are stable identifiers for provenance references. FastAPI pages are rolling documentation without a pinned package release; Python `/3` pages identified themselves as 3.15.0, PostgreSQL versioned tutorial as 18.6, and SQLAlchemy 2.1 pages as 2.1.4 when checked.

| Source ID | Official page and scope |
| --- | --- |
| `python-tutorial` | [Python tutorial](https://docs.python.org/3/tutorial/index.html), Python 3.15.0; language concepts and prerequisite scope |
| `python-venv` | [Virtual environments and packages](https://docs.python.org/3/tutorial/venv.html), Python 3.15.0 |
| `python-license` | [History and License](https://docs.python.org/3/license.html), Python 3.15.0 distribution notices |
| `fastapi-first-steps` | [First steps](https://fastapi.tiangolo.com/tutorial/first-steps/), rolling tutorial; Python 3.10+ example tab |
| `fastapi-python-types` | [Python types introduction](https://fastapi.tiangolo.com/python-types/), rolling tutorial |
| `fastapi-request-body` | [Request body](https://fastapi.tiangolo.com/tutorial/body/), rolling tutorial |
| `fastapi-yield-dependencies` | [Dependencies with yield](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/), rolling tutorial; generic database session example |
| `fastapi-sql-databases` | [SQL databases](https://fastapi.tiangolo.com/tutorial/sql-databases/), rolling **SQLModel** tutorial, SQLite worked example |
| `fastapi-cors` | [CORS](https://fastapi.tiangolo.com/tutorial/cors/), rolling browser integration guidance |
| `fastapi-testing` | [Testing](https://fastapi.tiangolo.com/tutorial/testing/), rolling TestClient/pytest guidance |
| `fastapi-license` | [Project LICENSE](https://github.com/fastapi/fastapi/blob/master/LICENSE), moving master branch |
| `postgresql-about` | [About PostgreSQL](https://www.postgresql.org/about/), rolling feature overview |
| `postgresql-tutorial` | [PostgreSQL 18 tutorial](https://www.postgresql.org/docs/18/tutorial.html), page identifies 18.6 |
| `postgresql-license` | [PostgreSQL license](https://www.postgresql.org/about/licence/), project license statement |
| `sqlalchemy-overview` | [SQLAlchemy 2.1 overview](https://docs.sqlalchemy.org/en/21/intro.html), 2.1.4 |
| `sqlalchemy-quickstart` | [ORM quick start](https://docs.sqlalchemy.org/en/21/orm/quickstart.html), 2.1.4; SQLite worked example |
| `sqlalchemy-session-basics` | [Session basics](https://docs.sqlalchemy.org/en/21/orm/session_basics.html), 2.1.4 |
| `sqlalchemy-postgresql` | [PostgreSQL dialect](https://docs.sqlalchemy.org/en/21/dialects/postgresql.html), 2.1.4; psycopg section |
| `sqlalchemy-download-license` | [Downloads, release status and license](https://www.sqlalchemy.org/download.html), current release/maintenance branches and MIT license |

## Supported technology claims

**Python.** The official tutorial covers control flow, functions, collections, modules, exceptions, and classes. It assumes basic programming knowledge; this is not evidence that a complete programming beginner can finish a Python API course without preparation. Virtual environments isolate application package sets and interpreter versions. Proposed catalog category/eligibility: `language` / `language`; that role assignment is editorial taxonomy. [Python tutorial](https://docs.python.org/3/tutorial/index.html), [virtual environments](https://docs.python.org/3/tutorial/venv.html).

**FastAPI.** The first example imports a Python `FastAPI` class, registers an HTTP path operation, and returns a JSON response. FastAPI generates OpenAPI descriptions and interactive API documentation. Request-body models use Pydantic and declared Python types for conversion and validation. Proposed taxonomy: `backend` / `backend`, with `languageSlugs: ["python"]`. It does not imply browser UI rendering or JavaScript runtime compatibility. [First steps](https://fastapi.tiangolo.com/tutorial/first-steps/), [request bodies](https://fastapi.tiangolo.com/tutorial/body/).

**PostgreSQL.** The project describes an object-relational database with SQL, constraints, transactions, indexes, and JSON/JSONB among its features. The versioned tutorial introduces tables, queries, joins, foreign keys, and transactions. Proposed taxonomy: `database` / `database`. Database selection alone does not establish which Python driver, connection security, hosting service, or migration process the application uses. [About PostgreSQL](https://www.postgresql.org/about/), [version 18 tutorial](https://www.postgresql.org/docs/18/tutorial.html).

**SQLAlchemy.** It provides Python database tooling with separate Core and ORM interfaces. The ORM quick start demonstrates declarative mapped classes and session-based persistence/querying. Its 2.1 overview requires CPython 3.11 or newer and separately documents an asyncio installation extra. Proposed taxonomy: `orm` / `orm`, with `languageSlugs: ["python"]`; the broad category does not erase Core support. [Overview](https://docs.sqlalchemy.org/en/21/intro.html), [ORM quick start](https://docs.sqlalchemy.org/en/21/orm/quickstart.html).

**License labels, limited to the named project.** Python's license page includes the PSF License Agreement for Python 3.15.0 and bundled component notices; retain that nuance if displaying `PSF-2.0`, rather than claiming every bundled component has one license. FastAPI's repository license is MIT. PostgreSQL explicitly uses the PostgreSQL License. SQLAlchemy's official site states MIT. These statements do not license unrelated drivers, deployment platforms, trademarks, or user application code. [Python notices](https://docs.python.org/3/license.html), [FastAPI license](https://github.com/fastapi/fastapi/blob/master/LICENSE), [PostgreSQL license](https://www.postgresql.org/about/licence/), [SQLAlchemy license](https://www.sqlalchemy.org/download.html#license).

## Integration facts and separate editorial decisions

| Pair / scope | Factual evidence opened | Editorial disposition and precise limitation |
| --- | --- | --- |
| Python–FastAPI | `fastapi-first-steps`, `fastapi-python-types`: executable Python API examples and typed parameters. [First steps](https://fastapi.tiangolo.com/tutorial/first-steps/), [types introduction](https://fastapi.tiangolo.com/python-types/). | Language fit is supported. Example tabs labeled 3.10+ do not prove every newest Python release, extension, or dependency combination works. No particular installed tuple was tested. |
| FastAPI–SQLAlchemy, direct integration | `fastapi-sql-databases` explicitly permits other database libraries but implements SQLModel; `fastapi-yield-dependencies` describes a generic `DBSession` and cleanup; `sqlalchemy-session-basics` describes request-scoped sessions in web apps. [FastAPI SQL tutorial](https://fastapi.tiangolo.com/tutorial/sql-databases/), [yield dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/), [SQLAlchemy sessions](https://docs.sqlalchemy.org/en/21/orm/session_basics.html). | **Unknown for a current directly verified integration tuple.** General mechanisms make integration plausible, but that is an inference. This research did not find a current first-party worked direct SQLAlchemy example or execute one. Do not relabel SQLModel as direct SQLAlchemy evidence. An unknown critical pair must not become a ready recommendation under the M1 contract. |
| SQLAlchemy–PostgreSQL via psycopg 3 | `sqlalchemy-postgresql` explicitly documents PostgreSQL support with psycopg and the `postgresql+psycopg://` dialect URL, including synchronous and asynchronous engine selection. [Dialect documentation](https://docs.sqlalchemy.org/en/21/dialects/postgresql.html#module-sqlalchemy.dialects.postgresql.psycopg). | `needs-configuration` is justified for a documented integration requiring a driver, URL, and suitable session/engine model. It is not proof of all database/driver versions, performance, or a running connection. Specify the dialect explicitly: the page contains a 2.1 default-driver change notice alongside a contradictory retained sentence about the old default. |
| React browser–separate FastAPI API | `fastapi-cors` documents browser JavaScript contacting another origin, including different localhost ports, and explicit allowed origins/methods/headers. [CORS guidance](https://fastapi.tiangolo.com/tutorial/cors/). | `needs-configuration` is a framework-neutral HTTP/browser architecture inference, not a special React adapter endorsement. Frontend language and Python backend coexist as separate processes. CORS concerns browser requests crossing origins; same-origin reverse proxies and server-to-server traffic have different boundaries. CORS does not implement authentication. |

The SQLAlchemy session source warns that a `Session` is mutable transaction state and should not be shared concurrently between threads/tasks. A future integration note must choose a session scope and consistent synchronous/asynchronous driver model, rather than prescribing one global session. [Session concurrency guidance](https://docs.sqlalchemy.org/en/21/orm/session_basics.html#is-the-session-thread-safe-is-asyncsession-safe-to-share-in-concurrent-tasks).

## Proposed eight-step Python API learning path

The sequence and completion exercises below are editorial design, not the publishers' promised duration or a copied official curriculum. Prerequisite: basic programming familiarity. Estimated hours, if authored, must be labeled editorial estimates and reviewed separately.

| Step | Learning outcome / completion exercise | Source IDs and official reading |
| --- | --- | --- |
| 1. Python foundations | Write functions using lists/dictionaries and handle a bad input with an exception. | `python-tutorial`: [tutorial](https://docs.python.org/3/tutorial/index.html) |
| 2. Isolate the project | Explain interpreter/package isolation and create a disposable learning environment. | `python-venv`: [environments](https://docs.python.org/3/tutorial/venv.html) |
| 3. First API and schema | Build one JSON endpoint and inspect its generated OpenAPI description. | `fastapi-first-steps`: [first steps](https://fastapi.tiangolo.com/tutorial/first-steps/) |
| 4. Validate API inputs | Declare a typed request body and inspect a rejected invalid request. | `fastapi-request-body`, `fastapi-python-types`: [body models](https://fastapi.tiangolo.com/tutorial/body/), [types](https://fastapi.tiangolo.com/python-types/) |
| 5. SQL fundamentals | Explain a key relationship and write a join inside a learning database. | `postgresql-tutorial`: [SQL and relational concepts](https://www.postgresql.org/docs/18/tutorial.html) |
| 6. ORM and session concepts | Map two related entities; distinguish query, commit, and session cleanup. | `sqlalchemy-quickstart`, `sqlalchemy-session-basics`: [quick start](https://docs.sqlalchemy.org/en/21/orm/quickstart.html), [sessions](https://docs.sqlalchemy.org/en/21/orm/session_basics.html) |
| 7. Persistence integration checkpoint | Explain PostgreSQL driver/URL choice and request-scoped cleanup; complete a separately reviewed integration exercise before claiming an API database round trip. **The current direct-integration evidence gap remains open.** | `sqlalchemy-postgresql`, `fastapi-yield-dependencies`: [driver](https://docs.sqlalchemy.org/en/21/dialects/postgresql.html#module-sqlalchemy.dialects.postgresql.psycopg), [dependency lifecycle](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/) |
| 8. Verify the HTTP boundary | Add endpoint assertions with TestClient/pytest; explain explicit CORS origins if attaching a separate browser frontend. | `fastapi-testing`, `fastapi-cors`: [testing](https://fastapi.tiangolo.com/tutorial/testing/), [CORS](https://fastapi.tiangolo.com/tutorial/cors/) |

## Authoring constraints and remaining questions

- Keep factual capabilities, editorial role eligibility, and editorial 1–5 scores in distinct fields. These sources supply no comparative benchmark, adoption count, hiring statistic, or measured popularity for DEVSTACK. Difficulty and time-to-MVP scores require an explicit audience/task rubric, not a publisher adjective.
- A sample that selects both FastAPI and SQLAlchemy must retain an unknown critical pair until direct integration is resolved for a declared scope, and cannot be a ready recommendation. Python/FastAPI API and React/Python/FastAPI samples can omit ORM/database selections; the eight-role taxonomy does not require all eight selections. Keep SQLAlchemy/PostgreSQL as separately reviewed technology/integration references. A path can teach them independently while retaining the explicit API integration checkpoint. Do not silently replace SQLAlchemy with SQLModel: that changes the selected technology and needs a separate authored record/evidence.
- The FastAPI SQL tutorial's SQLite example and PostgreSQL suggestion establish neither direct SQLAlchemy usage nor a tested PostgreSQL deployment. The failed `/advanced/testing-database/` URL returned 404 and is **not** an evidence source. The incorrect SQLAlchemy `/tutorial/orm_quickstart.html` fetch failed; only the successful `/orm/quickstart.html` page above is used.
- Versioned documentation is a scope statement, not a lockfile. Select and test an actual Python/FastAPI/SQLAlchemy/psycopg/PostgreSQL combination before presenting a runnable starter. Keep all sample scores editorial and leave the legacy catalog's popularity values unverified.
