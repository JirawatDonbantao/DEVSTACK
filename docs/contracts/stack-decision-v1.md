# Stack และ decision contract v1 — S03–S05

จัดทำ 2026-10-15 สำหรับ reviewer ตรวจรับก่อน S06. นี่คือ contract ของ pure helpers และ expected fixtures; ยังไม่ได้เชื่อม engine, routes หรือ UI. แผนกลางยังอยู่ที่ `tasks/plan.md` และ `tasks/todo.md`.

## Roles และ authored capabilities

Source: `src/types/domain.ts`, `src/lib/stack-roles.ts`.

Category ใช้จัดหมวด Technology; role ใช้ระบุหน้าที่ใน Stack. ห้ามแปลง category เป็น eligibility โดยอัตโนมัติ. Canonical roles และลำดับ serialize คงแปด key:

| Key | หน้าที่ |
| --- | --- |
| `language` | ภาษา implementation หลักของชุด โดย result ระบุว่าใช้กับ frontend หรือ backend |
| `frontend` | frontend หรือ framework ที่อาจครอบคลุม backend ด้วย |
| `backend` | backend ที่เลือกแยกอย่างชัดเจน |
| `database` | database |
| `orm` | ORM/data access tool |
| `ui` | UI/CSS tool |
| `testing` | testing tool |
| `deployment` | บริการ deployment ที่ระบุได้จริง |

หนึ่ง slot เก็บได้หนึ่ง slug; หนึ่ง technology เก็บครั้งเดียว. รุ่นนี้ไม่มี service instances หรือหลายภาษาใน `language` slot. แปด roles ไม่ได้หมายความว่าทุก project type ต้องเลือกครบ; required/optional role profiles จะทำ S18.

`StackTechnology` เป็น metadata ที่ต้อง author/ตรวจแหล่งข้อมูลแยกจาก draft catalog: `slug`, `category`, `eligibleRoles`, optional `covers` และ `languageSlugs`. `eligibleRoles: []` อนุญาตให้แสดง category ที่ยังเลือกลง Builder ไม่ได้. `covers` รองรับ implicit backend จาก frontend เท่านั้นในรุ่นนี้. `languageSlugs` ต้องอ้างถึง known slug ที่ category เป็น language. Metadata ใน tests เป็นตัวอย่างสถาปัตยกรรม ไม่ใช่ published facts.

Importer trim/lowercase role labels. Aliases: `Framework`/`fullstack` → `frontend`, `hosting`/`Cloud` → `deployment`, `CSS/UI` → `ui`. การ map label Cloud ไม่ได้ทำให้ cloud ทุกตัว deploy ได้: ต้องมี `deployment` ใน eligibleRoles ของบริการที่เลือก. Unknown labels รวมถึง prototype property names ถูกปฏิเสธ.

Full-stack framework เก็บใน frontend slot ครั้งเดียว. ถ้ามี `covers: ["backend"]` และไม่มี explicit backend จะได้ integrated architecture. Explicit backend ที่ต่าง slug ทำให้เป็น separate-backend; implicit backend ไม่ซ้ำกับ explicit selection. Backend อย่างเดียวเป็น api; กรณีอื่นเป็น partial.

หาก metadata ยอมให้ Next.js อยู่ได้ทั้งสอง roles และ input ส่ง `frontend=nextjs&backend=nextjs`, importer เก็บ frontend ครั้งเดียวและส่ง issue `redundant-coverage`; ผลเหมือนกันไม่ว่าลำดับ query จะเป็นอย่างไร. Duplicate technology ใน roles อื่นเก็บ role แรกตาม canonical order พร้อม `duplicate-technology`. ไม่ตีความว่าเป็นสองบริการ. Duplicate bindings ของ role เดียวกัน (รวม aliases) ลบ slot นั้นและคืน `duplicate-role` ให้ผู้ใช้เลือกใหม่ ไม่เลือก first/last value แทนผู้ใช้.

## Template / Result → Builder → URL → restore

Template rows และ future result `selections` เข้า `importStackSelections(rows, roleCatalog)` ได้เหมือนกัน แล้วใช้ `serializeBuilderState(state)` และ `restoreBuilderState(query, roleCatalog)`. ตัวอย่างข้างล่างอิง test metadata เท่านั้น:

