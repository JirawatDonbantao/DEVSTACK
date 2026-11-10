# DEVSTACK — แผนจัดระเบียบและส่งมอบรุ่นแรก

วันที่ 2026-10-14 · สถานะ **Archived proposal — อนุมัติและรวมเข้าแผนกลางแล้ว**

เอกสารนี้เป็น snapshot ของข้อเสนอที่ Jirawat อนุมัติแล้ว ไม่ใช่ live plan. ใช้ [แผนกลาง](../../tasks/plan.md) กับ [checklist](../../tasks/todo.md) สำหรับงานปัจจุบัน. เนื้อหาด้านล่างเก็บเป็นประวัติ ณ เวลาที่เสนอ ไม่แก้สถานะต่อในไฟล์นี้.

## 1. สิ่งที่ต้องได้เมื่อจบ

DEVSTACK ช่วยผู้ใช้ค้นหาเทคโนโลยี เข้าใจข้อดี/ข้อจำกัด เปรียบเทียบ รับคำแนะนำ Stack ที่มีเหตุผล ปรับชุดเครื่องมือ แชร์ และเริ่มเรียนต่อ. รุ่นแรกต้องใช้งานจริงทั้งมือถือ/เดสก์ท็อป ธีมสว่าง/มืด มีข้อมูลที่ตรวจแล้ว และมี URL ออนไลน์พร้อมหลักฐานนำเข้า Portfolio ภายหลัง

ยึดขอบเขตและเทคโนโลยีจากแผนปัจจุบัน: Next.js App Router, React, JavaScript/JSX สำหรับ UI, TypeScript สำหรับ contracts/decision logic, Tailwind/Radix, Neon PostgreSQL/Drizzle, localStorage สำหรับข้อมูลส่วนตัว และ Vercel เป็นเป้าหมายเผยแพร่. ต้องตรวจคู่มือเวอร์ชันที่ติดตั้งก่อนแก้โค้ด ไม่ยึดเวอร์ชันที่มีช่องโหว่ไว้เพียงเพราะเคย pin

ยังไม่มี Login, Admin/CMS, AI API, OCR, การ sync ข้อมูลส่วนตัวข้ามเครื่อง, microservices หรือการเปลี่ยน UI ทุกไฟล์เป็น TypeScript. การรองรับ project type “AI App” หมายถึงแนะนำเทคโนโลยีสำหรับงานประเภทนั้น ไม่ใช่เพิ่ม AI API ให้ DEVSTACK

## 2. ตอนนี้อะไรยังไม่ตรงกัน

| ประเด็น | หลักฐานและผลกระทบ | วิธีจัดระเบียบ |
| --- | --- | --- |
| สถานะเอกสาร | README ชี้จุดพักเก่า; scaffold/UI/aggregate DB gate ถูกเรียกรวมว่า Foundation | แยก gate และมี checklist กลางที่เจ้าของคนเดียวแก้ |
| ความสามารถที่แสดง | หลายหน้าเป็น preview; Home แสดงจำนวนข้อมูล แต่ยังใช้เครื่องมือเหล่านั้นไม่ได้ | แยก implemented/verified/planned; เปิดตัวเมื่อ core journeys ครบ |
| ข้อมูล | 72 website URLs สร้างจาก slug; คะแนนและคำอธิบายยังเป็นแม่แบบ | draft กับ published แยกกัน; ตรวจข้อมูลก่อนนำเข้าฟีเจอร์ |
| คำแนะนำ | รวมอันดับของแต่ละ category; ไม่ตรวจทั้งชุด; empty/duplicate results ผิด | ใช้ candidates ที่มีฐานความเข้ากัน แล้วตรวจ/จัดอันดับ/อธิบาย |
| บทบาท | category, template role และ Builder query key ใช้คนละชื่อ | contract กลางแยก category กับ role/capabilities |
| Database | Seed ไม่ atomic; query คืน relations ว่าง; ไม่มี integration proof | schema/seed/query/cache/CLI env ต้องผ่าน fresh DB gate |
| การทดสอบ | 33 unit + 50 E2E ผ่าน แต่ครอบคลุม foundation/preview เป็นหลัก | ทุก feature มี behavior tests และ E2E journey ของตัวเอง |
| Dependencies | ผล audit clean เก่าไม่ตรงกับ advisory snapshot ล่าสุด | triage/update อย่างมีขอบเขต ไม่ใช้ forced bulk remediation |

