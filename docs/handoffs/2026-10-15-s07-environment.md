# DEVSTACK — S07 environment และ development readiness ส่งตรวจ

ตรวจวันที่ **2026-10-15 (Asia/Bangkok)**. S07 implementation พร้อมให้ reviewer ตรวจรับ; **พักก่อน S08**. อ้างอิง [Neon local setup ที่ผู้ใช้ยืนยัน](2026-10-15-neon-local-setup.md) และ [S06 acceptance](2026-10-15-s06-review.md). ไม่อัปเดต central status เอง.

S07 ตรวจ environment loading, target validation, CLI startup compatibility และ read-only connection เท่านั้น. **ไม่มี migration/seed/DDL/DML และไม่ได้รัน `db:migrate`, `db:seed`, `db:check` หรือ `db:generate`.** Build/readiness ไม่พิสูจน์ schema, catalog queries, atomic seed หรือ M2 integration gate.

## การเปลี่ยนแปลงและขอบเขตไฟล์

แบ่งเป็นสามช่วง แต่ละช่วงไม่เกินประมาณห้าไฟล์:

| ช่วง | Files | ผล |
| --- | --- | --- |
| A: environment / target | `src/db/environment.ts`, `environment.test.ts`, `src/db/client.ts`, `drizzle.config.ts` | ใช้ installed @next/env, exact confirmed target guard, client/config เรียก boundary เดียวกัน |
| B: readiness | `src/db/readiness.ts`, `readiness.test.ts`, `ready.ts` | Read-only identity SELECT, timeout, safe summary และ error output |
| C: CLI entrypoints | `src/db/migrate.ts`, `seed.ts`, `check.ts`, `cli-entrypoints.test.ts` | แก้ top-level await ที่ใช้กับ installed tsx/CommonJS ไม่ได้ ด้วย async main/catch; ไม่เปลี่ยน SQL/seed algorithm |

รวม **11 source/test files**: แก้เดิม5 และเพิ่ม6. เพิ่ม handoff นี้กับ latest row ใน `docs/handoffs/README.md`. ไม่แก้ app/UI/design, schema/migrations, queries, seed-data/catalog/samples, domain, dependencies/lock, package type หรือ central plan/checklist. `.env.local` และค่าที่ reviewer จัดไว้ไม่ถูกแก้; `.env.example` คงฉบับที่ reviewer ทำให้ไม่มี secret.

ก่อนเริ่มประกาศ file scope ในแชตแล้ว. พบ CLI startup issue ภายหลังจึงแจ้งขอบเขต wrapper เพิ่มก่อนทำ; reviewer ยืนยัน scope เดียวกัน โดยห้ามเปลี่ยน global module mode หรือ SQL logic.

## Environment และ target contract

อ่าน installed Next 16.3.8 environment guide, `@next/env` declarations, Neon driver README/CONFIG และโค้ด CLI/config จริงก่อนแก้. ใช้ packages ที่ติดตั้งอยู่ ไม่มี Neon CLI/plugin/config/dependency ใหม่.

`loadDatabaseEnvironment(projectDir = process.cwd())` เรียก `loadEnvConfig` โดยไม่ force reload หรือ override inherited values. คืนเฉพาะ `loadedEnvFiles` ซึ่งเป็น filenames ไม่คืน contents, parsedEnv หรือ combinedEnv. Suppress raw loader diagnostics และใช้ error ข้อความคงที่เมื่อ loader แจ้ง failure.

Precedence ยังคงตาม installed Next:

1. `process.env`
2. `.env.<mode>.local`
3. `.env.local` ยกเว้น test mode
4. `.env.<mode>`
5. `.env`

Explicit `NODE_ENV=development` เลือก development files; production/test ใช้ mode ของตน. CLI ที่ไม่ได้กำหนด NODE_ENV ใช้ production-mode lookup ตาม default ของ `loadEnvConfig(dir)` และ Next guide สำหรับคำสั่งอื่นที่ไม่ใช่ next dev. **Mode ของไฟล์ไม่ใช่ branch identity ของ DB.** ไม่อ่าน `.env.example` เป็น runtime และไม่ set NODE_ENV แทนผู้ใช้. Root คือ cwd ตาม commands ที่มีอยู่; รันจาก repository root.

