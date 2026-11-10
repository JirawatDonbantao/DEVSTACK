# DEVSTACK — แผน UX/UI และ Figma

> สถานะอ่านต่อ ณ 23 ตุลาคม 2026: ใช้ [ดัชนีออกแบบ](README.md) และ [สถานะกลาง](../../tasks/todo.md) ก่อน. เนื้อหาด้านล่างเป็นแผน/checklistตั้งต้นตามวันที่; ชุดภาพหลักและสเปกสามหน้าแรกส่งแล้ว แต่ไม่ปิดD01–D17ทั้งหมดหรือยืนยันUI runtimeจากภาพ.

วันที่ 2026-10-14 · เจ้าของงานออกแบบ: Codex · สถานะ: แผนพร้อมเริ่มทำงานออกแบบ

อ่าน [ผลศึกษา](discovery.md) และ [รายการงาน](todo.md) ประกอบ แผนนี้ครอบคลุมงานออกแบบและส่งต่อ โดยอ้างอิง engineering gates เดิมใน `tasks/plan.md`; การทำแบบเสร็จไม่ถือว่าฟีเจอร์ใช้งานจริงเสร็จ

## เป้าหมายการออกแบบ

ผู้ใช้ต้องเข้าใจว่าแต่ละเครื่องมือทำหน้าที่อะไร เหตุใดจึงเหมาะกับโจทย์ของตน มีข้อแลกเปลี่ยนอะไร และควรเริ่มอย่างไรต่อ วัดคุณภาพจากการทำงานจนจบและความเข้าใจ ไม่ใช่จำนวนหน้าที่วาด

## ลำดับงานและผลส่งมอบ

| ช่วง | งาน | ผลส่งมอบ | เกณฑ์ผ่าน |
| --- | --- | --- | --- |
| A. Discovery | ตรวจ brief/source/data, ตรวจภาพจริง, ศึกษา pattern, ระบุ content gaps | Discovery + evidence + content matrix | ทุกข้อค้นพบมีหลักฐานและแยก observation/hypothesis |
| B. Structure | Sitemap, navigation, 3 core flows, role/URL/state contracts | IA + flow map + screen/state inventory | ไม่มีทางตันและไม่ทำข้อมูลหายเมื่อเปลี่ยนเส้นทาง |
| C. Wireframe | Results, Explore, Builder แล้วเชื่อม Home/Wizard/Detail | Low fidelity prototype ของ core flow | ผู้ใช้เดินจากโจทย์ไป Stack พร้อมเหตุผลและกลับแก้ได้ |
| D. Visual direction | ทดลอง 2 composition บน content ชุดเดียวกัน | Explore + Results desktop/mobile 2 แนว, พร้อมเหตุผลเลือก | อ่านข้อมูลยาวได้, hierarchy ชัด, เหมาะกับมือใหม่, ทำจริงได้ |
| E. System | Tokens, type, spacing, components, interaction states | Figma variables/styles/components | ใช้ซ้ำได้ทั้ง light/dark และมี mapping กับโค้ดเดิม |
| F. Complete flows | ขยายทุก screen family, responsive, copy และ edge cases | Editable Figma screens + clickable prototype | ครอบคลุม screen/state matrix และทุก CTA มี destination |
| G. Validation | Scenario walkthrough/usability, accessibility annotation, developer review | รายการปัญหาตามความรุนแรง + แก้ไข + handoff | ไม่มี critical issue ใน core flow; สิ่งที่รอ implementation ระบุชัด |

ลำดับ dependency: A → B → C → D → E → F → G งาน content ทำคู่ขนานเชิงกระบวนการกับ B–F ได้ แต่ต้องมี sample ที่ตรวจแล้วก่อน high fidelity ไม่มีการประมาณวันเสร็จจนกว่าจะทราบขอบเขต concept และรอบแก้จริง

## Information architecture ที่เสนอ