UI Foundation ตรวจซ้ำผ่านแล้วและใช้ต่อได้ ไม่รื้อทั้งหมด. สถานะเดิม 7/52 numbered tasks = 13.5% เป็นเพียงจำนวนงานปิด ไม่ใช่เวลา. งานออกแบบ D01–D17 แยกจาก 52 งานพัฒนาและยังไม่ถือว่าเสร็จ

## 3. เจ้าของงานและการคุยระหว่างแชต

| ผู้รับผิดชอบ | งานของตน | ขอบเขตที่ต้องรักษา |
| --- | --- | --- |
| Jirawat | อนุมัติแผน ขอบเขตและทิศทางดีไซน์ เลือก/ยืนยันบริการกับเป้าหมาย DB อนุญาต Git/เผยแพร่เมื่อถึงขั้น | เป็นคนส่ง brief และ feedback ให้แชตออกแบบ |
| แชตนี้ — ผู้ตรวจและวางแผน | แผนกลาง ข้อกำหนดระบบ ขอบเขตส่งงาน ตรวจรับหลักฐานและความเสี่ยง | ไม่เลือกดีไซน์แทนแชตออกแบบ และไม่ส่งข้อความให้แชตออกแบบเอง |
| DEVSTACK — พัฒนารุ่นแรก | logic, contracts, DB, queries, state, routing, integration, tests และนำแบบที่รับแล้วมาเชื่อมฟีเจอร์ | ไม่แต่งข้อมูลจริง ไม่เปลี่ยน product/design contract เอง |
| ตรวจสอบการออกแบบเว็บและ Figma | UX, IA, flows, wireframes, visual direction, Figma, tokens, responsive/state specifications และ UX copy | ไม่เปลี่ยน schema/scoring/URL contract หรือเพิ่ม feature เอง; เรื่องระบบส่งผ่าน Jirawat มายังผู้ตรวจ |

ทั้งสองแชตใช้ checkout เดียวกัน จึงห้ามแก้ไฟล์เดียวกันพร้อมกัน. แชตออกแบบส่งแบบและ handoff ก่อน; หาก Jirawat ให้ลงโค้ด UI ด้วย ต้องระบุไฟล์ presentational ที่เป็นเจ้าของและ props contract ต่อแพ็กเกจ. แชตพัฒนาจะเชื่อมข้อมูล/พฤติกรรมในไฟล์ของตน. งาน tokens, globals.css, header และ primitives เป็น shared files: ผู้ตรวจระบุเจ้าของรอบนั้นและส่งมอบก่อนอีกฝ่ายแตะ ไม่กำหนดว่าออกแบบมีสิทธิ์แก้ source ทั้งหมดโดยอัตโนมัติ

เมื่ออนุมัติ: ผู้ตรวจรวมแผนนี้ลง `tasks/plan.md` และรวมงานย่อยเข้ากับ `tasks/todo.md` โดยเก็บงานเดิม 1–52 และประวัติหลักฐาน. เอกสารใน `docs/planning/` เปลี่ยนเป็น archived proposal พร้อมชี้ไฟล์ใช้งานจริง ไม่ปล่อยสอง checklist เป็น live record พร้อมกัน. ก่อนอนุมัติไฟล์เดิมยังเป็นสถานะจริงทั้งหมด

