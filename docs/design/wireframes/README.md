# DEVSTACK — Wireframe round 01

เริ่ม 16 ตุลาคม 2026; ตรวจ HTML preview และบันทึกข้อจำกัดครั้งสุดท้าย 17 ตุลาคม 2026 (Asia/Bangkok).

[เปิด HTML preview](index.html) · [เปิด editable Figma](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-275) · [Handoff](../../handoffs/2026-10-16-design-wireframes.md) · [Manifest](manifest.json)

## อ่านสถานะหลักฐานก่อน

- Figma: สร้าง 10 top-level frames เป็น editable text/Auto Layout พร้อม library button instances และ 40 navigation reactions. ไม่มีภาพ UI แบนแทน layers ไม่มี product variables/tokens หรือ components ใหม่.
- ภาพ Figma รอบแรกมีข้อความทับกันจริง เก็บเป็น **หลักฐานก่อนแก้เท่านั้น** ใน `figma-before-fix/`; ห้ามนำภาพเหล่านั้นไปอ้างเป็น final.
- แก้ Figma ด้วย text vertical HUG และลดน้ำหนักปุ่มรองสำเร็จ. Structural report หลังแก้พบ vertical sibling overlaps = 0 ในทั้ง 10 frames. **ยังไม่ได้ตรวจภาพ Figma หลังแก้** เพราะ get_screenshot ตอบ Starter MCP tool-call limit. ไม่อนุมานว่าศูนย์ overlap เชิงโครงสร้างเท่ากับผ่าน visual QA.
- `preview-*.png` ทั้งหมดเป็นภาพจาก **HTML แยกต่างหาก** ไม่ใช่ Figma export. เปิดตรวจครบ 10 ภาพแล้ว ไม่พบข้อความทับ/ถูกตัดในการตรวจภาพรอบนี้ และ horizontal-overflow check ผ่าน. HTML ใช้ Arial ที่มีในเครื่อง ส่วน Figma ใช้ Inter ตาม source CSS ปัจจุบัน จึงไม่ใช่ pixel match.
- ไฟล์ภาพยาวแสดงเนื้อหาที่ต้องเลื่อน ไม่ใช่คำอ้างว่าเห็นทุกส่วนใน first viewport. ยังไม่ได้เลือก A/B, สีผลิตภัณฑ์ หรือ final typography.

## เปิดดูและ walkthrough

เปิด `index.html` ใน browser ได้โดยตรง ไม่ต้องติดตั้ง dependency หรือรัน Next/DB. เลือก screen จากรายการด้านบน หรือเริ่ม Home → Help me choose → Review starting stacks → Customize this stack → Back to stack review → Edit project details.

ค่าแบบฟอร์มเป็น static specimen. การกลับมาเห็นค่าเดิมเป็นการกลับมาหน้าตัวอย่างเดิม **ไม่ใช่หลักฐานการรักษาค่าที่ผู้ใช้แก้**. Copy เป็น placeholder disabled ใน HTML และไม่มี clipboard handler ใน Figma. ไม่มีการเรียก engine, DB, local storage หรือ external assets.

Explore, Stack examples, Learn, Compare, Saved และ Change a tool เชื่อมไป board ที่อธิบาย wireflow; **ไม่ใช่หน้าฟีเจอร์เหล่านั้นที่ทำครบ**. เมนู Close กลับ Home ในร่างนี้; การกลับสู่หน้าที่เรียกและ focus restoration เป็นงานค้าง. Desktop links บางตัวพาไป mobile frame เพื่อ walkthrough.

## Screen inventory

