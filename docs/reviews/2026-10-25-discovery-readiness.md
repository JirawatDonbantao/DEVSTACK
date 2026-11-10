# ตรวจความพร้อมสามหน้าแรก — 25 ตุลาคม 2026

REVIEW ตรวจจาก [สเปกที่ส่งวันที่21](../design/2026-10-21-discovery-implementation-spec.md), `src/types/content.ts`, `src/db/queries.ts`, `src/lib/catalog.ts` และ `src/data/content-validation.ts`. เป็นการตรวจเอกสารกับ source ไม่ใช่ browser test หรือการรับงาน UI.

DESIGN เคยหยุดจาก usage limit แล้วกลับมาส่ง [readiness handoff](../handoffs/2026-10-25-discovery-readiness.md) สำเร็จใน turn `01a17140-8ace-7963-96f4-cbb5cf28184d`. REVIEW อ่านและรับข้อสรุปตามด้านล่าง; ยังไม่อ้างว่า DEV รับ technical contract ทั้งหมด. รอบนี้ไม่เปลี่ยนภาพ สเปกเดิม หรือ source.

## สิ่งที่คงไว้

ใช้แบบ 47 ภาพและเส้นทาง Home → Explore → Technology detail. ชื่อและโลโก้เครื่องมือต้องเห็นชัด คำอธิบายสั้น และหนึ่งหน้ามีงานหลักชัดเจน. ไม่เพิ่มตัวกรองหรือเมนูที่ยังใช้งานไม่ได้. ไม่มีเหตุให้รื้อแบบระหว่างทำตัวบันทึกข้อมูล S09.

## ประเด็นที่ต้องปิดก่อนเชื่อมหน้า

| ประเด็นที่พบ | ข้อสรุป / ข้อเสนอของ REVIEW | งานที่ต้องพิสูจน์ |
| --- | --- | --- |
| `queries.ts` ยังเป็น legacy preview และปฏิเสธ DB read; `catalog.ts` ยังจัดอันดับ popularity และค้น legacy tags/useCases | ห้ามต่อสองตัวนี้เข้าหน้าใหม่โดยเรียกว่า published reader. ใช้ canonical adapter ใหม่ตาม S10; ไม่แก้ด้วยการ fallback ไป draft | S10: published-only, invalid data/failure ไม่กลายเป็นรายการว่างหรือ fixture |
| ค้นแล้วไม่พบ กับยังไม่มีข้อมูลเผยแพร่ เป็นคนละสถานะ | รับข้อแย้ง DESIGN: ใช้หลักฐานว่ามี public catalog หรือไม่ก็พอ ไม่บังคับนับทั้งหมดถ้า UX ไม่ใช้. จำนวนที่ตรงเงื่อนไขต้องจริง; metadata และ rows ใช้ public/version predicate และ read snapshot เดียวกัน. ถ้ามี total อยู่แล้วไม่ต้องเพิ่ม bool ซ้ำ | S10/S13: catalog empty, catalog exists แต่ matches=0, matches>0 และ error แยกกัน |
| สเปกเสนอ A–Z แบบ natural แต่โค้ดเก่าใช้ locale ของเครื่อง | ให้ S10/S13 เลือก comparator เดียวและ tie-break ด้วย slug. ห้ามเรียงเฉพาะหน้าที่ตัดมาแล้วอ้างเป็นผลทั้งหมด | ทดสอบตัวเลข ชื่อซ้ำ ตัวพิมพ์ และลำดับระหว่าง server/client; การเลือก runtime/collation ยังไม่รับในรอบนี้ |
| canonical จำกัด technologies ต่อ bundle ไว้1000 แต่ไม่ได้จำกัดจำนวนทั้งฐาน | ห้ามใช้เพดานต่อ bundle แทนเพดาน public catalog. S10 ต้องกำหนด query/result bound หรือ pagination ที่ชัดก่อนอ่านทั้งหมด | ไม่มี silent truncation; count/order ตรงกัน; S13 ยังไม่ถือว่าปิดทั้งแพ็กเกจ |
| Role กับ category ไม่ใช่อย่างเดียวกัน | ยืนยันไม่เดา role จาก category. ใช้ eligibleRoles/covers; Data เป็นกลุ่ม Database+ORM ในตัวเลือกเดียว ไม่เพิ่ม enum ฐานข้อมูล | ตัวที่ไม่มี role ยังอยู่ใน All roles; UI กับ URL ให้ผลเดียวกัน |
| typing, query ที่ส่งแล้ว และ URL เป็นคนละ state | คง Enter/Search ตามข้อกำหนดเดิม. ก่อนพัฒนาให้รับกติกา trim/repeats/120 UTF-16/role+group และ draft ที่ค้างก่อนเปลี่ยน filter ร่วมกับ DEV | Clear filters ไม่ล้าง q; invalid input ไม่ค้นค่าที่ตัดเงียบ; filter ไม่เผลอ submit draft |
| Back to results อาจกลายเป็นระบบ history ซับซ้อนเกินจำเป็น | ใช้ browser history กับ same-tab context ขนาดเล็กก่อน. ไม่สร้าง navigation framework ใหม่. จด origin ที่ตรวจว่าเป็น internal list URL | เปิดจากรายการแล้ว Back คืน query/filter/scroll/focus; cold detail ให้ Explore; ห้าม open redirect |
| แหล่งอ้างอิงที่หายอาจทำให้ข้อมูลดูน่าเชื่อถือเกินจริง | คง fact/scope ที่มองเห็นได้และการแยก source-reviewed ออกจากการรับรองการติดตั้ง. สำหรับรอบแรกเสนออ่าน detail+sources เป็นผลเดียว เพื่อลด partial failure states | S10 ต้อง fail closed เมื่อ evidence เสีย; UI retry ไม่แสดง raw DB error. Partial sources load เป็นอนาคตถ้าจำเป็น |
| รูปภาพไม่ยืนยัน keyboard/contrast/จอเล็ก | งาน token/UI ต้องตรวจ browser จริงแยกจากการตรวจภาพ. ใช้ system font ได้โดยต้องตรวจ reflow | 320px, text zoom, keyboard, focus, reduced motion และทั้งสอง theme เมื่อถึง UI gate |