ผู้ตรวจเป็นเจ้าของแผน/checklist กลางหลังรวม; แชตพัฒนาแจ้งรายการที่เสร็จและหลักฐานใน handoff; แชตออกแบบดูแล `docs/design/` และ Figma. PRODUCT.md เป็นข้อเท็จจริงผลิตภัณฑ์ร่วม การแก้ scope ต้องผ่าน Jirawat ไม่ใช้การเพิ่มข้อความในไฟล์เป็นการอนุมัติ

## 4. ระบบข้อมูลและโครงสร้างที่ยึดร่วมกัน

เส้นทางข้อมูล: **แหล่งทางการ → authored catalog/validation → seed/migrations → Neon → server-only queries/cache → pages → browser interactions**. Favorites/progress อยู่ใน browser เท่านั้น ไม่เขียนเข้า shared database. Query หรือ DB error ต้องแสดง failure/retry; invalid slug แสดง Not Found; ห้ามใช้ seed fallback ในเว็บที่เผยแพร่เพื่อซ่อน DB failure

| ตำแหน่ง | หน้าที่ |
| --- | --- |
| `src/types/` | domain, role, result และ persistence contracts |
| `src/data/` | authored seed content, evidence และ validation; ย้ายแบ่งหมวดเมื่อช่วยการดูแลจริง |
| `src/lib/` | pure recommendation, compatibility, catalog filters, URL และ storage helpers |
| `src/db/`, `drizzle/` | client/query/schema/seed/check/migrations; server-only boundaries |
| `src/app/` | routes, server fetching, client orchestration และ connected states |
| `src/components/` | primitives, layout และ feature presentation; ใช้ props ที่ตกลงไว้ |
| colocated `*.test.*`, `e2e/` | unit/component/integration ตาม convention และ browser journeys |
| `docs/design/`, `docs/handoffs/`, `tasks/` | แบบ, หลักฐานส่งต่อ และแผน/checklist ที่ใช้งานจริง |

ไม่สร้าง REST/GraphQL backend ซ้ำเพียงเพื่อเรียก query ภายใน Next.js. ยังไม่สร้าง Redis, search service หรือ monorepo. ไม่มีการย้ายไฟล์ทั้งหมดเพื่อความสวยงามของ folder; refactor เฉพาะส่วนที่งานนั้นต้องใช้

### Contracts ที่ต้องตกลงก่อนวาดและเขียน feature