`validateDevelopmentDatabaseUrl` รับเฉพาะ bounded nonempty PostgreSQL URL ที่มี credentials, ไม่มี fragment, port ว่างหรือ5432, hostname ตรงกับ confirmed endpoint แบบ exact match และ database/role ตรง context. ไม่รับ host suffix ที่คล้ายกันหรือใช้เพียง database name/NODE_ENV รับรองว่าเป็น dev. Query parameters จำกัด `sslmode=require|verify-full` และ optional `channel_binding=require`; ไม่รับ duplicates/host override/unknown connection options. Errors ไม่ echo raw input/parser cause.

Target mapping มาจาก development connection modal ใน Neon Console ที่ Jirawat ยืนยันใน setup handoff. SQL ตรวจ database/user เพิ่มได้ แต่ **ไม่ได้ค้นพบหรือพิสูจน์ชื่อ Neon branch จาก SQL เพียงอย่างเดียว**. Fixed endpoint/context เป็น development-only gate ของ workspace นี้. ไม่ทดลอง production endpoint/รหัสเก่า. ก่อน S33 ต้องรับ explicit production context และปรับ contract อย่างมีขอบเขต; ห้ามถือว่า `NODE_ENV=production` อนุญาต production DB อัตโนมัติ.

`getDatabase()` โหลด env แล้ว validate target ก่อนสร้าง driver. `hasDatabase()` โหลด env แล้วตรวจ presence ตาม API เดิม; fallback behavior ใน queries ไม่ได้แก้ใน S07. Config โหลด boundary เดียวกัน; มี URL ต้องผ่าน guard ส่วนกรณีไม่มี URL ยังสร้าง schema-generation config แบบ offline ได้. การ import config ไม่มี DB request.

## Read-only proof จริง

คำสั่งจาก repository root:

```powershell
node --import tsx src/db/ready.ts
```

Exit **0**. ใช้ installed Neon HTTP driver ส่ง identity SELECT เดียวใน `transaction(..., {readOnly: true})` พร้อม AbortSignal timeout10วินาที. ตรวจผล SELECT1, current_database และ current_user กับ confirmed context แล้วคืน whitelist summary เท่านั้น:

| Field | ผลที่ไม่ลับ |
| --- | --- |
| status | connected |
| project / branch | devstack / development |
| endpoint | ตรงกับ development endpoint ใน setup handoff |
| database / role | neondb / neondb_owner |
| loadedEnvFiles | `.env.local` |
| readOnly | true |

ไม่มี URI/password/credentials ใน summary หรือเอกสารนี้. Driver errors ถูกแทนด้วยข้อความคงที่โดยไม่แนบ cause; CLI failure ไม่พิมพ์ underlying error. Tests ใช้ synthetic values และ mock driver, ไม่อ่าน private env เพื่อทำ assertions และไม่ติดต่อ DB.

Import **actual Drizzle config** ใน Node/tsx ผ่านด้วย: dialect postgresql, configured=true, confirmedDevelopmentTarget=true, loadedEnvFiles=[.env.local]. พิมพ์เพียง flags/filenames ไม่ serialize config/dbCredentials. ไม่เรียก Drizzle CLI หรือ schema actions. ครั้งแรกคำสั่งนี้ยังไม่เริ่มเพราะ automatic approval review ติด usage limit; หลังผู้ใช้สั่งทำต่อ retry ผ่าน approval แล้วจึงรันสำเร็จ ไม่ข้ามระบบอนุมัติ.

## CLI compatibility ที่พบและแก้

Installed tsx ใช้ CommonJS สำหรับ `.ts` ใน package นี้. Non-database probe ที่มี top-level await fail ก่อน execute; compile-only tests ของ migrate/seed/check ก็ fail แบบเดียวกัน. แก้เป็น async main/catch โดยคง imports, ลำดับคำสั่งและ SQL body เดิม. Error output ของ entrypoints เป็นข้อความคงที่เพื่อไม่เผย connection details; ไม่อ้างว่าจะไม่มี partial writes ถ้าผู้ใช้รัน seed เดิมในอนาคต.

ตรวจ seed body หลังถอด wrapper และ indentation เทียบ HEAD: **identical=true**. Seed ยังไม่ atomic ตามปัญหาเดิม และ schema-count check ยังไม่ใช่ S11 semantic proof. Tests ใช้ installed esbuild transform ที่ tsx ใช้อยู่เพื่อตรวจ CJS compilation เท่านั้น; ไม่ import/execute entrypoints และไม่เพิ่ม dependency.

