# DEVSTACK — Brief ให้ Jirawat ส่งต่อแชตออกแบบ

วันที่ 2026-10-14 · **แผนระบบได้รับอนุมัติแล้ว; brief พร้อมให้ Jirawat ส่งต่อ ยังไม่ได้ส่งให้แชตออกแบบ**

**อัปเดต2026-10-16:** หัวข้อและวิธีส่งผ่านJirawatด้านล่างเป็นประวัติวันที่14. Jirawatอนุญาตให้ผู้ตรวจคุยกับแชตออกแบบโดยตรงแล้วและให้developerพัก. ใช้ [ข้อเสนอปัจจุบัน](2026-10-16-design-proposal.md) กับ [บันทึกถามตอบ](../design/2026-10-16-design-consultation.md) เป็นจุดรับงานล่าสุด; ขอบเขตยังplanningก่อนเลือกvisualdirection/สร้างFigma/แก้UI. สีเดิมไม่ใช่brandที่อนุมัติ; ผู้ใช้แจ้งกลุ่มดำ/น้ำเงิน/ม่วง/เขียว/ฟ้า/ขาวและรอดูสองแนวภาพ

แชตปลายทางที่ตรวจพบ: `ตรวจสอบการออกแบบเว็บและ Figma`. แชตนี้ทำ discovery/plan/checklist แล้ว แต่ยังไม่ได้สร้างแบบ Figma ตาม final report ล่าสุด. ใช้แผนใน `docs/design/` ต่อ ไม่เริ่มศึกษาซ้ำทั้งหมด. ใช้ [แผนระบบที่อนุมัติ](../../tasks/plan.md) และ [งานย่อยที่ใช้อยู่](../../tasks/todo.md) เป็น technical contracts; visual direction ยังเป็นการตัดสินใจของ Jirawat กับแชตออกแบบ

## ข้อความพร้อมส่งต่อ

> งานของคุณคือ UX/UI และการออกแบบ DEVSTACK ให้ผู้ใช้เลือก Stack พร้อมเข้าใจเหตุผล ข้อแลกเปลี่ยน และขั้นตอนถัดไป ใช้ discovery/design plan เดิมต่อ แล้วเริ่มจาก core flows ด้วยข้อมูลตัวอย่างที่ตรวจแล้ว งานระบบ/DB/scoring/contracts ให้แชตพัฒนารับผิดชอบ ผู้ตรวจจะดูภาพรวมผ่าน Jirawat อย่าแก้ task checklist กลางหรือเปลี่ยนขอบเขตผลิตภัณฑ์เอง
>
> ให้รอบแรกส่ง sitemap/navigation และ wireflows ของ Results→Builder กับ Explore→Detail→Compare พร้อม state matrix และคำถามเรื่อง contract ที่ต้องส่งกลับผ่าน Jirawat ยังไม่ต้องทำ high fidelity ทุกหน้าหรือสร้าง design system ขนาดใหญ่ก่อน core flows อ่านรู้เรื่อง

## ปัญหาที่แบบต้องแก้

1. Home ต้องอธิบายประโยชน์และพาไปทำงานได้ ตัวเลขจำนวน catalog ไม่แทนตัวอย่างการเลือกที่มีเหตุผล และ CTA ที่เปิดให้ใช้ต้องตรงสถานะจริง
2. Results ต้องแสดง input summary/edit, เหตุผล/ข้อเสีย และทางเลือก ไม่ชู score% เสมือนโอกาสสำเร็จ. ต้องรองรับ fewer-than-3 และ no-complete-result ไม่เติม card ปลอม
3. Builder แสดงหน้าที่ของเครื่องมือและ full-stack coverage โดยเลือก framework ครั้งเดียว ไม่ให้ผู้ใช้เลือกสองตัวที่ซ้ำหน้าที่โดยไม่รู้ตัว. Contract mapping เสนอใน plan ต้องยืนยันกับ developerก่อน final handoff
4. Compatibility มี Compatible / Needs configuration / Incompatible / Not checked พร้อมข้อความและ next action สีเขียวไม่ใช่ default เมื่อไม่มีข้อมูล
5. Compare มี 2–3 ตัวเลือก เปรียบเทียบตาม role/context; หากข้ามหมวดต้องอธิบายขอบเขตอย่างตรงไปตรงมา. Mobile อ่านชื่อรายการและเกณฑ์ได้ ไม่เลื่อนทั้งหน้าออกนอก viewport
6. Explore มี search/filter/result count/clear/no-match และ compare/favorite actions ที่แยกจาก detail link ไม่ซ้อน interactive controls
7. Navigation destinations เหมือนกันบน desktop/mobile; Builder เข้าถึงได้สม่ำเสมอ; learning CTA ไม่หายบนมือถือ
8. Favorites/progress บอก Saved in this browser และ storage error ที่ไม่รับรองว่าบันทึกสำเร็จ. Share รองรับ copy failed/manual copy. Error ไม่สัญญาว่าข้อมูลปลอดภัยหากระบบยืนยันไม่ได้

## ข้อกำหนดร่วม ไม่ใช่คำสั่งเลือกรูปแบบภาพ

