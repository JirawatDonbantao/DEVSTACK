# S06 reviewed samples และ editorial rubric

วันที่ 2026-10-15. ชุดนี้ส่งให้ reviewer ตรวจรับและใช้ประกอบการออกแบบตาม [S06 brief](../planning/s06-content-brief.md). เป็น snapshot ตัวอย่างใน `src/data/samples/`; **source-reviewed แต่ unpublished**. ยังไม่มี published export/seed adapter และไม่ถูก import จาก app/DB. Draft 72 รายการเดิมยังไม่ผ่าน editorial verification จากงานนี้.

## รูปแบบข้อมูลและ migration

`SampleTechnology` เก็บ taxonomy/capabilities ตาม StackTechnology กลาง พร้อม facts → evidenceRefs, editorial guidance, scope/date และ ratings ที่แยก score/rationale ของแปด metrics. `sampleRubricId` คือ `s06-editorial-v1`. การตรวจ source-reviewed หมายถึงอ่านแหล่งที่รองรับ claim ใน scope ที่บันทึกแล้ว; ยังไม่ใช่ reviewer acceptance, tested dependency tuple หรือการอนุมัติเผยแพร่.

Shared `Technology.popularity` เดิมเป็น required number แต่ไม่มี adoption dataset ที่วัดจริง. ทางเลือกคือ (1) เติมเลขแทน unknown ซึ่งจะชวนให้เข้าใจผิด หรือ (2) เก็บ explicit unmeasured ใน local sample contract จนกว่าจะตกลง published contract. ชุดนี้เลือกข้อ2: `{status: "unmeasured", note: ...}`; ไม่แก้ domain/DB หรือใส่เลข0ปลอมเพื่อผ่าน legacy validator. ก่อนนำเข้า seed/query ต้องตกลง nullable/discriminated popularity contract และ exclude unknown จาก popularity ranking. นี่เป็น migration decision ที่ยังต้องรับก่อน integration ไม่ใช่ schema change ใน S06.

License fields ยังไม่ populated ใน sample records จึงไม่มี license claim แฝงจาก template. งานวิจัย Python แยกข้อมูล license บางรายการไว้แล้ว แต่ยังต้องตรวจชื่อโครงการ/เวอร์ชัน/notice ที่จะเผยแพร่ครบทุกตัวก่อน publication. ไม่ใช้คำว่า “open source / service-specific” ครอบทั้งหมด. ไม่คัดลอกการติดตั้ง @latest/@rc จาก rolling docs มาเปลี่ยน dependencies.

## Rubric `s06-editorial-v1`

Audience: ผู้มีพื้นฐานเขียนโปรแกรม กำลังเลือกเครื่องมือสำหรับเว็บ/CRUD API ขนาดเล็กที่ทีมเล็กดูแล. Task context: build, understand and operate the declared role; ไม่ใช่ระบบ realtime/CPU-intensive ขนาดใหญ่. Difficulty เป็นอีก judgment หนึ่ง ไม่ใช่แหล่งสร้างคะแนนทั้งแถว. ไม่ใช้ benchmark, market share, download count หรือ price measurement เพื่ออ้างคะแนนชุดนี้.

แต่ละ metric ใช้ anchors1–5 ด้านล่าง; 2/4 หมายถึงระดับระหว่างขอบที่อธิบาย ไม่ใช่ decimal precision. คะแนนต่ำอาจหมายถึง metric อยู่นอกหน้าที่ของ tool ไม่ใช่คุณภาพต่ำ. เปรียบเทียบภายใน role/context เดียวกัน; ห้ามนำ language/UI/ORM/hosting มาเฉลี่ยแบบไม่อธิบาย relevance. Future S18 profiles ต้องเลือก relevant metrics และ weights แล้วทดสอบการ normalize score แยกจาก sample editorial scores.

