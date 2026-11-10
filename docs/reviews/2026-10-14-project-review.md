# DEVSTACK — Independent project review

Reviewed 2026-10-14 (Asia/Bangkok). Workspace: `D:\Jirawat\Project\L\DEVSTACK`.
Development chat: `DEVSTACK — พัฒนารุ่นแรก`, thread `01a134bf-0734-7783-bf75-8b2c873ad164`.

## คำตัดสิน

พื้นฐาน UI ใช้พัฒนาต่อได้ ไม่จำเป็นต้องรื้อโปรเจกต์ใหม่ แต่ยังไม่พร้อมเปิดเป็น DEVSTACK รุ่นแรก ฟีเจอร์หลักส่วนใหญ่เป็นหน้า preview และ logic ที่มีอยู่ยังต้องแก้ก่อนเชื่อมกับหน้าผลลัพธ์จริง

รับหลักฐานด้านพฤติกรรมของ UI Foundation จากการตรวจซ้ำอย่างอิสระในรอบนี้ การรับหลักฐานนี้ไม่ใช่การอนุมัติ merge, deploy, migration หรือการปิด aggregate Foundation/Database gates ข้อเสนอด้าน scope และลำดับงานในรายงานนี้ยังไม่ได้แก้ลงแผนหรือส่งให้แชตพัฒนาลงมือ

ตรวจแผนเดิม/แผนปัจจุบัน, Git, source ของ routes/primitives, catalog/contracts, query/schema/seed, decision logic, tests, production build, browser UI และ dependency advisories เพิ่มเฉพาะรายงานนี้ ไม่แก้ application source, dependencies, task checklists หรือ Git history

## สถานะและหลักฐานปัจจุบัน

| รายการ | ผลที่ reviewer ตรวจเอง |
| --- | --- |
| Git | `main`, HEAD `fab628c` Initial commit; มี changes และ untracked files ที่ยังไม่ commit |
| Node | 24.19.0; package engines >=24 <27 |
| Lint / typecheck | ผ่านทั้งคู่ |
| Unit | 12 files, 33 tests ผ่าน |
| Production build | ผ่าน Next.js 16.3.4; public routes static, `/ui-audit` dynamic |
| Production E2E | 50 tests ผ่าน, workers=2, Chromium desktop + Pixel 7 Chromium emulation; ไม่มี retry ใน local run |
| Runtime UI | ตรวจ Home 1280/375, CTA ไป Recommend preview, mobile menu open/close; ไม่มี horizontal overflow ที่ 375 |
| Internal fixture disabled | `/ui-audit` แสดง Not Found, ไม่แสดง fixture, noindex; HTTP 200 soft 404 ตามที่ handoff ระบุ |
| Unknown route | HTTP 404 และ noindex |
| Mechanical UI detector | Impeccable detector ตรวจ source UI ที่มีอยู่ คืน `[]`; ไม่ได้พิสูจน์ว่า product journey หรือ accessibility ทั้งหมดสมบูรณ์ |
| Dependency audit ทั้งหมด | 17 affected package entries: 1 critical, 10 high, 6 moderate; ไม่ใช่ 17 ช่องโหว่ที่ exploit ได้ในเว็บนี้ทั้งหมด |
| Production dependency audit | 3 affected package entries: Next critical, sharp high, source-map-js high |
| Database environment | พบเพียง `.env.example`; ไม่มี live database integration proof ไม่รัน migrate/seed |
| Feature completion | 7/52 numbered tasks = 13.5%; equal-weight checklist count, ไม่ใช่เวลาหรือ readiness |

Catalog ที่โหลดจาก exports จริง: 72 technologies, 12 stack templates, 6 comparison presets, 8 learning paths, 7 compatibility rules. Technology/Stack/Learning detail routes ยังไม่มี; Favorites เป็น empty state; 7 routes ใช้ FeaturePreview.

## Findings ที่ต้องแก้ก่อนเปิดรุ่นแรก

Severity ของรายงาน: P1 = ต้องแก้ก่อนเปิด feature/release ที่เกี่ยวข้อง; P2 = ปรับในช่วงพัฒนาที่เกี่ยวข้อง ไม่ต้องใช้เป็นเหตุรื้อระบบ. งานที่อยู่ใน phase อนาคตระบุเป็น readiness gap ไม่อ้างว่าแชตพัฒนาได้ประกาศว่าทำเสร็จแล้ว

