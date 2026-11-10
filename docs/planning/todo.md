# DEVSTACK — งานย่อยของแผนฉบับเสนอ

สถานะ 2026-10-14: **Archived proposal — รวมเข้า live checklist แล้ว**. ใช้ [tasks/todo.md](../../tasks/todo.md) และ [tasks/plan.md](../../tasks/plan.md). กล่องด้านล่างเป็น snapshot ของข้อเสนอ ไม่ใช่สถานะปัจจุบันและไม่แก้ต่อ.

เจ้าของ: DEV = แชตพัฒนารุ่นแรก, REVIEW = แชตนี้, DESIGN = แชตออกแบบผ่าน Jirawat. ทุกงาน UI ต้องใช้ design handoff ที่รับแล้ว; หากยังไม่มีให้งาน logic/data ที่ไม่ขึ้นกับภาพทำต่อได้ แต่ไม่อ้างว่า UI ของ feature เสร็จ

ก่อน dispatch แต่ละแพ็กเกจต้องยืนยัน file ownership. Files เป็นกลุ่มที่คาดว่าจะใช้ ไม่ใช่ใบอนุญาตแก้ทั้งกลุ่ม. S/M ให้แตกเมื่อเกิน ~5 files หรือมากกว่าหนึ่ง subsystem. Full commands และ standing gates อยู่ใน plan

