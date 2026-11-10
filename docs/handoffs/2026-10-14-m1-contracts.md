# DEVSTACK — S03–S05 / M1 contracts ส่งตรวจ

วันที่ตรวจและปิดแพ็กเกจ **2026-10-15 (Asia/Bangkok)**. คงชื่อไฟล์ 2026-10-14 ตาม dispatch เดิม. สถานะ: implementation/docs พร้อมให้ reviewer รับ S03–S05; **พักก่อน S06**. ไม่อัปเดตสถานะใน central checklist เอง.

เริ่มจาก [contract และ migration guide](../contracts/stack-decision-v1.md), [reviewer dispatch M1](2026-10-14-m0-review.md), `tasks/plan.md` และ `tasks/todo.md`. Gate นี้เป็น shared contracts/validators/expected fixture proof; ไม่ใช่ engine หรือ MVP acceptance.

## สิ่งที่ส่ง

| Package | ผลงานและหลักฐาน |
| --- | --- |
| S03 | แปด canonical roles แยก category, authored eligibility/capabilities, full-stack implicit backend, explicit external backend และ hosting/cloud mapping ที่ต้องผ่าน eligibility; Template/Result rows → Builder → URL → strict restore ไม่หายทั้ง integrated Next.js, React+FastAPI และ Python API |
| S04 | Unknown-JSON catalog guard, enum/text/all-score-keys/integer1–5/http(s)/known refs/duplicates; role metadata validation; strict URL restore ที่คืน issues; input normalization และ future outcome boundary สำหรับ finite scores, factors/reasons, architecture/language fit และ critical compatibility |
| S05 | 13 authored expected cases พร้อม schema/round-trip/rejection/equivalence/tie checks. ระบุ synthetic scores/evidence ชัดเจน; ไม่รัน legacy recommendation engine แทน behavior proof |

กรณี reviewer พบ `frontend=nextjs&backend=nextjs` แก้ด้วย failing-first regression แล้ว: แม้ metadata eligible ทั้งสอง roles จะเก็บ framework ที่ frontend เพียงครั้งเดียว, คืน `redundant-coverage`, coverage เป็น integrated. Query reverse-order ให้ผลเดียวกัน; raw coverage helper ไม่อ้าง separate services. Duplicate technology ทั่วไปคืน recovery issue และเก็บ role ตาม canonical order; duplicate normalized role ลบ binding เพื่อให้เลือกใหม่.

Invalid-domain fixture เดิมที่ใส่ fake category/difficulty และ `javascript:`/`file:` URLs เคยคืน []; เพิ่ม red test ก่อนแก้แล้วตรวจพบแต่ละ issue. มี tests ของ malformed JSON, unsafe/userinfo URLs, missing score keys, non-finite/out-of-range/fractional scores, unknown/duplicate refs, eligibility และ oversized queries. Outcome tests ไม่ยอมให้ละ critical pair หรือใส่ critical=false เพื่อหลบการตรวจ.

## Files ของ M1

Source/test 13 ไฟล์ในแพ็กเกจนี้:

- `src/types/domain.ts`: shared roles, metadata และ future output contracts; แยก legacy result type.
- `src/lib/stack-roles.ts`, `src/lib/stack-roles.test.ts`: import/recovery/coverage และ architecture regressions.
- `src/lib/builder-url.ts`, `src/lib/builder-url.test.ts`: strict restore ใหม่ โดยเก็บ serializer/parser APIs เดิม.
- `src/lib/validation.ts`: shared unknown/text/slug/http(s) guards.
- `src/data/validation.ts`, `src/data/validation.test.ts`: catalog/metadata boundary.
- `src/lib/decision-validation.ts`, `src/lib/decision-validation.test.ts`: normalized answers และ proposed output validation.
- `src/test/fixtures/decision-cases.ts`, `src/test/decision-fixtures.test.ts`: expected fixtures/schema proof.
- `src/lib/recommendation.ts`: เปลี่ยนเฉพาะ imported type กับ return annotation เป็น `LegacyRecommendationResult[]`; algorithm คงเดิม.

เอกสารเพิ่ม `docs/contracts/stack-decision-v1.md`, handoff ฉบับนี้ และ latest row ใน `docs/handoffs/README.md`. Git diff จาก HEAD ยังรวมงาน Foundation/M0 ที่รับแล้วและไฟล์เดิมที่ยังไม่ commit; อย่านับทั้ง working tree เป็น M1 delta.

## ผลตรวจบน final source

รันจริง 2026-10-15; ทุกคำสั่งด้านล่าง exit0:

| คำสั่ง | ผล |
| --- | --- |
| `npm.cmd run lint` | ผ่าน |
| `npm.cmd run typecheck` | ผ่าน |
| `npm.cmd run test:run` | **15 files / 101 tests ผ่าน**, Vitest 4.1.11; ไม่ skip |
| `npm.cmd run build` | Next.js 16.3.8 production build ผ่าน |
| `$env:PLAYWRIGHT_PRODUCTION='1'; npm.cmd run test:e2e -- --workers=2 --reporter=line` | **50 tests ผ่าน (23.4s)**: Chromium desktop + Pixel 7 emulation บน production server |
| `git diff --check` | ผ่าน; มีเพียง Git LF/CRLF notices |

Unit baseline จาก M0 คือ 12 files/33 tests; M1 เพิ่ม 68 เป็น 101. ชุด fixture proof มี 16 tests (13 case examples + 3 cross-case checks); ชุด outcome/input boundary มี 19. Full suite ยังตรวจ behavior เดิมด้วย. E2E 50 เคสเป็น foundation/preview regression proof ตาม scope เดิม ไม่ได้ทดสอบ UI ของ future engine/Builder strict boundary ที่ยังไม่เชื่อม.