- Product copy อังกฤษ; เอกสาร/การสื่อสารกับ Jirawat ไทย. ไม่มี Login/Admin/AI API ในรุ่นแรก
- เครื่องมือมี category กับ role คนละความหมาย; labelsบนหน้าจอทำให้อ่านง่ายได้ แต่ URL/props/contracts ใช้ชุดเดียวกับ developer
- ใช้ real sample content จาก M1; ช่วงรอใช้ clearly-labelled fixture เพื่อทดลอง layout ได้แต่ไม่อ้าง verified/implemented และไม่ส่ง high fidelity final จากข้อมูลที่แต่ง
- แยกข้อความ factual/sourced กับ UX copy ให้รู้เจ้าของ; scores เป็น editorial suitability และ match ไม่ใช่ benchmark
- สี/ฟอนต์/visual direction เป็นงานของแชตออกแบบกับ Jirawat. สีเขียวเดิมเป็น baseline ไม่ใช่ข้อบังคับหรือเหตุรื้อใหม่โดยอัตโนมัติ. ผู้ตรวจเสนอปัญหาเรื่อง readability/behavior ไม่เลือกธีมแทน
- ใช้ UI primitivesที่มีและ tokens mapping เมื่อเหมาะสม; ไม่เพิ่ม library/3D/motion ที่ไม่มีหน้าที่ช่วยงานของผู้ใช้

## ลำดับส่งแบบที่เสนอ

| ส่งมอบ | ต้องเห็นอะไร | สิ่งที่นักพัฒนาเริ่มได้หลังรับ |
| --- | --- | --- |
| D-A — Core structure | sitemap/nav, 3 journeys, Results/Builder และ Explore/Detail/Compare wireflows, state matrix, unresolved contracts | data/logic contracts และ fixture tests; ยังไม่ถือว่า UI visual approved |
| D-B — Discovery package | Home/Explore/Technology Detail desktop/mobile, loading/empty/error/not-found/long content, tokensพื้นฐาน | M3 implementation เมื่อ DB gate ผ่าน |
| D-C — Decision package | Stacks/Compare + Wizard/Results, selected/limit/invalid/no-result, input edit/back และ next actions | M4–M5 implementationตาม dependency |
| D-D — Build/persistence package | Builder/Compatibility/Share/Favorites, full-stack coverage, unknown/storage/copy failure | M6 implementation |
| D-E — Learn/support package | Learning list/detail/progress/reset, About/scoring limits | M7 และ support content |

ใช้แบบ editable components/Auto Layout และ prototype links เมื่อเป็น Figma; ไม่ใช้ภาพทั้งหน้าแทน editable design. ส่งแต่ละ package ได้โดยไม่รอทุกหน้าจบ แต่ต้องใช้ tokens/components เดียวกัน. ไม่ตัด scope D01–D17 เดิมเงียบ ๆ ให้ map ผลส่งมอบเข้ากับ checklistเดิม

## เกณฑ์ที่ผู้ตรวจจะดู

- ผู้ใช้เดินจากโจทย์ไปผลลัพธ์ กลับแก้ และทำขั้นตอนต่อได้ ไม่มี CTA/ข้อมูลหายระหว่างทาง
- Statesและpropsตรง developer contracts; ไม่มีผลแนะนำหรือ verified badge ที่ระบบไม่มีข้อมูลรองรับ
- Mobile/tablet/desktop และ light/dark มีข้อกำหนด; ทดสอบ implementation375/768/1280 และ text zoom200%; 44px touch targetsเป็นเป้าหมายออกแบบ
- Focus/keyboard order, contrast, long text, sticky action/overlay ไม่บังเนื้อหา และ reduced motionมีคำอธิบาย. Figma annotationsไม่ใช่ผลผ่าน browser accessibility
- Handoffมี Figma URL/node IDsจริง, tokens/font loading/asset licenses, component/props/state/route mapping, copy, annotations และข้อจำกัด. หากยังไม่มีFigma artifactให้บอกตรง ๆ
- แยก heuristic walkthroughจาก usability testกับคนจริง ไม่อ้างสัมภาษณ์หรือผลวิจัยที่ไม่ได้ทำ

## การแก้ code UI หาก Jirawat มอบหมายภายหลัง

ให้รับ file ownership เป็นราย package ก่อนเขียน: presentational components/stylesของกลุ่มนี้ให้แชตออกแบบ, behavior/hooks/query/routes/integrationให้ developerตามที่ตกลง. Shared globals/header/primitivesห้ามแก้พร้อมกัน. หากการแก้UIจำเป็นต้องเปลี่ยน domainหรือquery ให้ส่งคำถามผ่าน Jirawatกลับผู้ตรวจ ไม่เปลี่ยนให้เข้ากับภาพเอง

ประวัติวันที่14: ผู้ตรวจยังไม่เลือกvisualdirectionหรือสั่งสร้าง/แก้Figmaและยังไม่ได้ส่งข้อความหาแชตออกแบบ; วิธีส่งbriefนี้ถูกแทนโดยอัปเดตวันที่16ข้างต้นแล้ว