Primary navigation: Explore / Stacks / Compare / Build / Learn และ CTA “Find my stack” แยกให้เด่น Utilities: Favorites และ Theme ส่วน About/วิธีทำงานอยู่ footer มือถือมี destinations ชุดเดียวกันและจัดกลุ่มอ่านง่าย

```mermaid
flowchart TD
    H[Home] --> R[Recommend wizard]
    R --> RR[Results and reasons]
    RR --> B[Builder]
    B --> SH[Shareable URL]
    H --> E[Explore technologies]
    E --> T[Technology detail]
    T --> C[Compare 2–3 tools]
    C --> B
    H --> S[Stack templates]
    S --> SD[Stack detail]
    SD --> B
    T --> LP[Learning path detail]
    SD --> LP
    RR --> LP
    L[Learning paths] --> LP
    T --> F[Favorites]
    SD --> F
    LP --> P[Local learning progress]
```

ลิงก์ไป learning path ต้องมี matching relation จริง ถ้าไม่มีให้กลับหน้ารวมพร้อม filter ที่เหมาะสม ไม่สร้าง path ปลอม Compare ต้องกำหนดเกณฑ์ same-role/same-category ก่อนให้เลือก และมีคำอธิบายเมื่อสองรายการเทียบกันตรง ๆ ไม่ได้

## โครงสร้างหน้าจอหลัก

| Screen family | ลำดับข้อมูลที่เสนอ | Action หลัก |
| --- | --- | --- |
| Home | งานที่ต้องการทำ → ตัวอย่างคำแนะนำที่มีเหตุผล → Explore/Stacks → วิธีทำงาน | Find my stack |
| Explore | Search → active filters/result count → รายการ → compare tray | View technology / Compare selected |
| Technology detail | Plain-language role → good fit/not ideal → trade-offs → related tools/stacks → resources | Compare / เลือกไป Builder โดยระบุ role |
| Stack list/detail | Project fit → responsibility map → rationale/trade-offs → alternatives → learning | Open in builder |
| Wizard | Progress → หนึ่งหัวข้อคำถาม → helper text → Back/Next/Skip ตามกติกา | See recommendations |
| Results | Answer summary/edit → อันดับแรกพร้อมเหตุผล → alternatives → limitations | Customize this stack |
| Compare | Selection + context → key differences → grouped criteria → use-case guidance | Use in builder |
| Builder | Stack purpose/summary → role slots → searchable selection → compatibility → share | Copy stack link |
| Favorites | Local-only notice → Technologies/Stacks → รายการที่บันทึก | Resume decision |
| Learning list/detail | Outcome/prerequisites/time estimate → steps/resources → progress | Continue next step |
| About | Product purpose → workflow → scoring/compatibility limitations → local data | Start choosing |

Technology card ต้องมีชื่อ, role, คำอธิบายหนึ่งประโยค, difficulty/use case ที่เกี่ยวข้อง และ action ชัดเจน แยกปุ่ม Favorite/Compare ออกจากลิงก์ detail เพื่อหลีกเลี่ยง nested interactive controls ไม่ใส่คะแนนทั้ง 8 มิติลงทุก card

Wizard ยึด 4 กลุ่มคำถามใน brief: project type / experience / priorities / language preference อธิบายศัพท์และมี “No preference” เมื่อเหมาะสม Back ต้องรักษาคำตอบ ส่วน Skip ต้องระบุว่าข้ามอะไรและใช้ default อย่างไร

## State และ responsive contract

| Flow | สถานะต้องมีในแบบ | Recovery |
| --- | --- | --- |
| Explore | Initial, query, filtered, loading, no matches, failed load, long content | Clear filters, edit query, retry |
| Compare | 0/1/2/3 selections, at limit, duplicate, incompatible category, invalid URL | Add/remove/replace; บอกปัญหาข้าง selection |
| Recommendation | Unanswered, optional skip, back/edit, processing, valid results, fewer than 3, no complete compatible result, error | Edit answers/retry; ไม่เติมคำแนะนำที่ไม่มีข้อมูลให้ครบ 3 |
| Builder | Empty/partial/complete, compatible/configuration/incompatible/unknown, unknown slug, copied/copy failed | Explain each issue, replace/remove item, manual copy fallback |
| Favorites | Empty, populated, removed, storage unavailable/corrupt | Browse catalog, recover defaults with notice; อย่าแจ้ง saved หากบันทึกไม่ได้ |
| Learning | Not started/in progress/complete, reset confirmation, missing resource, storage failure | Resume/reset/correct resource path |
| Global | Loading/error/not found, focus/hover/pressed/disabled, menu open | Usable next action, focus restore, meaningful messages |