1. **Technology กับ Stack role:** category ใช้จัดหมวด; role ใช้บอกหน้าที่ในชุด. Builder คงแปด role keys เดิม language/frontend/backend/database/orm/ui/testing/deployment เป็นฐาน. hosting map เป็น deployment; Cloud ต้องเลือกบริการ/รูปแบบที่ทำหน้าที่ deployment ได้จริง ไม่ map cloud ทุกตัวโดยเดา
2. **Full-stack framework:** เลือกครั้งเดียวและบอกว่าครอบคลุมบทบาทใด. เสนอเก็บ framework ผ่าน frontend slot พร้อม capability ที่อนุมาน backend เมื่อไม่ได้เลือก backend แยก. ถ้าเลือก external backend ต้องอธิบาย architecture นั้น. ก่อนล็อก C01 ต้องทำ round-trip ตัวอย่าง Next.js แบบ full-stack, React+FastAPI และ Python API ให้ครบ; ถ้ารูปแบบนี้ทำข้อมูลหายให้ผู้พัฒนาเสนอแก้ contract ก่อนเริ่ม UI ไม่เพิ่ม key ที่ serialize ไม่ได้
3. **Language preference:** เป็นความชอบ ไม่ใช่การห้ามข้ามภาษาแบบเหมารวม. Frontend JS + Backend Python เป็นชุดที่มีเหตุผลได้ แต่ primary language ของ Backend ต้องตรงกับ framework/runtime และการอธิบาย. Project profile กำหนด required roles ตามงาน ไม่บังคับ database/ORM ใน Portfolio ที่ไม่จำเป็น
4. **Compatibility:** `compatible`, `needs-configuration`, `incompatible`, `unknown` พร้อมเหตุผลและหลักฐานที่เกี่ยวข้อง. Unknown ไม่แปลว่า compatible และไม่ใช้เป็น hard block ใน Builder. Recommendation ต้องมีหลักฐานเพียงพอสำหรับความสัมพันธ์หลักที่จำเป็น ห้ามเสนอชุดที่ทราบว่า incompatible
5. **RecommendationResult:** คืน selections ที่ระบุ role, score ที่ finite 0–100, factors/reasons ที่อิง answers, tradeoffs, compatibility และ next actions. โค้ด UI ต้องไม่สร้างเหตุผลขึ้นเอง. ไม่บังคับคืน 3 ถ้ามีชุดจริงน้อยกว่า; ไม่มี candidate ใช้ empty state
6. **Scores/evidence:** scale 1–5 เป็น editorial suitability; match 0–100 เป็นผล ranking ไม่ใช่ benchmark/probability. แต่ละ published item มี official links, reviewed date/source และ rationale ของ claims/scores. Detail links รับเฉพาะ protocol ที่อนุญาต; unknown/missing ต้องมีสถานะที่ตรวจได้
7. **URL contract:** stable keys/order, known slugs, role eligibility, limits และ restoration. Home/Explore filters, Compare และ Builder ต้องแชร์/refresh/back ได้โดยไม่ทำ state หาย. Unknown/invalid/oversized query ต้อง recover พร้อมบอกว่าละรายการใด ไม่แสดงว่ากู้ครบแล้วหากค่าหาย
8. **Personal data:** versioned favorites/progress ใช้ stable technology/stack/path/step IDs. Corrupt/blocked storage และ clipboard failure ต้องมี recovery. ไม่แจ้ง Saved/Copied ถ้าทำไม่สำเร็จ; reseed ไม่เปลี่ยน step identity โดยไม่มีกติกาย้ายข้อมูล

### แนวทาง Recommendation ที่เสนอ

เริ่มสร้าง candidates จาก curated templates และ replacements ที่ผ่านกฎที่กำหนด แทนผสมทุก category ตามอันดับหรือสร้าง Cartesian combinations ทั้ง catalog. ยังเป็น rule-based recommendation: ต้องกรองตามโจทย์ ตรวจ required roles/ecosystem/compatibility คำนวณจาก answers แล้วจัดอันดับอย่าง deterministic ไม่ใช่แสดง 3 templates เดิมให้ทุกคำตอบ

ลำดับ: validate answers → project profile → complete candidates → check critical relationships → weighted scoring → deduplicate/tie-break → explain factors → return up to 3. กำหนด weights/defaults และข้อจำกัดไว้ใน contract; duplicate priorities ต้องไม่เพิ่มน้ำหนักซ้ำโดยไม่ตั้งใจ. เมื่อ verified candidates ไม่มีความหลากหลายพอ ให้บอกข้อจำกัดและขยายฐานข้อมูล ไม่เติมชุดมั่วให้ครบจำนวน

## 5. ลำดับงานตั้งแต่ตอนนี้ถึงจบ

แต่ละ milestone เป็นกลุ่มงาน ไม่ใช่ก้อนให้เขียนทั้งหมดครั้งเดียว. งานย่อย S01–S34 ใน [todo.md](todo.md) เป็นแพ็กเกจที่ส่งต่อได้ทีละ 1–3 งาน; หากเกินประมาณ 5 ไฟล์หรือหลาย subsystem ให้แตกก่อนเริ่ม. เกณฑ์ออกแบบกับเกณฑ์ฟังก์ชันต้องผ่านทั้งคู่เมื่อส่ง feature