Unit run ก่อนพักวันที่14ไม่เริ่มเพราะ automatic approval review ติด usage limit; ไม่ใช้เป็นผล fail/pass. รอบวันที่15ได้รันจริงและผ่านแล้ว. Build/unit/browser รัน escalated เพื่อให้ process/temp operations ทำงานตามข้อจำกัด environment เดิม. Reviewer แจ้งว่ารัน full unit suite ซ้ำเองผ่าน101/101 และยังไม่พบ blocker ใหม่ใน source เบื้องต้น; ไม่ใช้ข้อความนั้นแทน final reviewer acceptance ของเอกสาร/แพ็กเกจ.

`test-results/.last-run.json` หลังรอบนี้เป็น passed/failedTests=[]; เป็น generated artifact ที่จะถูกแทนที่เมื่อรันครั้งหน้า. ไม่ได้อ้าง clean reinstall, CI/Linux, DB integration หรือ production deployment จาก local gates นี้.

## Ownership และสภาพแวดล้อม

เทียบ SHA-256 กับ `tmp/m1/protected-hashes.json` ที่เริ่ม M1: **65 protected files, 64 คงเดิม, 1 ต่างคือ `tasks/plan.md`**. Reviewer ยืนยันการแก้ไฟล์นั้นเองเพื่อเพิ่ม technical Neon HTTP seed note หลัง dispatch; developer ไม่แก้และไม่ revert. App/components/DB/Drizzle/design, PRODUCT, AGENTS, CLAUDE, central todo, dependencies/lock และ configs ที่อยู่ใน snapshot คงเดิม. Catalog content `src/data/catalog.ts` ไม่เปลี่ยนใน M1. Snapshot เป็น local review aid ไม่ใช่ tracked release artifact.

Branch ยังเป็น `main`; งานก่อนหน้าเก็บอยู่ครบ ไม่มี staged files/commit/push/deploy. ไม่ provision/connect/migrate/seed DB และไม่ขอ credentials. ยังไม่มี confirmed Neon development target ตาม dispatch; reviewer ช่วย setup เมื่อถึง S07. ไม่มีการเลือก visual direction หรือแก้ UI/design records.

Dependencies คงจาก M0; ไม่รัน audit ใหม่ใน M1. ผล audit วันที่14 (production0, dev9 affected entries จาก braces/esbuild chains) และ follow-up SEC-M0-01/02 ยังอ้างจาก [M0 acceptance](2026-10-14-m0-review.md), ไม่อ้างเป็น audit snapshot วันที่15. ทบทวนก่อน M2/CI/release ตามทะเบียนและวันที่2026-10-21; ไม่มี automation ตั้งเพิ่ม.

## Migration และข้อจำกัดที่ต้องรับรู้

1. `RecommendationResult` ใหม่มี canonical selections/factors/reasons/compatibility/architecture. Engine เดิมคืน `LegacyRecommendationResult`; ไม่แปลงโดยเติม metadata/reasons ปลอม. ปัญหาเดิมของ engine เช่น empty/non-finite/duplicate/incompatible candidates ยังต้องแก้ S18–S19.
2. `parseBuilderState` เดิมเป็น syntax-only; new strict `restoreBuilderState` ต้องใช้ validated authored role catalog และ caller ต้องแสดง issues. ยังไม่เปลี่ยน live route/share flow. S22–S24 ต้องเชื่อมแล้วทดสอบจริง.
3. `validateCatalog(input)` โดยไม่ส่ง role metadata เป็น **draft structural mode** ตาม CLI เดิม. issues=[] ไม่พิสูจน์ eligibility/facts/official links/license/published readiness. เพิ่ม optional role context สำหรับ authored callers แล้ว; ยังไม่เปลี่ยน seed/schema/query pipeline.
4. Fixture scores 80/70, compatibility และ evidence IDs เป็น synthetic response examples. Schema-green ไม่พิสูจน์ actual candidate generation/ranking/score formula, reason semantics หรือ source evidence. Outcome guard ตรวจ references/shape และ coherent selected architecture; ไม่ resolve evidence registry หรือพิสูจน์ insufficient-data search completeness.
5. Single language slot หมายถึงภาษา implementation หลักของ role ที่อธิบาย; cross-language frontend/backend ต้องมี architecture กับ compatibility evidence. ไม่รองรับหลาย service instances. Category cloud ไม่ได้รับ deployment eligibility อัตโนมัติ.

## ขั้นต่อไปของผู้รับ

Reviewer ตรวจรับ S03–S05 และอัปเดตแผน/checklist ของตนก่อน dispatch S06. Contract guide มี mapping, examples, recovery policy, API migration และ bounds สำหรับ S06/ทีมออกแบบ; developer ไม่ส่งข้อความหรือเขียน design brief ทับเอง.

S06 ต้องวิจัย/author sample content และ evidence จริงตาม scope ที่รับ พร้อม role metadata ก่อนใช้กับ published feature. M5/S18–S19 ต้องเพิ่ม actual-engine behavior tests ที่เห็น failing legacy behavior ก่อนแก้ แล้วพิสูจน์ fixtures/ranking/defaults/priority dedupe/finite scores/reasons จริง; ห้ามใช้ fixture-schema suite นี้เป็นเครื่องหมายว่า engine เสร็จ. M2 DB และ M6 browser integration ยังรอแพ็กเกจของตน.