| ตัวอย่าง | Canonical query | Coverage / primary language role |
| --- | --- | --- |
| Next.js full-stack | `language=typescript&frontend=nextjs&database=postgresql&orm=drizzle&deployment=vercel` | integrated; backend อนุมานจาก Next.js; languageRole backend |
| React + FastAPI | `language=python&frontend=react&backend=fastapi&database=postgresql&orm=sqlalchemy` | separate-backend; Python ระบุ backend; frontend ใช้ภาษาใน authored React metadata |
| Python API | `language=python&backend=fastapi&database=postgresql&orm=sqlalchemy` | api; languageRole backend |

Tests ตรวจ selections และ strict restored state เท่ากันในทั้งสามแบบ; implicit coverage คำนวณใหม่จาก metadata. หาก metadata เปลี่ยนในอนาคต coverage อาจเปลี่ยน จึงต้องมี review/migration ของ authored metadata; query ไม่ได้ฝัง version ของ facts.

Strict restore จำกัด query ไม่เกิน 2,048 JavaScript string code units และไม่เกิน 32 entries. Slug ต้องเป็น lowercase segments คั่นด้วย hyphen ยาวไม่เกิน 64. Unknown roles/slugs, invalid slugs, ineligible selections, duplicates คืน structured issues และทิ้ง binding ที่ใช้ไม่ได้; oversized query คืน empty state พร้อม issue. Caller ต้องแสดง recovery feedback ไม่กลืน issues. Helper ไม่ตรวจ HTTP raw request byte limit.

Migration: `BuilderRole`/`BuilderState` ยังเป็น aliases ของ types กลาง; `serializeBuilderState` และ `parseBuilderState(URLSearchParams)` เดิมยังอยู่. **parse เดิมตรวจ syntax เท่านั้น** และ serializer ไม่รับรอง catalog eligibility. New input boundary ใช้ strict restore กับ validated/authored metadata. ยังไม่ได้เปลี่ยน route ให้ใช้ strict helper; S22–S24 ต้องเชื่อม UI/share/back/reload และพิสูจน์ browser journeys เพิ่ม.

## Recommendation input / output boundary

Source: `src/lib/decision-validation.ts`.

`normalizeRecommendationAnswers(unknown)` บังคับ projectType ในเก้าค่าที่ประกาศ, experience สามระดับ, priority ในแปด score keys และ language preference ตาม constant. Optional fields ที่ missing/null ใช้ beginner / [] / none. Priority inputs ไม่เกิน 32, dedupe โดยรักษาลำดับแรก. Unknown fields และ enum ผิดคืน issues โดยไม่มี answers. Primary language ของ candidate ไม่จำเป็นต้องเท่ากับ preference; ทางเลือกภาษาต่างกันยังยอมได้หากสถาปัตยกรรมสอดคล้องกัน. Preference weighting จะทำใน engine ภายหลัง.

`RecommendationOutcome` มีสองกรณี:

- `ready`: results 1–3 ชุดที่ id และ canonical selections ไม่ซ้ำ, score finite 0–100, มี selections/factors/reasons/tradeoffs/compatibility/architecture.
- `insufficient-data`: results เป็น [], missingRoles เป็น canonical roles ไม่ซ้ำ และมี message. Boundary ตรวจ shape; ไม่ได้คำนวณหรือพิสูจน์ว่า engine หา candidate ครบแล้วจริง.

Factor มี id, answerKey, optional metric, finite weight 0–100 และ contribution -100 ถึง 100. Priority factor ต้องอ้าง priority ที่เลือกจริง; language factor ที่ไม่มี preference ต้อง contribution เป็นศูนย์. Reason ต้องอ้าง existing factor IDs ไม่ซ้ำ และทุก nonzero contribution ต้องมี reason อ้างถึง. การอ้าง ID ยังไม่พิสูจน์ความหมายของข้อความหรือสูตรคะแนน: S18–S19 ต้องทำ tests ของ normalized score, weights และ reasons ที่เกิดจาก answers จริง.

Compatibility มีสี่สถานะ `compatible`, `needs-configuration`, `incompatible`, `unknown` พร้อม reason, critical flag และ evidenceRefs. Pair ต้องอ้าง selected slugs, ไม่ self/ซ้ำ; known status ต้องมี evidence refs. ทุก incompatible pair หรือ unknown critical pair ทำให้ ready result ไม่ผ่าน. Boundary บังคับ critical assessment สำหรับ language → implementation, explicit frontend → backend, backend runtime → ORM และ ORM → database เมื่อมี endpoints; ORM ต้องมี database. ห้ามหลบโดยไม่ส่ง critical pair หรือใส่ critical=false.