| Milestone | งานหลัก / Dependency | สิ่งที่ต้องผ่านก่อนเลื่อน |
| --- | --- | --- |
| M0 — จัดฐานงาน | รับแผน/ownership, baseline, dependency remediation; S01–S02 | สถานะชัด, patches triaged, checks ผ่าน, ไม่มีการแตะงานเดิมโดยไม่รู้เจ้าของ |
| M1 — กติกากับข้อมูลตัวอย่าง | หลัง M0; S03–S06 | contracts + validators + realistic fixtures/sample sources พร้อม; แชตออกแบบนำไปใช้ได้ |
| M2 — Database foundation | หลัง M1; S07–S11 | dev target ยืนยัน, fresh migrate, atomic seed twice/change/failure, stable IDs, query parity/cache ผ่าน |
| M3 — Discovery | หลัง M2 + design handoff ของกลุ่มนี้; S12–S14 | Home → Explore → search/filter → detail/not-found ใช้ published Neon data จริง |
| M4 — Stacks/Compare | หลัง M3 + design handoff; S15–S17 | template roles ถูก, compare 2–3 ตามบริบท, share/reload และมือถือผ่าน |
| M5 — Recommendation | หลัง M4; engine tests ก่อน Results UI; S18–S21 | fixtures ผ่านก่อน, Wizard/Results เดินครบ; reasons ตรง answers; ไม่คืน empty/duplicate/invalid stacks เป็นคำแนะนำ |
| M6 — Builder/Favorites | หลัง M5 + handoff; S22–S25 | recommendation/template → Builder → replace → share → reload; local favorites restore/error ผ่าน |
| M7 — Learning | หลัง M6 + handoff; S26–S28 | 8 paths มี 6–10 meaningful steps, sources/prerequisites/stable keys; progress/reset/cross-links ผ่าน |
| M8 — รุ่นพร้อมเผยแพร่ | หลัง M7; content verification ทำมาตลอด; S29–S32 | published 60–80 technologies, 12 stacks, 6 presets, 8 paths; final QA/content/CI/SEO ผ่าน |
| M9 — Preview → Production | หลัง M8 และได้รับอนุญาตรอบเผยแพร่; S33–S34 | URL จริง + live journeys + logs + README/screenshots/case study + rollback/runbook |

M1 ทำชุดข้อมูลตัวอย่าง/expected outputs และทดสอบ contract/validators ก่อน ไม่อ้างว่า engine ปัจจุบันผ่าน behavioral expectations. เปิด behavioral regression assertions เมื่อเริ่ม S18–S19 ให้เห็น failure ของโค้ดเก่าก่อนแก้ ไม่ใช้ skipped tests เป็นหลักฐานผ่าน และไม่แอบปิดงาน engine M5. การออกแบบทำควบคู่ได้ในส่วนที่ inputs/contracts พร้อมแล้ว ไม่ต้องรอ DB ทำเสร็จจึงเริ่ม wireframe และไม่ต้องรอ Figma ทุกหน้าจึงเริ่ม implementation ของหน้าที่ส่งมอบแล้ว

### Database gate แบบตรวจได้จริง

- ทั้ง fixture และ DB branches คืน contract/relations/rules/presets/path links เหมือนกัน; fixture mode ใช้เฉพาะที่ประกาศว่าเป็น dev/test ไม่ปล่อยเป็นผล production โดยเงียบ ๆ
- Draft content เก็บเป็น draft และไม่แสดงใน published UI. Stack/path/preset ที่เผยแพร่ต้องไม่มีลิงก์ไป item ที่ยังไม่พร้อม. Seed จำนวนมากไม่ถือว่า editorial verification ผ่าน
- Scripts โหลด local env ตาม Next convention และตรวจเป้าหมายโดยไม่พิมพ์ connection string. ไม่รัน destructive replacement ก่อนยืนยัน dev target
- ใช้ atomic mechanism ที่ installed Neon/Drizzle driver รองรับจริง; ถ้าไม่รองรับ transaction แบบที่ต้องใช้ ให้เสนอทางเลือกที่มีขอบเขตก่อน ไม่เดาว่า transaction API ใช้ได้
- Seed ซ้ำให้ semantic state เดิม, changed seed ไม่มี stale seed-owned data, interrupted seed ไม่ทำให้ชุดข้อมูลครึ่งเดียว. ทดสอบ constraints, counts ของ published data, references, stable step keys และ actual query results ไม่ตรวจเพียงจำนวน 3 ตาราง
- ไม่มี migration หรือ seed อัตโนมัติทุก request/startup. Catalog reads cache หนึ่งชั่วโมงตาม current plan และมีวิธี revalidate เมื่อ publish ข้อมูล