| ID / milestone | เจ้าของ / scope | Acceptance และ verification | Files likely touched / เชื่อมงานเดิม |
| --- | --- | --- | --- |
| S01 / M0 — สถานะและการรับงาน | REVIEW + DEV / S | Git baseline/งานเดิมแยกชัด; latest handoff/README ตรง; scaffold/UI/DB gates ไม่ปน; review เอกสารและ diff | tasks, README, handoff; 1–7 |
| S02 / M0 — Dependency patches | DEV / M แยก upgrade หากจำเป็น | triage runtime/dev advisories; patch+lockfile review ไม่ force; lint/typecheck/unit/build/production E2E ผ่าน; เก็บ audit snapshot และเหตุผลรายการที่ defer | package files, targeted config; 3 + security maintenance |
| S03 / M1 — Role/capability/result contract | DEV, REVIEW รับ / M | 8 roles แยกจาก categories; full-stack/hosting/cloud mapping; 3 stack examples ไม่ทำข้อมูลหายและมี reasons/compatibility shape; typecheck + fixtures | types/domain, builder URL, contract tests/docs; 9/18/22/28/30 |
| S04 / M1 — Boundary validators | DEV / M | enums/required fields/score keys/refs/roles/http(s)/slug/length limits reject ผิด; invalid inputs recover; tests รวม malicious protocol และ duplicate/unknown refs | data validation, tests, domain; 9/11/20/38/44 |
| S05 / M1 — Decision fixtures | DEV / S | แสดง expected behavior ของ empty/incomplete/duplicate/incompatible/language fit/ties/explanations; fixture มี source/สมมติฐานและ expected result ไม่ mirror implementation | recommendation/compatibility fixture tests; 22–25/44 |
| S06 / M1 — Verified content samples | DEV ดูแล facts, DESIGN ใช้ / M | ประมาณ 8–12 technologies หรือจำนวนที่ sample relations ต้องใช้ + 3 stacks + 1 path; official sources/date/tradeoffs/score rationale ครบ; draft ไม่อ้าง verified | data/catalog, editorial evidence; 11/33/37/38 |
| S07 / M2 — Local env และ dev target | DEV, Jirawat ยืนยัน target / S | CLI env โหลดถูก; รายงานเฉพาะ readiness/target identity ที่ไม่ลับ; dev/prod แยก; ยังไม่ seed จนยืนยัน target | env example, DB CLI init/client, config; 8/10 |
| S08 / M2 — Schema และ stable identities | DEV / M | domain constraints/refs/indexes ตรง contracts; path/step stable keys; migration review ไม่กระทบ target อื่น; schema/constraint tests | schema, generated migration/meta; 9/33/35 |
| S09 / M2 — Atomic seed | DEV / M | validate-before-write; repeat semantic state; changed seed ไม่มี stale seed-owned data; failure rollback; ตรวจกลไก driver จาก installed docs | seed, seed-data, targeted tests; 10/11 |
| S10 / M2 — Typed server queries/cache | DEV / M | relations/rules/presets/path links ไม่หายเมื่อใช้ DB; server-only; cache หนึ่งชั่วโมง/revalidate; missing/failure semantics ชัด; parity tests | queries/client, query tests; 12/43 |
| S11 / M2 — Fresh DB integration gate | DEV + REVIEW / M | fresh migrate → seed twice → changed seed → injected failure; constraints/query parity/keys ผ่าน; commands จริงบันทึก; ไม่ใช้ count-only proof | check/integration tests/scripts/handoff; 9–12/45 |
| S12 / M3 — Home และ catalog presentation | DEV + DESIGN handoff / M | published query data/cards มี actions และ loading/error/empty; Home ไม่โฆษณา feature ที่ยังใช้ไม่ได้; component/runtime checks | Home, technology presentation; 13/14 |
| S13 / M3 — Search/filter/sort | DEV / M | case-insensitive fieldsตามแผน; filters combine; URL/back/reload/clear/no-match; unit + Explore E2E | technologies route, catalog helpers, tests; 15/16 |
| S14 / M3 — Technology detail | DEV / M | valid slug factual detail/related/resources; invalid unpublished slug not-found; readable long content/keyboard; Home→Explore→Detail E2E | technology detail route/query/presentation/tests; 17 |
| S15 / M4 — Stack list/detail | DEV / M | roles/rationale/constraints/related learning จาก verified data; links valid; full-stack roles ไม่ซ้ำ; runtime + contract tests | stacks routes/presentation/query; 18/19 |
| S16 / M4 — Compare selection/presets | DEV / M | 6 presets refs valid; 2–3 selections, duplicate/limit/missing/category mismatch มี recovery; URL stable; tests | compare contract/helpers/presentation; 20/21 |
| S17 / M4 — Contextual comparison | DEV / M | เปรียบเทียบตามหน้าที่/โจทย์ อธิบายกรณีเทียบตรงไม่ได้; mobile criteria อ่านได้; share/reload/back E2E; handoff selection ไป Builder มี fixture ก่อน integration | compare route/view/E2E; 21 |
| S18 / M5 — Profiles และ score weights | DEV / M | 9 project types ตาม contract; required/optional roles ไม่บังคับ toolsเกินจำเป็น; defaults/priority dedupe/0–100 normalization/language preference มี tests | recommendation profiles/scoring/tests; 22/23 |
| S19 / M5 — Candidates/ranking/explanations | DEV / M แตกหากเกิน | verified template-based candidates + bounded valid substitutions; required roles/critical compat checked; unique up to 3 finite scores; factor reasonsตรง answers; S05 fixturesผ่าน | recommendation/compatibility pure modules/tests; 24/25 |
| S20 / M5 — Wizard | DEV + DESIGN handoff / M | 4 question groups; labels/default/skip/backรักษาคำตอบ; invalid answersไม่เข้าengine; keyboard/mobile; component/E2E | recommend route/client wizard; 26 |
| S21 / M5 — Results | DEV / M | same engine outputs; answer edit, reasons/tradeoffs/limitations, fewer/no-result; detail/Builder links; idea→results E2E | result view/routes/E2E; 27 |
| S22 / M6 — Builder selection | DEV / M | single selection 8 roles, full-stack coverageตาม contract, searchable replace/remove, partial/complete state; template/result importไม่หาย; tests | builder route/state/presentation; 28 |
| S23 / M6 — Compatibility feedback | DEV / M | 4 statusesมี reason/text/action; unknownไม่เขียวโดยเดา; contradictory pairsอธิบายได้; tests + runtime | compatibility module/view/tests; 29 |
| S24 / M6 — Share/restore | DEV / M | stable query; validate known/role-eligible values; copy success/failure fallback; refresh/back/import recoverไม่เงียบ; E2E | builder-url/share UI/tests; 30 |
| S25 / M6 — Favorites | DEV / M | tech/stack keys versioned; add/remove/reload/corruption/storage-denied; saved noticeตรงผล; favorites E2E | storage helper/favorites controls/route/tests; 31/32 |
| S26 / M7 — Learning content/contracts | DEV / M | 8 pathsมี 6–10 meaningful steps, outcomes/prerequisites/resources/stable keys; linked itemเผยแพร่ได้; validator + editorial proof | data/domain/path validation; 33 |
| S27 / M7 — Learning list/detail | DEV / M | readable outcomes/steps/resource links; valid/invalid routes; actual related entry pointsไม่แต่ง; runtime checks | learning routes/views/queries; 34/36 |
| S28 / M7 — Progress และ cross-links | DEV / M | resume/reset/denied/corrupt/version/reseed behavior; technology/stack/result→matching pathหรือvalid list fallback; E2E | progress storage/hooks/path views/tests; 35/36 |
| S29 / M8 — Complete published catalog | DEV + REVIEW / แบ่ง batches | 60–80 published tech, 12 stacks, 6 presets, 8 paths; sources/claims/links/scores/relationsครบ; draftไม่หลุด; content validatorและURL editorial review | data/evidence; 37/38 |
| S30 / M8 — About/SEO | DEV, DESIGN copy / M | purpose/scoring/local storage limitsตรง; route metadata/canonical/sitemap/robotsถูก actual environment; no fabricated URL; tests/smoke | about/metadata routes; 39/40 |
| S31 / M8 — Browser/performance audit | REVIEW + DEV, DESIGN feedbackผ่าน Jirawat / แบ่ง fixes | all actual journeys light/dark375/768/1280/zoom200; focus/contrast/overflow; real bundle/query/cache profiling+budget; report tested/unverified | targeted fixes/browser evidence; 41–43/47 |
| S32 / M8 — Complete verification/CI | DEV + REVIEW / M แยก CI หากจำเป็น | meaningful unit/DB/E2E gates pass; CI safe for untrusted PRs; no auto migrations; frontend/DB failure/storage-invalid cases covered; fresh resultsไม่ใช้ของเก่า | tests/workflow/handoff; 44–47 |
| S33 / M9 — Preview และ prod data preparation | DEV, Jirawat อนุญาตบริการ/Git/deployรอบนี้ / M | limits/account/targetชัด; dev/prod isolated; migrations+data prepared/reviewed; previewจริงsmokeผ่าน; no prod seed on PR preview | deployment/env/runbook; 48–50 |
| S34 / M9 — Public release และ case study | DEV + REVIEW, Jirawat อนุญาตเผยแพร่ / M | promote verified build; online journeys desktop/mobile+logsผ่าน; actual screenshots/README/demo/source/limits/runbook/rollbackครบ; ไม่แก้ Developer Profile | docs/release artifacts; 51/52 |