- Figma key layouts: 1440px desktop และ 390px mobile; ตรวจข้อจำกัด implementation ที่ 375/768/1280px และข้อความขยาย 200%
- Explore: desktop filter rail หรือ toolbar ตามการทดลอง; mobile filter sheet พร้อม active count และผลลัพธ์หลัง apply
- Compare: mobile แสดงเกณฑ์ทีละกลุ่มโดยยังเห็นชื่อรายการ; การเลื่อนแนวนอนหากจำเป็นต้องจำกัดในตารางและมี affordance ไม่ทำทั้งหน้า overflow
- Builder: desktop role list + detail/summary; mobile เลือกทีละ role และเปิด summary ได้ตลอด ไม่บังคับ drag-and-drop
- Sticky actions ต้องไม่บัง focus/content, ไม่ชน keyboard หรือ safe area และมีพื้นที่สำหรับ footer
- สีสถานะต้องมี icon/text; ตรวจ contrast ทั้งสอง theme, keyboard order, 44px touch target ตามเป้าหมายดีไซน์, reduced motion
- Accessibility annotations ใน Figma เป็นสเปก ต้องตรวจ semantics/focus/screen reader ใน browser อีกครั้งตอน implementation

## Visual direction ที่จะทดลอง

ใช้ brief “documentation + developer platform + discovery tool” เป็นหลัก สร้าง 2 concept ที่ต่างด้านการจัดข้อมูล โดยใช้เนื้อหาเท่ากัน:

1. **Guided field guide** — อ่านสบาย พื้นที่ว่างพอให้มือใหม่เห็น role และคำอธิบายชัด แบ่งเนื้อหาเป็นรายการและบท เหมาะกับ discovery/detail
2. **Decision workspace** — ความหนาแน่นสูงขึ้นเล็กน้อย เน้น shortlist, comparison และ panel สรุปผล เหมาะกับ returning developer และ builder

ข้อเสนอเริ่มต้นคือใช้ความอ่านง่ายแบบแรกเป็นฐาน แล้วใช้ panel ที่กระชับจากแบบที่สองในหน้า Operate ต้องเลือกจากผลทดลองจริงก่อนบันทึก visual contract ใน DESIGN.md สีเขียวเดิมเป็นตัวเลือกหนึ่ง ยังไม่ล็อก palette หรือ font และไม่เพิ่ม motion/3D ที่ไม่มีหน้าที่ช่วยตัดสินใจ

## โครงสร้างไฟล์ Figma ที่วางแผน

ชื่อเสนอ: `DEVSTACK — Product Design` โดยตรวจไฟล์ที่ผู้ใช้ระบุหรือไฟล์ที่สร้างในงานนี้ก่อนสร้างซ้ำ เก็บ file URL/node IDs ในเอกสาร handoff เมื่อมีจริง

| Page | เนื้อหา |
| --- | --- |
| 00 Brief & Decisions | Product summary, evidence, assumptions, decision log |
| 01 Flows & Wireframes | Sitemap, role transitions, wireflows, state map |
| 02 Visual Explorations | 2 concepts บน Explore/Results และการเลือกทิศทาง |
| 03 Foundations | Semantic color light/dark, text styles, spacing, radius, focus, motion |
| 04 Components | Primitive instances และ domain components พร้อม variants |
| 05 Core Journeys | Home, Explore, Detail, Recommend, Results, Builder, Compare |
| 06 Supporting Journeys | Stacks, Favorites, Learning, About, recovery states |
| 07 Prototype & Handoff | Flow entry points, responsive notes, data mapping, acceptance checklist |