## 6. วิธีตรวจรับและการรักษางาน

ก่อนทำแพ็กเกจ: ตรวจ Git, latest handoff, task/contract/design version; ระบุไฟล์ที่จะเขียน, สิ่งที่จะได้ และสิ่งที่ยังไม่พร้อม. ระหว่างทำอย่าแก้ดีไซน์หรือข้อมูลจริงนอกขอบเขตเพื่อให้ test ผ่าน

หลังทำ: รายงาน changed files, feature behavior, tests ที่รันจริง, failures/limits, screenshot เมื่อเป็น UI และงานที่ปิดได้. ผู้ตรวจอ่าน diff และตรวจซ้ำส่วนที่สำคัญ แล้วปิด checklist ตามหลักฐาน. Checked task ไม่แทน milestone gate; design done ไม่แทน implemented/verified

Commands ปัจจุบันจาก project root:

```powershell
npm.cmd run dev
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:run
npm.cmd run build
$env:PLAYWRIGHT_PRODUCTION = '1'
npm.cmd run test:e2e -- --workers=2 --reporter=line
Remove-Item Env:PLAYWRIGHT_PRODUCTION
```

รัน meaningful focused tests ตามการเปลี่ยน แล้ว full gate เมื่อจบ milestone หรือมีเหตุสงสัย regression ไม่วน full suite โดยไม่มีการเปลี่ยน. DB commands `db:generate/db:migrate/db:seed/db:check` เป็น scripts ที่มีอยู่ ไม่ใช่คำสั่งให้รันทันที. เพิ่ม integration tests/script ที่ขาดใน S11 แล้วบันทึกคำสั่งจริง ไม่อ้างว่ามีคำสั่งที่ยังไม่ได้สร้าง

เพิ่ม CI ที่รัน lint/typecheck/unit/build/E2E หลัง behavior contracts เสถียร; ไม่มี migration/production secret ผ่าน PR ที่ไม่เชื่อถือ. CI fixture build ต้องระบุว่าเป็น test artifact และไม่ใช้เป็น production deploy artifact. Fresh DB integration เป็น separate gate ที่ต้องมี dev target ที่ยืนยันแล้ว

Git: ไม่ reset/clean ทิ้งงานเดิม; ตรวจ staged files และ secrets. Commit/push ต้องมีคำอนุญาตตามที่ Jirawat กำหนด ไม่ถือว่าการอนุมัติแผนเป็นอนุญาต Git หรือ deploy. เมื่ออนุญาตให้ใช้ commits แยกตาม remediation/feature ที่ตรวจรับแล้ว ไม่รวมงานสองแชตโดยไม่รู้ผู้เขียน

## 7. Release และคำว่าเสร็จ

เสร็จเมื่อผู้ใช้ทำ 3 journeys ได้จริง: (1) idea → recommendation/reasons → Builder → share (2) Explore → filter/detail → Compare → Builder (3) shared Stack → edit → related learning → progress/return. ต้องทดสอบ cold load, refresh/back, invalid URLs, unknown/incompatible combinations, DB failure, storage/clipboard failure, light/dark, keyboard/mobile และ console