## ลำดับที่ไม่ขวางงานปัจจุบัน

1. S09 ปิดวิธีบันทึกและอัปเดตข้อมูลก่อน ไม่ต้องเปลี่ยน schema เพื่อชื่อโลโก้หรือชื่อ role สำหรับ UI.
2. ก่อน S10 รับ query/result contract ร่วมกับ DEV โดยใช้สเปกเดิมและประเด็นในตาราง ไม่เขียนสัญญาซ้ำหลายฉบับ.
3. หลัง data/query gates จึง dispatch หน้าและ token เป็นงานย่อย พร้อม browser verification. จุดที่ยังเป็น proposal ไม่ถือว่าอนุมัติ implementation จากเอกสารนี้.

## ผลรับข้อเสนอ DESIGN

รับด้านพฤติกรรม: Role/Clear filters ใช้ committed q และเก็บ unsent draft พร้อมข้อความบอก; Clear search ล้างทั้ง draft/committed q เท่านั้น. รับการแก้ข้อเสนอ history เดิมเป็น push เมื่อ explicit Search เปลี่ยน normalized state; ค่าเดิมไม่เพิ่ม entry และ normalization ใช้ replace. เหตุผลคือไม่มี live search จึงไม่เกิด history ทุก keystroke. ต้องตรวจร่วมกับ DEV ใน S13 ก่อน implementation และไม่สร้าง navigation framework ใหม่.

รับขอบเขต detail+sources เป็น logical result เดียว, public source DTO ไม่ส่ง subjects ดิบ, empty search envelope ไม่ใช้การผ่อน authoring validator, citation focus กลับ origin ล่าสุด และ Enter ระหว่าง IME composition ไม่ submit. Fact index เป็น local anchor ได้ ไม่ต้องเพิ่ม authored key ใน DB.

120 UTF-16, registry label+canonical key, duplicate/oversized URL normalization, comparator และ result/query bounds ยังคงรอ S10 technical agreement. ไม่เปลี่ยนสเปกเดิมเงียบ ๆ; ก่อนพัฒนาต้องอัปเดต authoritative contract พร้อมลิงก์ผลรับนี้. DESIGN ส่งรอบเอกสารเสร็จแล้วและพัก; ไม่เปิด UI task.

ไม่มี app/runtime tests ใหม่ในรอบเอกสารนี้. ผล B3 วันที่23ยังเป็นหลักฐานของงาน B3 เท่านั้น. ไม่มี env/DB/Git/deploy actions.