| Metric | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| beginnerFriendly | ต้องมีพื้นฐานเฉพาะหลายด้านก่อนเริ่ม | Prerequisites มากและ setup/lifecycle ซับซ้อน | เริ่มได้เมื่อรู้ภาษาหลักและเรียน conventions เพิ่ม | มี first-task ชัดและ feedback สั้น แต่ยังต้องเรียน production concerns | First task ตรงโจทย์และภาระ setup ต่ำมากสำหรับ audience นี้ |
| performance | ไม่ได้จัดการ deployed workload ของ metric นี้ | มีผลทางอ้อม/ยังต้องเลือก execution strategy | พอเหมาะกับงานตัวอย่าง แต่ไม่มี comparative evidence | มี execution/query/rendering controls ที่ช่วย tune งานใน role นี้ | เหมาะโดยตรงกับข้อจำกัด execution ที่ประกาศและมีเหตุผลเฉพาะ context; ต้องวัดก่อนอ้าง superiority |
| scalability | ไม่จัดการ production capacity | ช่วย code growth ทางอ้อม | ต้องออกแบบ workers/state/connections เพิ่ม | มี architectural/managed mechanisms รองรับ growth แต่ยังมี limits | รองรับ scale requirements ที่ประกาศโดยตรงและมี operational plan ที่ตรวจแล้ว |
| seo | ไม่ทำ document delivery/indexing | ต้องเพิ่ม rendering strategy | ช่วย delivery บางส่วน แต่ rendering/content ขึ้นกับเครื่องมืออื่น | Server document rendering เหมาะกับ indexable pages โดยยังต้องตรวจ metadata | รองรับ document/discovery requirements ที่ประกาศครบใน scope; ไม่รับประกัน search rank |
| realtime | ไม่มี runtime transport/state role | ต้องเพิ่ม transport/lifecycle/hosting สำคัญ | ใช้กับ event-driven workflow ได้เมื่อมี transport | มี documented live delivery mechanism เหมาะกับ context | Live lifecycle/recovery/hosting requirements ของ context ครบ; ไม่อ้าง latency โดยไม่วัด |
| developmentSpeed | อยู่นอก delivery task หรือ setup ไม่คุ้ม | ต้องทำ plumbing มากก่อนเห็นผล | มีประโยชน์หลัง setup/concepts | ลด repeated work ของ task นี้ชัดเจน | มี direct complete workflow ของ task โดยแทบไม่ต้องเติม plumbing; ยังเป็น judgment |
| ecosystem | ยังไม่มี complementary integration ที่ตรวจใน scope | มี narrow documented entry point | มี integration/options ที่ใช้ได้ใน scope | หลาย complementary integrations ที่เปิดอ่านแล้ว | Coverage ของ integrations ที่จำเป็นครบและข้อจำกัดชัด; ไม่ใช่ popular vote |
| costEfficiency | ไม่ตรง operational model ที่ต้องการ | ภาระ setup/operation สูงสำหรับ task | มี recurring setup/compute/data responsibilities | Local/managed workflow ลดงานบางส่วนอย่างมีเหตุผล | Operational model ตรง constraints มากและมีแผนต้นทุนเฉพาะที่ตรวจแล้ว; ไม่ใช้ “ฟรี” โดยเดา |

96 ratings ของ12รายการมี rationale แยกใน `technologies.ts`; ไม่มี baseScores ตาม difficulty. Anchors เป็น ordinal editorial fit ไม่ใช่อัตราส่วนหรือความน่าจะเป็น. ไม่มีการให้5เพียงเพราะโครงการใช้คำว่า fast/scalable ใน marketing. Provider costEfficiency ไม่อ้างราคา/แผนฟรี. สิ่งที่ยังไม่วัดต้องคงเป็นข้อจำกัดของ rationale.

## แหล่งอ่านของ frontend / deployment / tooling

Machine registry อยู่ที่ `sources.ts`: แต่ละ ID มี URL/title/publisher/checkedOn/scope/supports/subjects. วันที่ตรวจทุกแหล่งคือ2026-10-15. Links ด้านล่างเป็นหน้าที่เปิดอ่านเนื้อหาจริง ไม่ใช่การตรวจ HTTP status อย่างเดียว.