Architecture ต้องตรง coverage และมี explanation/languageRole ที่มี implementation จริง. Selected primary language ต้องอยู่ใน languageSlugs ของ implementation role นั้น. React+FastAPI โดยประกาศ Python เป็นภาษา backend ผ่านได้; Go+FastAPI โดยตรงไม่ผ่าน. Integrated backend ใช้ frontend framework เป็น runtime endpoint. ไม่เพิ่ม multi-service exception ที่ contract เก็บไม่ได้.

Boundary ตรวจ evidence reference เป็น nonempty bounded strings เท่านั้น ยังไม่มี authored evidence registry สำหรับ resolve/ตรวจข้อเท็จจริง; references `fixture-*` ใช้เฉพาะ tests. ไม่รับรอง URL, source date, license หรือ semantic compatibility ของ published data จากการผ่าน helper นี้.

## Catalog validation และ legacy migration

`validateCatalog(input: unknown, roleCatalog?)` ยังคืน string issues[] ตาม API เดิม. ตรวจ malformed top/collection/item, required text, enums, slug/id duplicates, all eight integer scores 1–5, finite nonnegative popularity, http(s) website/documentation/optional github (ไม่รับ credentials ใน URL), optional nonempty license, known/duplicate/self references, normalized stack role duplicates, comparison 2–3 unique refs, learning duration/steps และ optional compatibility rules.

ถ้าส่ง roleCatalog จะตรวจ metadata และ stack eligibility เพิ่ม. Caller ต้องส่ง typed/validated role metadata context; importer/coverage ไม่ใช่ unknown-JSON parser. ไม่มี roleCatalog หมายถึง **draft structural mode** ตาม seed CLI เดิม ซึ่งยังไม่ certify eligibility, factual claims, official links, license accuracy, editorial quality, published status หรือ full-stack semantics. Existing catalog/seed/DB ไม่ได้ถูกแก้ใน M1 และยังห้ามใช้ผล issues=[] เป็น published-content acceptance. S06 ต้อง author sample facts/evidence/role metadata จริง; seed/schema wiring อยู่แพ็กเกจถัดไป.

`recommendStacks` เดิมยังคืน `LegacyRecommendationResult[]` ที่มี technologies/reasons แบบเดิม. เปลี่ยนเฉพาะ type name/return annotation; ไม่เปลี่ยน algorithm และไม่ทำ adapter เติม factors, capabilities หรือ reasons ปลอมให้ดูเหมือน contract ใหม่. Legacy consumers ต้อง migrate อย่างชัดเจนเมื่อ engine ใหม่พร้อม.

## Fixtures และขอบเขตหลักฐาน

`src/test/fixtures/decision-cases.ts` มี 13 expected cases: integrated Next.js, mixed language, default API, empty/incomplete catalog, duplicate candidates, incompatible, unknown critical, language fit, ties, single/duplicate priority และ explanation consistency. Expected examples และ proposed responses เป็นข้อมูลเขียนไว้ล่วงหน้า. Scores 80/70 เป็นค่าตัวอย่าง schema ไม่ใช่ benchmark หรือ scoring policy สุดท้าย. Tie example กำหนด canonical query order; engine ต้องทำตามและพิสูจน์ภายหลัง.

`src/test/decision-fixtures.test.ts` ตรวจ expected output schema, role round-trip, rejection examples, priority equivalence และ tie oracle ของ fixture. **ไม่ได้เรียก legacy engine หรือพิสูจน์การ generate/dedupe/rank จริง**. ไม่มี skipped tests. S18–S19 ต้อง wire actual implementation เข้ากับ behavioral tests, เห็น failing behavior จาก engine เก่าก่อนแก้ แล้วพิสูจน์คะแนน/เหตุผล/ลำดับจริง ไม่ใช้ schema-green แทน engine-green.

ก่อนเชื่อม product ต้องรับ contract นี้, author S06 sources/metadata, ทำ M2 DB gate, ทำ M5 engine และทำ M6 restore/recovery UX ตาม dispatch. เอกสารนี้ไม่อนุมัติ scope/UI/DB/Git/deploy เพิ่มเอง.