| Screen | Figma node | HTML preview | ขอบเขต |
| --- | --- | --- | --- |
| Home / 375px | [2:266](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-266) | [ภาพ](preview-homeM.png) | Low fidelity |
| Questions / 375px | [2:267](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-267) | [ภาพ](preview-questionsM.png) | 4 groups + defaults; static |
| Results specimen / 375px | [2:268](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-268) | [ภาพ](preview-resultsM.png) | Internal sample; no generated score |
| Insufficient data / 375px | [2:269](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-269) | [ภาพ](preview-emptyM.png) | Low fidelity |
| Builder / 375px | [2:270](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-270) | [ภาพ](preview-builderM.png) | Low fidelity |
| Restore issues / 375px | [2:271](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-271) | [ภาพ](preview-restoreM.png) | Low fidelity |
| Navigation / 375px | [2:272](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-272) | [ภาพ](preview-menuM.png) | Low fidelity |
| Home / 1280px | [2:273](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-273) | [ภาพ](preview-homeD.png) | Low fidelity |
| Results specimen / 1280px | [2:274](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-274) | [ภาพ](preview-resultsD.png) | Internal sample; no generated score |
| IA and wireflows / 1800px | [2:275](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-275) | [ภาพ](preview-flow.png) | 3 journeys + route/state notes |

## D04 — IA และเส้นทางหลัก

Navigation proposal: Home/logo, Explore, Stack examples, Learn; Tools มี Compare และ Build; utilities Saved และ Theme; primary CTA Help me choose. มือถือมี destination ชุดเดียวกันใน Menu. ยังไม่ใช่ concept A/B ที่เลือกแล้ว. Desktop navigation ในภาพเป็น label study ไม่ใช่เมนูที่ทำงานทุกปุ่ม.

1. มีโจทย์: Home → Questions → Results / insufficient-data → Builder → share. Edit กลับ Questions พร้อมค่าที่ต้องรักษาใน implementation. Query failure แยก Retry ไม่แปลงเป็น insufficient-data.
2. มี shortlist: Explore → Detail → Compare 2–3 ตาม shared role/task → ระบุ role → Builder. กลับ Detail/Explore ต้องคง search/filter/selection. Compare React/Next.js ได้โดยบอก coverage ต่างกัน ไม่ hard-block จาก category.
3. มีชุดอยู่แล้ว: Stack detail / shared URL → restore report → Builder → share. เก็บ valid bindings, แจ้ง discarded issues, ไม่แทนเครื่องมือเงียบ ๆ; invalid state ทั้งชุดกลับ empty Builder ที่เริ่มเลือกใหม่ได้.

### Route trace

ตรวจ presence จาก `src/app` ในรอบนี้; presence ไม่ได้แปลว่าฟีเจอร์เชื่อมข้อมูลจริงแล้ว.

| Destination | Route | State / การกลับแก้ |
| --- | --- | --- |
| Home | `/` มี route | CTA ไป recommend/explore |
| Explore | `/technologies` มี route | loading, loaded, filtered, empty, query error; clear/retry, preserve search |
| Technology detail | `/technologies/[slug]` proposed | published/not found/error; กลับ Explore พร้อม context |
| Stack examples | `/stacks` มี route | loading/list/empty/error |
| Stack detail | `/stacks/[slug]` proposed | scope, roles, trade-offs; open Builder |
| Compare | `/compare` มี route | 0/1/2/3 tools, limit, shared task; remove/add ไม่ทำ selection หาย |
| Questions / Results | `/recommend` มี route | wizard/review/loading/ready/insufficient-data/error; result URL shape ยัง proposed |
| Builder | `/builder` มี route | empty/partial/covered, unknown/incompatible, restore issues, copy failure |
| Learn | `/learning-paths` มี route | published list/empty/error; no matching path ไม่แต่ง relation |
| Path detail | `/learning-paths/[slug]` proposed | progress stable step key; reset/storage failure |
| Saved | `/favorites` มี route | browser-local, empty, storage failure; ไม่อ้าง sync |
| About / assessment | `/about` มี route | scoring/evidence limitations |

`/ui-audit` เป็น development surface ไม่อยู่ public navigation. คำว่า Tools เป็นการจัดเมนู ไม่ใช่ route ใหม่.

### Questions และข้อมูลตัวอย่าง