ก่อน production: verify published content/references, route metadata/canonicals/sitemap/robots, host-appropriate headers, performance baseline และ budget ของ routes จริง; ตรวจ bundles/DB queries/cache จากหลักฐาน ไม่เดาเวลาโหลด. UX handoff ต้องมี text zoom 200%, long content, touch/focus/overlay และ reduced motion; ทำ real browser QA ไม่ใช้ Figma เป็น accessibility proof

เป้าหมาย hosting คือ Vercel + Neon ตาม current plan ต้องตรวจ free-tier eligibility/limits/pricing ณ เวลาสร้างบริการจริง ไม่รับประกันว่าไม่มีค่าใช้จ่ายจากแผนนี้. ใช้ dev/prod data และ env แยก; preview deployment ต้องไม่รัน destructive seed กับ production. Preview มี target data/environment ระบุชัด

ก่อนเผยแพร่เตรียม commit/build/environment ที่ตรวจได้และ rollback procedure: คืน app version ก่อนหน้าและหลีกเลี่ยง incompatible schema rollback; สำรอง/กู้ข้อมูลก่อน destructive data change ตาม driver/service capability. ห้าม rollback โดย seed production ทับแบบเดา ๆ

ตรวจ URL production จริงหลังเผยแพร่ก่อนอ้างว่าจบ. README, screenshots และ case study ระบุสิ่งที่ Jirawat ทำ, technology, features, evidence, limits และลิงก์ demo/source ที่มีจริง. ตรวจสิทธิ์เปิด source จากมุมคนอ่าน หาก private ให้ระบุสถานะไม่ส่งลิงก์เสมือนเปิดได้ทุกคน และไม่เปลี่ยน repo เป็น public เอง. Developer Profile และเว็บ Portfolio ไม่อยู่ในงาน DEVSTACK รอบนี้

## 8. สิ่งที่ยังต้องยืนยันเมื่อถึงขั้น

1. แผนนี้และขอบเขตเดิมก่อน dispatch. เลื่อน Learning/ลดจำนวน catalog/กลับ static-first เป็นการเปลี่ยน scope ต้องขอการตัดสินใจ ไม่ทำเองเพื่อให้เสร็จเร็ว
2. แบบ/visual direction โดย Jirawat กับแชตออกแบบ. ผู้ตรวจส่งข้อกำหนดระบบและปัญหา UX ผ่าน Jirawat เท่านั้น
3. Resources/account/DB target/credentials เมื่อเริ่ม connection/provisioning และอนุญาต Git/deploy เมื่อถึงรอบนั้น. ไม่มีเหตุขอ secrets ตอนอ่านแผน
4. ถ้าข้อมูลไม่พอรองรับบาง project profile ให้รายงานความครอบคลุมก่อน release และเพิ่ม verified candidates หรือตัดสิน scope กับ Jirawat ห้ามเติมผลที่ไม่มีหลักฐาน

ไม่มีการประมาณวันจบหรือเปอร์เซ็นต์เวลาจาก 52 checkbox. รายงานความคืบหน้าตาม feature/milestone ที่ผ่าน พร้อมของจริงที่เปิดตรวจได้

## 9. งานแรกที่จะส่งให้ผู้พัฒนาหลังอนุมัติ

ส่ง S01–S02 เท่านั้น: อ่านแผนและผลตรวจ, ยืนยัน baseline/ไฟล์เจ้าของ/จุดพัก, triage dependencies และอัปเดตแพตช์อย่างมีขอบเขต, ตรวจ lint/typecheck/unit/build/production E2E แล้วรายงานให้ reviewer. ไม่เริ่ม DB provisioning/migration/seed หรือ feature ในแพ็กเกจนี้. ไม่แก้ design track/PRODUCT scope และไม่ commit/push/deploy เอง

เมื่อรับแพ็กเกจแรกแล้วจึงส่ง S03–S06 เพื่อทำ contracts กับ verified samples ที่ทั้งนักพัฒนาและนักออกแบบใช้อ้างอิงร่วมกัน