| Evidence IDs | สิ่งที่อ่านและขอบเขต |
| --- | --- |
| javascript-guide | Browser host objects กับตัวภาษาแยกหน้าที่กัน. [MDN JavaScript introduction](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Introduction) |
| typescript-handbook | Additional type system และ inference. [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) |
| react-quick-start / react-typescript | Component/state model และ JSX/type definitions. Online docs แสดง19.3 ไม่ใช่ installed19.2.8. [Quick Start](https://react.dev/learn), [TypeScript](https://react.dev/learn/typescript) |
| react-fetch-effects | Data fetching กับ cleanup/obsolete-response caveats; ใช้ประกอบ HTTP architecture inference ไม่ใช่ FastAPI-specific adapter. [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects) |
| next-overview / next-route-handlers / next-typescript | Full-stack React framework, HTTP handlers และ TypeScript support. Online App Router docs แสดง16.4.1; repoยัง16.3.8. อ่าน installed installation/route-handlers guides ประกอบแล้ว. [Overview](https://nextjs.org/docs), [handlers](https://nextjs.org/docs/app/getting-started/route-handlers), [installation](https://nextjs.org/docs/app/getting-started/installation) |
| next-server-orm | Server Components เรียก ORM บน server ได้. การเชื่อม Drizzle เป็น architectural inference ร่วมกับ Drizzle driver docs ไม่ใช่ tested tuple. [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) |
| drizzle-overview / drizzle-postgresql | TypeScript schemas/query interfaces และ named PostgreSQL drivers. Rolling page มี@rc examples; ไม่ยืนยัน migration/API compatibility กับ installed0.45.2. [Overview](https://orm.drizzle.team/docs/overview), [PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql) |
| vercel-nextjs | จำกัด claim ที่ documented Next.js deployment/SSR integration; ไม่ยืนยัน hosting ของ Python API หรือ database. [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) |
| vitest-features | TypeScript/JSX และ test environment options; rolling docs มี5.0 migration แต่ repoยัง4.1.11. [Features](https://vitest.dev/guide/features.html) |
| tailwind-utilities | Utility composition ใน markup; ไม่ใช่ complete accessible components. [Utility classes](https://tailwindcss.com/docs/styling-with-utility-classes) |

Python/FastAPI/PostgreSQL/SQLAlchemy และ path reading ใช้ [งานวิจัย primary sources](../research/2026-10-15-s06-python-sources.md). Source/version scope ใน registry เป็นขอบเขตของ claim ไม่ใช่ lockfile หรือผล integration test.

## Eligibility, compatibility และตัวอย่าง

Eligibility เป็น editorial taxonomy อิง factual capability: language3ตัว → language, React → frontend, Next.js → frontendพร้อมimplicit backend, FastAPI → backend, PostgreSQL → database, Drizzle/SQLAlchemy → orm, Tailwind → ui, Vitest → testing, Vercel → deploymentเฉพาะscope Next.js. ไม่มี blanket cloud mapping. `languageSlugs` ระบุ implementation fit ของ tool ไม่ได้อนุญาตให้ ORM เข้า language slot.

Stack examples ใช้ role importer/coverage/strict restore ของ [v1 contract](stack-decision-v1.md). เลือก framework ครั้งเดียว; testing/UI/deployment เป็น optional decisions. ตัวอย่าง Python API และ React+Python ยังไม่มี persistence selections โดยตั้งใจ ไม่ใช่ครบทุก8slots. SQLAlchemy/PostgreSQL มี compatibility reference แยก; direct FastAPI–SQLAlchemy ยัง unknown ตามหลักฐานที่ตรวจ จึงไม่ใส่เป็นคู่ที่ผ่านในตัวอย่าง.

Known compatibility แยก documented/inferred basis กับ conditions/scope; ทุก inference ระบุให้ reviewer ตรวจ ไม่ใช้ sourceURL เป็นคำรับรอง tuple. “needs-configuration” ไม่แปลว่า deploy สำเร็จ. Unsupported combination ที่ไม่มี authored assessment ยังคง unknown ห้าม default เป็น compatible. ORM/driver, CORS, runtime/secrets/connection settings ต้องตรวจเมื่อติดตั้งจริง. ไม่มี provision/run/benchmark stack เหล่านี้ใน S06.

Learning path ใช้ stable slug และ stable step keys, prerequisites, outcomes, completion exercises และ official evidence refs. Sequence กับเวลาเป็น editorial; resources ไม่ใช่คำรับรองว่าจะเรียนจบในเวลานั้น. TestClient/pytest เป็นชื่อเครื่องมือใน reading ไม่ใช่ selectable sample technology/stack relation; ไม่อ้างว่า Vitest ทดสอบ Python API ได้แทนกัน.

## Validator proof และ gate ที่เหลือ

Sample validator ตรวจ bounded records, metadata, status/date, URLs, ratings/rationales, resolvable/related evidence, role coverage และ references. Tests ไม่รับรองความจริงของ prose เพียงเพราะมีURL. การตรวจ semantic claim→source ต้องอ่านตาม registry และงานวิจัย; reviewerรับอีกครั้งก่อนใช้ downstream.

ก่อน publication: รับ sample/contract migration, ตรวจ license fields/notice ที่จะนำเสนอ, เลือกและทดสอบ actual dependency/driver/deployment tuple, resolve critical unknowns ของ candidateที่ใช้จริง, เชื่อม seed/query published filtering แล้วทำ DBและbrowserjourneysตามgate. App-facing draft module, engine, DB/schema/query/seed และ UI/design ไม่เปลี่ยนในแพ็กเกจนี้.