### R01 — P1: Dependency audit เดิมไม่ใช่ผลปัจจุบัน

Location: `package.json`, `package-lock.json`, `tasks/todo.md:15`.
Next 16.3.4 อยู่ใน affected ranges ที่ registry รายงาน การตรวจ production คืน Next, sharp และ source-map-js. ตรวจ GitHub advisories ประกอบแล้ว ไม่ควรอ้างบันทึก audit clean เดือนกันยายนเป็นสถานะปัจจุบัน

Critical RCE advisory ของ Next มีเงื่อนไข Node `next/og` ImageResponse รับ attacker-controlled SVG; source ปัจจุบันไม่มี `next/og`/ImageResponse จึงไม่พบเส้นทางนั้นใน application source ไม่ได้พิสูจน์ว่าเว็บนี้ถูกเจาะได้ ข้ออื่นและ deployment context ต้อง triage เพิ่มก่อนเผยแพร่

Remedy: อัปเดตเวอร์ชันที่มีแพตช์โดยอ่าน changelog และ review lockfile; รักษา Next/@next/env/eslint-config-next ให้สอดคล้องกัน; ทดสอบซ้ำหลังเปลี่ยน ไม่ใช้ `npm audit fix --force` เพราะ audit เสนอ downgrade เครื่องมือบางตัวข้าม major

Sources inspected:

- [Next ImageResponse advisory](https://github.com/advisories/GHSA-vcvr-r3jv-pc5j)
- [Next SSG/ISR cache poisoning advisory](https://github.com/advisories/GHSA-mcj8-r9mp-w47p)
- [sharp/librsvg advisory](https://github.com/advisories/GHSA-wq5f-xc86-pv6w)

### R02 — P1: Recommendation ยังไม่สร้างชุดที่เข้ากันได้

Location: `src/lib/recommendation.ts:27`, `src/lib/recommendation.test.ts`.
เลือกอันดับ 1/2/3 ของแต่ละ category มารวมกัน ไม่มี compatibility filter หรือการตรวจความสัมพันธ์ระหว่างภาษา, framework, ORM และ database. Reasons ส่วนใหญ่เป็นข้อความทั่วไป ไม่อธิบายผลของคำตอบแต่ละข้อจริง

Independent probe: API / beginner / priority performance / language python ให้ผลแรก `go + fastapi + postgresql + sqlalchemy` score 90; ผลที่สอง `python + aspnetcore + redis + drizzle` score 84. เป็นการเลือกข้าม ecosystem ที่ไม่มีเหตุผลหรือ integration contract รองรับ

Empty catalog คืน 3 results ที่ tools ว่างและ score เป็น NaN (JSON แสดง null). Catalog ที่มีเพียง 1 candidate ต่อ role คืน stack เดียวกันซ้ำ 3 ครั้ง. Tests เดิมผ่านเพราะตรวจ determinism, count และช่วงคะแนนด้วย catalog เต็ม ยังไม่ครอบคลุมกรณีเหล่านี้

Remedy: สร้าง candidate stacks ที่มี required roles ครบ, ตรวจ ecosystem/compatibility ก่อนจัดอันดับ, deduplicate combinations, คืนจำนวนที่มีจริงเมื่อไม่ถึง 3, แสดง insufficient-data state และ reject invalid answers. เพิ่ม fixtures เรื่อง incomplete/empty catalog, known incompatible pairs, language fit, tie-breaking, duplicate priorities และ explanation consistency ก่อนเชื่อม Results UI

### R03 — P1: Catalog ผ่าน structural validation แต่ยังไม่ผ่าน editorial verification

Location: `src/data/catalog.ts:3`, `:11`, `:29`, `:32`.
ทั้ง 72 website URLs สร้างจาก `https://${slug}.org`; documentation สร้างจากโดเมนเดียวกัน ไม่ได้เก็บ official URL ที่ตรวจแล้วรายตัว. ไม่ได้ตรวจ URL ออนไลน์ทั้ง 72 ในรอบนี้ จึงไม่อ้างว่าทุกลิงก์เสีย แต่การสร้าง URL ไม่พิสูจน์ว่าเป็น official resource

Descriptions/strengths/weaknesses/license ส่วนใหญ่เป็นแม่แบบ; base scores ผูกกับ difficulty. จำนวนรายการครบไม่เท่ากับคุณภาพข้อมูลครบ และคะแนนเหล่านี้ไม่ใช่ benchmark หรือ probability of success

Remedy: ทำตัวอย่าง 8–12 technologies, 3 stacks, 1 path ที่ตรวจแหล่งทางการจริงก่อนออกแบบและเชื่อม core journey แล้วขยายครบ 60–80 ตามเป้าหมายเดิม. บันทึก source, reviewed date, rationale ของคะแนนและข้อจำกัดรายตัว; ย้าย verification มาใช้ก่อนแต่ละ feature แทนรอ Phase 8 ทั้งหมด

### R04 — P1: Category กับบทบาทใน Stack ยังใช้คนละโมเดล

Location: `src/lib/builder-url.ts:1`, `src/types/domain.ts`, `src/data/catalog.ts:129`.
Recommendation ใช้ `fullstack`/`hosting`; Builder URL รองรับ frontend/backend/deployment แต่ไม่รองรับสองชื่อแรก; templates มี role strings เช่น Framework และ Cloud. ทดลอง parse `fullstack=nextjs&hosting=vercel` แล้วค่าทั้งสองหาย. `frontend=does-not-exist` ถูกยอมรับเพราะตรวจเพียงรูปแบบ slug

Remedy: แยก catalog category ออกจาก stable stack-role contract; กำหนด alias/mapping และ capabilities ของ framework ที่ครอบคลุม frontend/backend รวมทั้ง cloud/deployment. Validator ของ shared URLs ต้องตรวจทั้ง syntax, known slug และ role eligibility พร้อม recovery message. ต้องมี Template/Recommendation → Builder → Share → Reload fixture ที่ไม่ทำ selection หายก่อนทำ UI กลุ่มนี้

### R05 — P1: Seed ไม่ atomic และยังมี stale-record risk

Location: `src/db/seed.ts:8` และ delete/reinsert blocks.
หลาย statements รันต่อกันโดยไม่มี transaction รวม; ลบ stacks/relations/paths ก่อนเขียนใหม่. ถ้า statement กลางทางล้มเหลว ฐานจะอยู่ในสภาพข้อมูลไม่ครบ. Technologies ใช้ upsert อย่างเดียวจึงไม่จัดการรายการที่ถูกลบจาก seed. การ upsert บางตารางไม่พิสูจน์ idempotency ของทั้ง dataset

Remedy: กำหนด seed-owned data policy, ใช้ atomic batch/transaction ที่ driver รองรับ, validate ก่อนเขียน และทดสอบ fresh DB → seed twice → changed seed → deliberate failure rollback. ต้องยืนยัน development target ก่อนรัน และแยก production credentials. ไม่รัน scripts ปัจจุบันกับ production

### R06 — P1: Query result เปลี่ยนความหมายเมื่อเปิด Database

Location: `src/db/queries.ts:9`.
Local fallback คืน catalog; database branch ตั้ง worksWith และ alternatives เป็น arrays ว่างโดยไม่อ่าน relation table. ไม่มี query contracts สำหรับ compatibility rules/comparison presets และไม่มี server-only guard/explicit one-hour cache ตามแผน

Remedy: contract เดียวกันทั้ง fallback และ database, อ่าน relations/rules/presets ตามที่ feature ใช้, server-only boundary, explicit cache/revalidation, invalid-slug and database-error behavior. ทดสอบผล query เทียบ validated fixtures. List lookup ที่โหลดทั้งหมดไม่ใช่เหตุเพิ่ม search engine หรือ pagination framework ใน catalog ขนาดนี้ แต่ควรหลีกเลี่ยง repeated remote reads

### R07 — P1: Validators ยังปล่อยค่าผิด domain ผ่าน

Location: `src/data/validation.ts:10`, `src/db/schema.ts`.
Independent fixture ใส่ website `javascript:alert(1)`, documentation `file:///C:/example`, category/difficulty ที่ไม่มีใน contract; validateCatalog คืน `[]`. ไม่ใช่หลักฐาน active XSS ในหน้าปัจจุบัน เพราะ detail links ยังไม่ render แต่ validator ไม่พร้อมเป็น trust boundary ของข้อมูลจริง

Schema ยังใช้ text fields โดยไม่มี domain checks สำหรับ difficulty/relation kind/compatibility status; ไม่มี stable step key. `db:check` ตรวจจำนวน 3 ตาราง ไม่พิสูจน์ relation integrity, constraints หรือ query parity. CLI scripts/config ไม่โหลด Next-style local env อย่างชัดเจน

Remedy: ตรวจ http/https protocol, required fields, enums, score keys/ranges, unique roles/positions และ references ของ rules/presets/paths; เพิ่ม schema constraints และ CLI env initialization โดยไม่พิมพ์ credentials. Learning progress ต้องผูก stable path/step keys ที่ไม่เปลี่ยนหลัง reseed

## ข้อปรับระหว่างพัฒนา

### R08 — P2: หน้าแรกสื่อความสามารถมากกว่าสิ่งที่ใช้ได้ตอนนี้

Location: `src/app/page.js`, `src/components/common/feature-preview.jsx`, feature pages.
Find my stack ไป preview; ตัวเลข 72/12/8 และคำว่า decision tools ยังไม่ใช่สิ่งที่ผู้ใช้ทดลองได้. ยอมรับได้ในเครื่อง แต่ไม่ควรใช้เป็น demo พร้อมเปิดตัว. เนื้อหา "The foundation is ready" เป็น implementation status; Results ต้องใช้ข้อความที่ช่วยผู้ใช้ตัดสินใจจริง

Remedy: รักษา preview disclosure ระหว่างพัฒนา; ก่อนเผยแพร่แทนด้วย working features หรือระบุสถานะจริง ไม่แสดง green readiness checklist เป็นผลทดสอบผลิตภัณฑ์. คำว่า "Your saved data is safe" ใน route-error ต้องเปลี่ยนเป็นข้อความที่ไม่รับรองข้อมูลโดยไม่มีหลักฐาน

### R09 — P2: Navigation และ mobile action ไม่สม่ำเสมอ

Location: `src/components/layout/site-header.jsx:11`, `src/app/page.js:45`.
Builder มีใน mobile menu แต่ไม่มีใน desktop primary nav; ยังเข้าจาก Home card ได้จึงไม่ใช่ dead end. View paths ใน learning banner ซ่อนที่ 375px; footer/menu ยังมีทางเข้า. Header icon buttons วัดได้ 40×40px

Remedy: ให้ primary destinations ตรงกันทุกขนาด, แสดง learning action บนมือถือ, พิจารณา 44×44px touch targets. 40px ไม่ใช่หลักฐานว่า fail WCAG 2.2 minimum 24px โดยตัวมันเอง; เป็น usability improvement. ไม่จำเป็นต้องออกแบบ shell ใหม่

### R10 — P2: เอกสารรับงานต่อทำให้เริ่มตรวจซ้ำผิดจุดได้

Location: `README.md:8`, `:10`, `CLAUDE.md`, `tasks/plan.md:25`, `tasks/todo.md:16`.
README/CLAUDE ชี้ handoff 4 ตุลาคมและให้เริ่ม Task 5 แม้ checkpoint ล่าสุดทำแล้ว. Phase 0 gate ยังเปิดเพราะผูก aggregate DB remediation ขณะที่ UI gate ผ่าน; ควรแยกความหมายของ scaffold gate กับ aggregate remediation ให้ชัด. ไม่ควรเอา audit clean เก่ามาปนผลปัจจุบัน

Task plans/brief/agent rules ถูก ignore และ docs หลายไฟล์ยัง untracked; clone Git ปัจจุบันไม่เท่ากับ workspace นี้. เคารพ ignore policy เดิม ไม่เปลี่ยนเอง

Remedy: ชี้ latest handoff/index, บันทึก reviewer verdict และ phase dependencies ให้ไม่ชวนย้อนทำงานเดิม. เมื่อ user อนุมัติ Git ให้จัด changes เป็นชุดที่ review ได้ และเก็บ deliverable spec/handoff ที่ต้องใช้ใน repo หรือมี local backup ชัดเจน

### R11 — P2: Learning content ยังไม่ครบตามแผนปัจจุบัน

Location: `src/data/catalog.ts:174`, `src/types/domain.ts`.
5/8 paths มีเพียง 4–5 steps; แผนล่าสุดกำหนด 6–10. Fields ยังไม่มี stable step IDs, explicit prerequisites และ resource links ราย step. อย่าเติมขั้นซ้ำเพื่อให้ครบจำนวน

Remedy: ปรับแต่ละ path ตาม outcome/prerequisites/แบบฝึก/official resources และเชื่อมกับ Stack ที่สัมพันธ์จริง. เพิ่ม versioned storage, corruption/denied-storage/reset behavior เมื่อถึง phase นี้

### R12 — P2: Release evidence ยังต้องเติมเมื่อมีฟีเจอร์จริง

SEO ยังเป็น metadata ขั้นต้น ไม่มี complete route-specific canonical/sitemap/robots plan ในโค้ด. Local production headers ไม่มี explicit CSP, nosniff, frame restriction; เป็น deployment-hardening gap ที่ต้องประเมินกับ Next runtime/host ก่อนเปิด ไม่พิสูจน์การโจมตีปัจจุบัน

Tests ตอนนี้ตรวจ primitives และ preview headings ไม่ใช่ Explore/Search/Compare/Recommendation/Builder/Storage/DB journeys. ไม่มี CI pipeline. Browser audit flag off มี soft 404 แต่ไม่เผย fixture; ไม่ควรใช้เป็นเหตุบล็อก development

Remedy: เพิ่ม regression tests พร้อมแต่ละ feature, integration proof บน fresh development DB, deploy preview smoke, explicit runtime error/log checks และ appropriate host headers. วัด performance บน route ที่มี catalog/DB จริงแล้วตั้ง budget; ไม่มีเหตุเพิ่ม Redis/Elasticsearch/microservices ตอนนี้

## สิ่งที่ควรรักษา

- JS/JSX UI และ TypeScript decision logic/contracts ตรง current plan; ไม่ต้องแปลงทุกไฟล์เป็น TS
- ชุด dependencies/UI primitives ที่มีอยู่เพียงพอ ยังไม่ต้องเพิ่ม library
- Theme tokens, keyboard focus, responsive shell, regression tests และ latest handoff มีประโยชน์และตรวจซ้ำผ่าน
- React output escaping และ Drizzle query construction ใน source ที่ตรวจไม่มี raw user SQL/HTML injection pattern
- MVP ไม่มี account/admin/AI API ลดงานและความเสี่ยงที่ไม่จำเป็นต่อเป้าหมาย
- ลำดับผลิตภัณฑ์ Discover → Compare → Choose → Build → Learn ชัด ควรรักษา Recommendation เป็น core feature

## UX audit interpretation

พื้นฐานหน้าตาอ่านง่ายและใช้ต่อได้ การขยายระบบมีโลกดีไซน์เดิมให้ยึด ไม่ต้อง redesign ทั้งเว็บ. Inter อยู่ใน CSS font stack แต่ไม่มี font loader; ไม่อ้างว่า browser ทุกเครื่องใช้ Inter จริง หากต้องการ visual consistency ให้ล็อกการโหลด/เลือก system font ตอนกำหนด typography

| Dimension | Bounded assessment |
| --- | --- |
| Accessibility | 3/4 heuristic: tested primitives, headings, keyboard, focus, core contrast; ไม่ใช่ full WCAG certification |
| Theming | 3/4 heuristic: current light/dark matrix และ persistence ผ่าน; future domain screens ยังไม่ทดสอบ |
| Responsive | 3/4 heuristic: current 375/768/1280 matrix ผ่าน; hidden action และ touch comfort ยังปรับได้ |
| Implementation integrity | 2/4 heuristic สำหรับผลิตภัณฑ์เต็ม: coherent foundation แต่ feature previews ยังทำ task ไม่สำเร็จ |
| Performance | ไม่ให้คะแนน: production build ผ่าน แต่ไม่มี real DB/bundle/CWV profiling ในรอบนี้ |

ไม่ให้คะแนนรวม /20 หรือ readiness percentage จาก heuristic นี้ เพราะ performance และ core journeys ยังขาดหลักฐาน. Detector `[]` ไม่หักล้าง findings จาก runtime/source.

UI follow-ups ที่เหมาะกับ scope: `$impeccable shape` สำหรับ core flows, `$impeccable clarify` สำหรับ preview/error/scoring copy, `$impeccable adapt` สำหรับ nav/actions/touch, `$impeccable typeset` สำหรับ font consistency, แล้ว `$impeccable polish` เป็นรอบสุดท้ายหลังฟีเจอร์ทำงาน ไม่ใช่เริ่ม polish หน้าแรกซ้ำ

## แผนปิดงานที่เสนอ — ยังไม่เปลี่ยน scope อัตโนมัติ

1. **Foundation remediation ที่มีขอบเขต:** triage/update dependencies, ทำเอกสารสถานะให้ตรง และรับผล UI checkpoint. ไม่เพิ่ม feature ระหว่างซ่อมจุดนี้
2. **Data contract + content samples:** stable roles/capabilities/URL mapping, validated sample content และ reasons/unknown states. ใช้ 8–12 samples เพื่อพัฒนาก่อน ไม่ลดเป้าหมาย 60–80 ตอน release
3. **Database gate:** schema/CLI env/atomic seed/query parity/cache พร้อม; ยืนยัน dev target แล้ว migrate และ seed ซ้ำด้วย integration tests. คง Neon/Drizzle ตามแผน ไม่เปลี่ยน architecture เงียบ ๆ
4. **Discovery journey:** Home → Explore → search/filter → valid detail/invalid slug, ใช้ข้อมูลจาก query layerจริง
5. **Decision journey:** Stacks → Compare → Recommend → Results. Engine fixtures และ compatible complete candidates ต้องผ่านก่อนผลลัพธ์ UI
6. **Build/share/return:** Builder mappings → share URL → refresh/back → Favorites persistence; แล้ว linked Learning Paths/progress ตาม current scope
7. **Complete content + launch gate:** verify ทุก published item, metadata/accessibility/performance/runtime/DB/feature E2E, README/screenshots/case study; จึง preview และ production deploy เมื่อ user อนุมัติ

Design D01–D17 เป็นงานแยก ไม่บวกเข้ากับ 52 engineering tasks. เสนอเริ่มจาก Results/Builder และ Explore/Compare ด้วย content จริง ให้เห็น 3 core journeys ก่อนทำ Figma ทุกหน้า อย่าให้การออกแบบครบทุกหน้าหรือการ polish hero ซ้ำกลายเป็นเงื่อนไขที่ทำให้ implementation หยุดทั้งหมด

Neon เพิ่มงาน แต่ current plan เลือกไว้แล้วและเป็นส่วนแสดงทักษะ full-stack. ไม่มีเหตุย้าย stack ตอนนี้; หากต้องการลดเวลามากจนจะกลับ static-first หรือเลื่อน Learning ต้องตัดสินใจ scope กับ user ก่อน รายงานนี้ยังไม่ทำการเปลี่ยนนั้น

## ข้อจำกัดการตรวจ

ตรวจ runtime ด้วย Chromium/IAB และ Pixel 7 emulation ไม่ใช่โทรศัพท์จริง, Firefox/WebKit, NVDA/VoiceOver หรือ user usability study. ไม่ตรวจ browser zoom 200% ครบทุกหน้า. ไม่วัด Core Web Vitals บนระบบที่มี DB จริง. URL editorial verification ทั้ง 72 ยังไม่ทำ. ไม่มี connection credentials จึงไม่พิสูจน์ migrations/rollback/query integration. Dependency audit เป็น advisory snapshot วันที่ตรวจ ไม่ใช่ exploit assessment หรือ certificate ว่าปลอดภัยทุกด้าน

ไม่มีการแก้โค้ด, commit, push, provisioning, migration, seed หรือ deployment ในรอบ review; แชตพัฒนายังไม่ได้รับคำสั่งให้เริ่มงานใหม่