| Group | Canonical field | ค่าที่ร่างแสดง / ข้อจำกัด |
| --- | --- | --- |
| Project | projectType | webapp เป็นตัวอย่างที่เลือก ไม่ใช่ default; required. เก้าค่า portfolio/blog/webapp/dashboard/ecommerce/api/saas/realtime/ai ยังมีครบตาม contract |
| Experience | experience | beginner; optional missing/null default beginner |
| Priorities | priorities | []; optional ไม่มี priorities. รายการตัวเลือกภายหลังใช้ scoreKeys ทั้งแปดตาม contract |
| Language | language | none; optional default none. ตัวเลือก none/javascript/typescript/python/php/java/csharp ตาม contract |

ยังไม่ได้ทำ dropdown/options/skip interaction จริง. ก่อน submit และ answer summary ต้องแสดง effective defaults. ห้าม disable ประเภทงานเพราะ sample ยังมีไม่ครบ.

ใช้ `src/data/samples/stacks-and-path.ts` เป็นเนื้อหา **source-reviewed / unpublished**:
- Integrated Next.js: TypeScript/backend, Next.js/frontend+derived backend, PostgreSQL, Drizzle, optional Vercel. Runtime/driver ต้องตรวจจริง; relatedPathSlugs ว่าง.
- React + separate Python API: Python/backend, React/frontend, FastAPI/backend. HTTP/CORS composition เป็น inference; persistence/hosting ยังไม่เลือก.
- Python API foundations: sample boundary ที่อ่านประกอบ แต่ยังไม่มี dedicated screen ในรอบนี้; Python/FastAPI ไม่รวม production persistence/auth/deployment.

Results เป็น layout specimen ที่ใช้ rationale ของ authored stack ไม่ใช่ reason ที่ engine สร้างจากคำตอบ. ไม่ใส่ fit score ปลอม. Restore issue เป็น synthetic malformed-binding scenario ใช้ valid remainder จาก React/Python sample ไม่ใช่ screenshot ของ URL parser ที่รันจริง.

## Validation และงานค้าง

`preview-check.json` บันทึก 10 captures, ไม่มี page JS errors/horizontal overflow; core navigation ไปกลับและ empty→flow→restore เดินถึงกัน. เปิดดูภาพครบ 10 ภาพ. เป็น heuristic/artifact check ไม่ใช่ user research หรือ production accessibility pass.

Impeccable detector รันหนึ่งครั้งกับ HTML พบเพียงคำเตือนฟอนต์ Arial ทั่วไป; รับไว้สำหรับ wireframe ชั่วคราวที่ยังไม่เลือก visual identity ไม่เปลี่ยน typeface เพื่อทำให้ร่างดูเป็น high fidelity.

D01 ใช้ baseline 4 ภาพเดิมวันที่ 14 ตุลาคม; menu/focus/zoom/theme matrix ยังไม่ครบ. D03 อ้าง canonical contracts และ reviewed sample ที่ reviewer รับ ไม่รวม legacy draft เป็น published evidence. D04 ส่งตรวจโครง IA รอบแรก ยังไม่ปิด prerequisite D01 หรือ acceptance ทั้งหมด. D05–D07 เป็น partial; D08 ยังไม่เริ่ม concept comparison.

งานต่อหลัง reviewer ตรวจ: role chooser/replacement; 4 question groups พร้อม edit/skip/back states; Compare layouts 2–3 tools; share failure/unknown states; keyboard/focus/mobile menu return; Figma post-fix visual confirmation เมื่อเครื่องมือพร้อม. จากนั้นค่อยนำ A/B บน Home/Results มาเทียบก่อน high fidelity/tokens.

## ไฟล์สคริปต์

`build-figma.js` และ `fix-layout-figma.js` เป็นบันทึก script สำหรับ Plugin API ของไฟล์นี้ มี node IDs เฉพาะไฟล์และ top-level return; ไม่ใช่ Node scripts และไม่ควรรัน build ซ้ำบน frames ที่มีเนื้อหาแล้ว. `verify-preview.cjs` ใช้ Playwright ที่ติดตั้งอยู่เพื่อจับภาพ HTML เท่านั้น ไม่มี dependency installation.

ไม่มี app/UI/shared tokens/DB/env/deps/central-records/commit/push/deploy changes ในรอบ wireframe นี้.

