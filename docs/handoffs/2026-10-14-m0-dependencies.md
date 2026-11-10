# DEVSTACK — S01–S02 / M0 dependency handoff

วันที่ 2026-10-14 (Asia/Bangkok). Workspace `D:\Jirawat\Project\L\DEVSTACK`. ส่งให้ reviewer ตรวจรับก่อน M1; ไม่มีการปิด central checklist โดย developer.

## ผลและจุดพัก

ยืนยัน baseline/ownership แล้ว และแก้ dependency advisories ที่มี compatible stable updates. Production audit ลดจาก 3 entries เป็น **0**; full-tree audit ลดจาก 17 เป็น **9 development entries** (5 high / 4 moderate) จากสอง advisory chains ที่บันทึกด้านล่าง. Lint/typecheck, 33 unit tests, build และ 50 production E2E ผ่านหลังอัปเดต. ไม่อ้างว่า full audit สะอาดหรือ MVP เสร็จ.

หยุดที่ S01–S02 เพื่อให้ reviewer รับ remediation และ residual risk ก่อน dispatch S03–S06/M1. ไม่ได้ทำ DB provisioning/migration/seed, feature, commit, push หรือ deploy.

## S01 — Baseline และ ownership

- Git: `main`, HEAD `fab628c` (`Initial commit`); ไม่มี staged changes หรือ commit ใหม่.
- งานเดิมตั้งแต่เริ่ม M0: README ที่ reviewer ปรับ pointers, Foundation source/test/config changes จากรอบก่อน, untracked `PRODUCT.md`, `docs/`, primitive/responsive E2E, audit route และ Progress tests. ไม่ย้อนทำ Task 5 เพราะ reviewer รับ behavior proof แล้ว.
- อ่าน `AGENTS.md`, `CLAUDE.md`, plan-adoption handoff, independent review, `tasks/plan.md` และ `tasks/todo.md`. README/CLAUDE pointers ตรงกับแผนที่รับแล้ว; `docs/planning/plan.md`/`todo.md` เป็น archived proposals. ไม่พบความขัดแย้งที่ต้องแก้ก่อน S02.
- Reviewer เป็นเจ้าของ central plan/checklist. Designer เป็นเจ้าของ `PRODUCT.md`/`docs/design/` และ design track; shared source คง baseline เดิม. Developer รอบนี้แก้เฉพาะ package files, README dependency facts และ handoff/index/evidence.
- เก็บ SHA-256 baseline ใน `tmp/m0/baseline-hashes.json`; ตรวจซ้ำว่า `src/`, `e2e/`, Playwright config, `AGENTS.md`, `CLAUDE.md`, central plan/checklist และ design files เหมือนก่อน M0. ไม่ลด/skip test assertions.
- ผลตรวจ reviewer 33/50 เป็น baseline เท่านั้น; ตารางท้ายรายงานเป็นผลใหม่หลัง upgrades.

## Versions และขอบเขต lockfile

| Package/group | ก่อน | หลัง | เหตุผล |
| --- | --- | --- | --- |
| next / @next/env / eslint-config-next | 16.3.4 | 16.3.8 exact pins | ใช้ security patch ใน 16.3 line เดิม ไม่ขยับไป 16.4 หรือ downgrade |
| @next/eslint-plugin-next / @next/swc-* | 16.3.4 | 16.3.8 | ให้ native compiler/lint plugin ตรงกับ Next |
| vitest / @vitest-* | 4.1.10 | 4.1.11 | redirect-mock allowlist fix; manifest ยังคง caret `^4.1.11` ตาม convention เดิม |
| sharp / @img/sharp-* | 0.35.4 | 0.35.5 | librsvg patch ผ่าน optional dependency ของ Next |
| @img/sharp-libvips-* | 1.3.3 | 1.3.4 | native bundles ที่ sharp 0.35.5 กำหนด |
| source-map-js | 1.2.1 | 1.2.2 | indexed source-map offset validation |
| js-yaml | 4.3.1 | 4.3.2 | merge budget patch ใน ESLint tooling |
| brace-expansion | 1.1.18 / 5.0.9 | 1.1.21 / 5.0.12 | recursion/expansion DoS fixes ตาม existing major ranges |
| undici (jsdom) | 8.10.0 | 8.12.1 | targeted update ภายใน jsdom `^8.9.0`; includes 8.10.2 security fixes, Node >=22.19 compatible กับ Node 24.19.0 |
| chai / tinyrainbow | 6.2.2 / 3.1.1 | 6.3.0 / 3.2.0 | npm re-resolved transitive dependencies ของ Vitest patch ภายใน `^6.2.2` / `^3.1.0`; ไม่เพิ่มเป็น direct dependencies |