## ผลตรวจบน final source

| การตรวจ | ผลจริงวันที่15 |
| --- | --- |
| Focused environment/readiness/CLI tests | ผ่านก่อน full suite; final tests รวมอยู่ในชุดเต็มด้านล่าง |
| `npm.cmd run test:run` | **20 files /149 tests ผ่าน**, exit0; S06 baseline123 + S07เพิ่ม26 |
| `npm.cmd run typecheck` | ผ่าน exit0 |
| `npm.cmd run lint` | ผ่าน exit0 |
| Read-only readiness command | ผ่าน exit0 ตาม identity summary ข้างต้น |
| Actual Drizzle config import | ผ่าน exit0 โดยไม่แสดง config values |
| `npm.cmd run build` ภายใต้ env ปัจจุบัน | ผ่าน exit0; compiled=true, loadedLocalEnvironment=true, prerenderFailure=false, missingRelations=[], completed=true |
| `git diff --check` | ผ่าน; มี LF/CRLF notices ตาม working tree เดิม |

Build ใช้ local scratch runner `tmp/s07/build-check.cjs` เรียก package build script และจับ stdout/stderr ไว้ในหน่วยความจำ พิมพ์เฉพาะ sanitized flags/known relation names; ไม่เขียน raw build logs หรือ secrets ลงรายงาน. ไม่มีการลบ env, เปลี่ยนเป็น fallback env, migrate หรือ seed เพื่อให้ build ผ่าน. Success นี้เป็น app build proof เท่านั้น ไม่บอกว่ามี tables หรือ DB queries สมบูรณ์.

RED→GREEN: environment/precedence acceptance tests fail11casesก่อน implementation; readiness fail4; CLI compile tests fail3ก่อน wrapper fix. Typecheck เคยพบ test type และ temporary probe module error; แก้แล้ว. Full suite ครั้งแรก timeout ใน test ที่ spawn child processes5ครั้งในcaseเดียวระหว่างตรวจหลายอย่าง; แยกเป็น independent precedence casesแล้ว full suite149ผ่าน. ไม่เพิ่ม retry/skip หรือเปลี่ยน default timeout เพื่อซ่อน failure.

Tests ของ env precedence ใช้ child processes กับ temporary synthetic `.env*` directories เพื่อไม่ให้ @next/env cache หรือ private root env ทำให้ผลเทียม. ตรวจ inherited precedence, mode/local/base, production/test behavior, ไม่อ่านexample, missing/invalid/mismatch/SSL/query options, safe errors, guardก่อนdriver, read-only query/response identity และ CLI compile compatibility.

ไม่มี UI/browser changes จึงไม่รัน E2E ซ้ำใน S07. ผล50เคสใน S06เป็นหลักฐานรอบก่อน ไม่ใช่ current DB/schema journey proof. ไม่รัน fresh install/CI/Linux/schema integration. Reviewerแจ้ง fresh auditวันที่15ยัง9entries (5high/4moderate) ตามสองchainsเดิม; developerไม่ได้รัน audit ซ้ำหรือแก้dependencies. ทะเบียน [M0 risks](2026-10-14-m0-review.md) ยังมีผล.

## Ownership และงานถัดไป

เทียบ local snapshot `tmp/s07/protected-hashes.json`: **70 protected files /0changes** หลัง source เสร็จ รวม central records/private-env example/app/UI/design/schema/query/catalog/samples/dependencies/configs ที่อยู่นอก scope. Snapshot ไม่เก็บ private env values. Gitยัง main ไม่มี staged files/commit/push/deploy; งานเดิมก่อน S07 อยู่ครบและอย่านับทั้ง working tree เป็น delta ของแพ็กเกจนี้.

Reviewerตรวจ source/contracts กับ proof นี้แล้วอัปเดต central status ของตน. **พักก่อน S08**: ต้องรับ popularity unknown/publication mapping, schema/constraints/stable keys ก่อน M2 migration/atomic seed/query/fresh-DB gate ตามแผน. ไม่มีสิทธิ์รัน writes เพิ่มจากการที่ readiness ผ่าน. Jirawatเป็นผู้ส่งข้อมูลให้แชตออกแบบ; ไม่แก้ design files หรือส่งข้อความแทนผู้ใช้.