ทุก screen ต้องเป็น editable layers, Auto Layout และใช้ component instances/variables เมื่อเหมาะสม ตรวจ library ที่มีอยู่ก่อนสร้างของใหม่ ห้ามส่งภาพหน้าจอทั้งหน้าเป็นผลงาน Figma ที่อ้างว่าแก้ไขได้ ตั้งชื่อเช่น `Explore / Mobile / Filtered` และ `Compatibility / Unknown`

ทำ foundations ให้พอสำหรับ core flow ก่อน แล้วขยายตามหน้าใช้งานจริง ไม่สร้าง variant combinations ที่ไม่มีการใช้งาน Domain components หลัก: TechnologyItem, FilterGroup, CompareTray, StackRole, CompatibilityNotice, RecommendationResult, QuestionStep และ LearningStep

## Content และ data contracts ที่ต้องสะสางก่อน handoff

1. **Full-stack role:** เสนอให้เลือก framework ครั้งเดียวและแสดงบทบาทที่ครอบคลุม ห้าม serialize `fullstack` เป็น key ใหม่โดยยังไม่แก้ contract; ต้องตกลง mapping frontend/backend และ deployment/hosting กับ implementation
2. **Scores:** ชื่อ metric ภาษาอ่านง่าย, ความหมาย scale 1–5 เทียบกับ match 0–100, วิธีอธิบายข้อจำกัด; ไม่มีข้อความอ้างว่าเป็นผล benchmark
3. **Evidence:** official URL, verified-on/source metadata ยังไม่มีใน Technology contract ต้องระบุเป็น content/model dependency หากต้องแสดง; ไม่ใส่ badge ว่าตรวจแล้วจากข้อมูลที่ไม่มี
4. **Compatibility:** เพิ่ม presentation state สำหรับ unknown และ mapping status ที่ engine ส่งจริง พร้อม message/action ทุกระดับ
5. **Cross-links:** Stack↔learning, technology alternatives และ related stacks ต้องใช้ relation ที่มีอยู่หรือกติกาที่ระบุได้
6. **Local data:** copy บอก “Saved in this browser” และแจ้งเมื่อ storage ใช้ไม่ได้; progress ใช้ stable step identity ตามแผน engineering

## การตรวจแบบและเกณฑ์รับงาน

ใช้ 3 scenario: (1) มือใหม่เลือก Portfolio แล้วอธิบายเหตุผล/ข้อเสียอย่างละหนึ่งข้อ (2) Junior หา frontend 3 ตัวและเทียบตามโจทย์ (3) เปิด shared Stack เปลี่ยน database แล้วเข้าใจ compatibility และแชร์ต่อได้

เดิน prototype จนจบแบบไม่ต้องอธิบายวิธีกดทุกขั้น บันทึกจุดลังเล, dead end, การกลับแก้, สิ่งที่เข้าใจผิดเกี่ยวกับคะแนน/การบันทึก ถ้ามีผู้ใช้จริงเสนอเริ่ม 3–5 คน ครอบคลุม beginner/student/junior; นี่คือแผนการทดสอบ ไม่ใช่ผลวิจัยที่เกิดขึ้นแล้ว

Gate ก่อนส่งต่อ: core journeys ครบ, states ครบ, real content samples ผ่าน, typography/spacing/readability ผ่าน, light/dark และ mobile มีข้อกำหนด, prototype links ไม่มีทางตัน, components editable/reusable, technical dependencies มีเจ้าของและ linked task

## จุดเริ่มของรอบออกแบบถัดไป

ปิด baseline evidence และทำ role/content matrix จากนั้นสร้าง wireframe ของ **Recommendation Results → Builder** ควบคู่กับ **Explore → Detail → Compare** แล้วประกอบ Home/Wizard เพื่อเชื่อมทางเข้า การเลือกจุดเริ่มนี้นำความเสี่ยงสูงมาทดลองก่อนและยังคง scope ทุกหน้าของ MVP