React/React DOM คง 19.2.8; Drizzle ORM/Kit, Vite, jsdom, Tailwind, Radix, Playwright และ application code คงเดิม. ไม่เพิ่ม overrides หรือ allowScripts policy และไม่ใช้ `npm audit fix --force`.

Lockfile v3 คงเดิม: 54 package version nodes เปลี่ยน (ส่วนใหญ่ native platform bundles + Vitest siblings), บวก root manifest entry; ไม่มี package paths เพิ่ม/ลบ. ตรวจ version delta, integrity และ resolved URLs: ทุก changed node มี integrity และมาจาก npm registry. Package manifest เปลี่ยนเพียงสี่ version declarations; lockfile diff 233 additions / 233 deletions. Full delta อยู่ใน [audit evidence](2026-10-14-m0-dependencies.audit.json).

อัปเดตเป็นลำดับ: Next/env → aligned ESLint config → typecheck → Vitest patch → named transitive updates. Review lockfile หลังแต่ละ group; npm update เลือก Undici 8.12.1 ภายใน range จึงตรวจ release note/engines เพิ่มก่อนรับ final dependency set. ไม่มี bulk update ทั้ง tree.

## S02 — Runtime/dev triage จาก source

Audit severity เป็น registry snapshot ไม่ใช่จำนวน exploit paths ที่พิสูจน์ใน DEVSTACK. Reachability ด้านล่างเป็น bounded source assessment; ไม่ใช่ penetration test.

| Chain | Runtime/dev และ reachability ปัจจุบัน | การแก้/ผล |
| --- | --- | --- |
| Next (7 advisory records ใน baseline) | Production framework. ไม่มี `next/og`/ImageResponse, remotePatterns/next-image usage, Draft Mode/use-cache handlers หรือ dynamic metadata-image routes ใน app. ไม่มี root catch-all page ตามเงื่อนไข cache advisory บางตัว; มี static routes จึงไม่ใช้ source absence เป็นเหตุละเลย framework patches. Dev MCP advisory เป็น framework endpoint | 16.3.8 พร้อม env/config/plugin/SWC; official patch fixes + audit Next entry หาย |
| sharp/librsvg | Production optional image stack ของ Next; ไม่มี SVG upload/image processing จาก end-user ใน source. เครื่องทดสอบเป็น Windows; advisory มี glibc Linux conditions ซึ่ง future hosting ต้องพิจารณา | 0.35.5 + libvips 1.3.4; audit entry หาย ไม่อ้าง Windows test เป็น Linux runtime proof |
| source-map-js | npm จัดเป็น production ผ่าน Next→PostCSS; ใช้ร่วมกับ Tailwind/css-tree ฝั่ง build/dev. ไม่พบ endpoint รับ attacker-controlled indexed source map | 1.2.2; audit entry หาย |
| Vitest/mocker | Dev-only. jsdom tests; ไม่มี public mockerPlugin/interceptorPlugin integration ใน source/config. Official advisory แยก unauthenticated standalone HMR route จาก Vitest authenticated RPC | 4.1.11; audit Vitest/mocker entries หาย |
| js-yaml | Dev-only ผ่าน ESLint/eslintrc; ไม่มี user YAML parsing endpoint | 4.3.2; audit entry หาย |
| brace-expansion | Dev-only ผ่าน minimatch/ESLint/TypeScript-ESLint; config/glob จาก repository ไม่ใช่ user-input glob API | 1.1.21 + 5.0.12; audit entry หาย |
| undici | Dev-only ผ่าน jsdom; config ไม่เปิด external resource loading และ source ไม่ใช้ affected WebSocket/cache/retry/BalancedPool APIs | compatible 8.12.1; audit entry หาย |
| braces + lint ancestors | Dev-only lint glob matching; ไม่มี end-user glob/regex boundary ใน source. Maintainer disputes advisory assumptions; registry ยังรายงาน high จึงไม่ลบ/ignore label | Defer ตาม residual section |
| esbuild + Drizzle loader ancestors | Dev-only. old copy มาจาก `drizzle-kit → @esbuild-kit/esm-loader → core-utils → esbuild@0.18.20`. อ่าน installed core-utils แล้วพบ transform/transformSync ไม่มี call `esbuild.serve`; app/tests ไม่ใช้ esbuild serve | Defer old loader copy; patched esbuild 0.25.12/0.28.1 สำเนาอื่นคงเดิม |

Installed Next 16.3.4 และ 16.3.8 upgrading guide อ่านจาก `node_modules/next/dist/docs/01-app/01-getting-started/18-upgrading.md`. อัปเดตแบบ manual เฉพาะ packages ที่มีเหตุ ไม่รัน codemod ที่เปลี่ยน application scope. npm metadata ยืนยัน Next/Sharp Node >=20.9, Vitest รองรับ Node >=24 และ peer React 19; Node ปัจจุบัน 24.19.0.

## Audit before/after และ residual entries