## Checkpoints และหลักฐานที่ต้องแนบ

- [ ] อนุมัติแผนก่อน dispatch; ไม่ติ๊กข้อนี้แทน Jirawat
- [ ] M0: baseline/doc ownership + audit triage + current full checks
- [ ] M1: contracts + expected fixtures + verified sample content; ออกแบบใช้ข้อมูลชุดเดียวกัน
- [ ] M2: fresh database integration และ semantic repeatability/rollback/query proof
- [ ] M3: Discovery journey พร้อม design/runtime acceptance
- [ ] M4: Stacks/Compare shareable contextual flow
- [ ] M5: Recommendation core fixturesผ่านก่อน Results; Wizard→Results ไม่มีคำแนะนำที่แต่งให้ครบ
- [ ] M6: Builder import/replace/share/reload และ Favorites persistence/error
- [ ] M7: Learning/progress/cross-links
- [ ] M8: full published content + actual feature QA/SEO/performance/CI
- [ ] M9: real preview/prod URL verification + evidence/runbook/case study

ทุก handoff ระบุ: package IDs, changed files, contract/design version, tests+ผลจริง, screenshotเมื่อเป็น UI, residual issues และจุดพัก. ผู้ตรวจปิดงานตามหลักฐาน ไม่ดูจากจำนวนไฟล์หรือเวลาที่แชตทำงาน