| Snapshot | Critical | High | Moderate | Total affected package entries |
| --- | ---: | ---: | ---: | ---: |
| Full before | 1 | 10 | 6 | 17 |
| Production before | 1 | 2 | 0 | 3 |
| Full after | 0 | 5 | 4 | 9 |
| Production after | 0 | 0 | 0 | 0 |

Raw full/production JSON ทั้งก่อนและหลัง พร้อม lock delta: [2026-10-14-m0-dependencies.audit.json](2026-10-14-m0-dependencies.audit.json). Snapshot ของ registry วันที่ 2026-10-14; ไม่ใช่ security certification และไม่แปลว่าไม่มีช่องโหว่อื่นนอก registry.

**Residual 5 high entries (1 leaf advisory):** `braces`, `micromatch`, `fast-glob`, `@next/eslint-plugin-next`, `eslint-config-next`. `braces@3.0.3` เป็น latest stable ที่ตรวจ; ไม่มี patched release ใน advisory. npm เสนอ `eslint-config-next@14.2.35` เป็น major downgrade ซึ่งจะทำ version alignment เสีย จึงไม่ใช้. ไม่สร้าง override ไปยัง package/version ที่ไม่มี verified compatible fix. Next action: re-audit เมื่อ braces/micromatch/Next ESLint parent ออก stable fix; ทบทวน exposure ก่อน CI สำหรับ untrusted repos/PRs และเมื่อเพิ่ม glob-input features. Reviewer รับ/ไม่รับ residual จากหลักฐานนี้.

**Residual 4 moderate entries (1 leaf advisory):** `esbuild`, `@esbuild-kit/core-utils`, `@esbuild-kit/esm-loader`, `drizzle-kit`. Official esbuild patch เริ่ม 0.25.0 แต่ old core-utils ใช้ `~0.18.20`; force override ไป 0.25 ข้าม 0.x minor contract. ตรวจ stable Drizzle Kit 0.31.11 metadata แล้วก็ยังพึ่ง old esm-loader; ไม่มี stable parent update ที่ตัด chain นี้ใน snapshot. npm เสนอ Drizzle Kit 0.18.1 downgrade; ไม่ใช้ beta/RC หรือ downgrade DB tooling เพื่อให้ audit เงียบ. Next action: re-evaluate stable upstream loader replacement ใน M2 พร้อม CLI config-loading proof; อย่าอ้าง transform-only source inspection ว่าปลอดภัยในทุก mode ของเครื่องมือ.

## ผลทุก check หลัง final dependency changes

| Command | ผล 2026-10-14 |
| --- | --- |
| `npm.cmd audit --json` | Exit 1 ที่คำสั่ง audit จริง: 9 dev entries; raw JSON เก็บแล้ว |
| `npm.cmd audit --omit=dev --json` | Exit 0: 0 production entries |
| `npm.cmd run lint` | Exit 0 |
| `npm.cmd run typecheck` | Exit 0 |
| `npm.cmd run test:run` | Exit 0: Vitest 4.1.11, 12 files / 33 tests; ไม่มี skip |
| `npm.cmd run build` | Exit 0: Next 16.3.8; route shape/static/dynamic เหมือน baseline |
| `$env:PLAYWRIGHT_PRODUCTION='1'; npm.cmd run test:e2e -- --workers=2 --reporter=line` | Exit 0: 50 tests, Chromium + Pixel 7 emulation, 24.1s; ไม่มี skip/retry |
| `git diff --check` | Exit 0; Windows LF→CRLF notices เท่านั้น |

บันทึก `$LASTEXITCODE` ของ native audit แยกจาก JSON capture pipeline: full=1, production=0; codes อยู่ใน audit evidence ด้วย. ไฟล์ source/tests และ assertion counts เหมือน baseline SHA-256. ไม่พบ regression ที่ต้องแก้ config/source; ไม่ใช้ผล 33/50 เก่าแทนผลหลัง upgrades.

Browser screenshots ถูกสร้างใหม่ที่ `output/playwright/foundation/` และ accessibility trees ที่ `test-results/` ตาม suite เดิม. รอบนี้เป็น dependency update ไม่มีการออกแบบ UI ใหม่. Tests ตรวจ current routes/fixture, themes/375/768/1280, keyboard, console และ persistence; ไม่ใช่ core feature journeys ที่ยังไม่ implement.

## Changed files และวิธีตรวจซ้ำ

ไฟล์ของ M0 รอบนี้เท่านั้น:

1. `package.json`: four version declarations.
2. `package-lock.json`: scoped dependency graph updates.
3. `README.md`: installed version และผล dependency checks/audit ล่าสุด; คง reviewer pointers/dispatch.
4. รายงานนี้.
5. `docs/handoffs/README.md`: เพิ่ม latest row; คงฉบับเก่า.
6. `docs/handoffs/2026-10-14-m0-dependencies.audit.json`: read-only evidence artifact.

ไฟล์อื่นที่ยังเห็นใน Git diff เป็นงาน baseline ไม่ใช่ M0 changes. Central `tasks/plan.md`/`todo.md`, CLAUDE และ design files ไม่ได้แก้.

คำสั่ง install ที่ใช้ (ตรวจ release notes แล้ว; ไม่ใช่คำสั่งแนะนำให้รันซ้ำทับผล reviewer):

```powershell
npm.cmd install --save-exact next@16.3.8 @next/env@16.3.8
npm.cmd install --save-dev --save-exact eslint-config-next@16.3.8
npm.cmd install --save-dev --save-exact=false vitest@4.1.11
npm.cmd update sharp source-map-js js-yaml undici brace-expansion --save=false
```

ตรวจซ้ำจาก current lockfile:

```powershell
npm.cmd audit --json
npm.cmd audit --omit=dev --json
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:run
npm.cmd run build
$env:PLAYWRIGHT_PRODUCTION = '1'
npm.cmd run test:e2e -- --workers=2 --reporter=line
Remove-Item Env:PLAYWRIGHT_PRODUCTION
```

`tmp/m0/` เก็บ baseline package/lock snapshots, intermediate lockfiles และ hashes (ignored; เก็บพร้อม workspace หากต้องเทียบก่อน M0). Raw audit evidence ใน docs ทำให้ reviewer ไม่ต้องพึ่ง temp folder เพื่อเห็นก่อน/หลัง. ไม่มีการรัน `npm ci` เพื่อลบทิ้ง/reinstall tree ในรอบนี้; clean-install/CI/Linux verification ยังไม่อ้างผ่าน.

## Environment และข้อจำกัด

Registry access ใน sandbox ล้มเหลว `ENOTFOUND`; audited/installed นอก sandbox หลัง approval. Vite/browser/build checks ที่ต้องใช้ temporary files/processes รันด้วย approval ตาม environment เดิม. npm แจ้ง install-script allow-policy ของ esbuild 3 copies และ unrs-resolver 1 copy; ไม่ approve scripts หรือแก้ policy โดยพลการ. บน installed tree นี้ build/lint/unit/E2E ผ่าน. Node runner มี NO_COLOR/FORCE_COLOR warning; ไม่ใช่ application console failure.

ไม่มี credential, DB target, migration/seed หรือ production Linux execution ใน evidence. ไม่มีการเปลี่ยน engine>=24<27 หรือ stack. Next/framework updates ไม่ทำให้ static fallback เป็น Neon proof และไม่ได้ปิด M1–M9.

## Primary sources ที่ใช้เลือกและ triage

- [Next 16.3.8 security release](https://github.com/vercel/next.js/releases/tag/v16.3.8), [Node ImageResponse advisory](https://github.com/vercel/next.js/security/advisories/GHSA-vcvr-r3jv-pc5j), [image optimization SSRF](https://github.com/vercel/next.js/security/advisories/GHSA-cjq9-62q9-8jv4), [catch-all cache poisoning](https://github.com/vercel/next.js/security/advisories/GHSA-mcj8-r9mp-w47p).
- [sharp official advisory](https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w), [sharp 0.35.5 changelog](https://github.com/lovell/sharp/releases/tag/v0.35.5).
- [source-map-js 1.2.2 changelog/patch](https://github.com/7rulnik/source-map-js/releases/tag/v1.2.2).
- [Vitest official advisory](https://github.com/vitest-dev/vitest/security/advisories/GHSA-82fw-gwwq-j7x9), [Vitest 4.1.11 changelog](https://github.com/vitest-dev/vitest/releases/tag/v4.1.11).
- [js-yaml official advisory](https://github.com/nodeca/js-yaml/security/advisories/GHSA-2883-xcg3-v3hh).
- [Undici 8.10.2 security release](https://github.com/nodejs/undici/releases/tag/v8.10.2), [8.12.1 release](https://github.com/nodejs/undici/releases/tag/v8.12.1).
- [brace-expansion 5.0.12](https://github.com/juliangruber/brace-expansion/releases/tag/v5.0.12); npm metadata/advisory snapshot สำหรับ patched 1.1.21 และ 5.0.12.
- [braces source/upstream discussion including maintainer response](https://github.com/micromatch/braces/issues/70), [recursive walker source](https://github.com/micromatch/braces/blob/3.0.3/lib/compile.js).
- [esbuild official advisory and patched range](https://github.com/evanw/esbuild/security/advisories/GHSA-67mh-4wv8-2f99); installed core-utils transform calls และ npm metadata ของ stable Drizzle Kit 0.31.11.
- [npm update semantics](https://docs.npmjs.com/cli/v11/commands/npm-update/); official npm registry metadata และ integrity/resolved fields ใน lockfile.
