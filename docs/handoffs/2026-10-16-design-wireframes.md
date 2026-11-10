# Design wireframes 01 — ส่งตรวจโครงร่าง

เริ่ม 2026-10-16; ตรวจ/ส่งมอบ 2026-10-17 (Asia/Bangkok). ชื่อไฟล์คงวันที่เริ่มตาม assignment. สถานะ: **HTML fallback พร้อมตรวจ; Figma หลังแก้ยังไม่ผ่าน visual confirmation**. ยังไม่เลือก A/B หรือปิด D05–D08.

## เปิดผลส่งมอบ

- [HTML ที่เปิดได้โดยไม่รัน server](../design/wireframes/index.html)
- [Editable Figma / board](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-275)
- [Home mobile preview](../design/wireframes/preview-homeM.png), [Results mobile preview](../design/wireframes/preview-resultsM.png)
- [Home desktop preview](../design/wireframes/preview-homeD.png), [Results desktop preview](../design/wireframes/preview-resultsD.png)
- [Recovery preview](../design/wireframes/preview-restoreM.png), [Insufficient-data preview](../design/wireframes/preview-emptyM.png)
- [IA / route-state map และข้อจำกัดครบ](../design/wireframes/README.md), [screen/node manifest](../design/wireframes/manifest.json), [HTML check output](../design/wireframes/preview-check.json)

ภาพ preview ข้างต้นมาจาก HTML แยกต่างหาก **ไม่ใช่ export ของ Figma หลังแก้**.

## ขอบเขตที่ส่ง

10 editable Figma frames: Home, Questions, Results specimen, insufficient-data, Builder, restore issues, Menu ที่ 375px; Home/Results ที่ 1280px; IA/wireflow board ที่ 1800px. มี 40 Figma navigation reactions แต่หลาย supporting actions ไป wireflow board ไม่ใช่หน้าฟีเจอร์เสร็จแล้ว. ไม่มี product design system/tokens ใหม่; ใช้ Simple Design System neutral button instances และ editable text/Auto Layout.

IA ครบสาม entry journeys ในระดับแผนผัง พร้อม route presence/proposed mapping, navigation parity และ error/recovery rules. รายละเอียดใน README. Explore/Detail/Compare ยังเป็น wireflow supplement.

ภาพร่างใช้ reviewed internal samples จาก `src/data/samples/stacks-and-path.ts` และ contracts ปัจจุบัน. ทุก example มี unpublished/internal label. Results ไม่ใส่คะแนนหรืออ้าง engine-generated reasons. Next.js แสดงหนึ่ง selection กับ derived backend. React/Python แยก backend language และไม่เติม persistence/hosting. กรณี restore เป็น synthetic issue specimen ไม่ใช่ runtime proof.

## หลักฐาน Figma และปัญหาที่ต้องคงไว้

1. Initial screenshot batch เปิดดูครบ 10 frames พบ headline/summary ทับกัน โดยเฉพาะ Home, Questions, Results, insufficient-data และ Restore.
2. แก้ด้วย `fix-layout-figma.js` สำเร็จ: text vertical sizing เป็น HUG และลดน้ำหนัก secondary buttons. Tool คืน mutated IDs และ structural checks; ทุก frame มี vertical sibling overlaps = [].
3. ขนาดหลังแก้ที่ tool รายงาน: Home M 375×1053; Questions M 375×1245; Results M 375×1770; empty M 375×929; Builder M 375×1562; restore M 375×1288; menu M 375×924; Home D 1280×636; Results D 1280×1094; board 1800×1025.
4. Export batch หลังแก้ถูกปฏิเสธด้วย **“You've reached the Figma MCP tool call limit on the Starter plan.”** whoami ยืนยัน Starter. จึงไม่มี screenshot หลังแก้และไม่อ้างว่า Figma ไม่มี text overlap/clipping จากภาพ.
5. ไม่ลองช่องทางอื่นเพื่อเลี่ยง quota หรือ upgrade. ใช้ HTML fallback ตาม scope ที่ได้รับ.
6. PNG เดิมย้ายเข้า [figma-before-fix](../design/wireframes/figma-before-fix/) ชัดเจนแล้ว เป็น evidence ก่อนแก้ ห้ามใช้เป็น final. `preview-*.png` เท่านั้นเป็นภาพ HTML ชุดตรวจแล้ว.

Figma ใช้ Inter ตาม source CSS; HTML ใช้ Arial ที่มีในเครื่อง. เนื้อหา/โครงหลักเหมือนกัน แต่ไม่อ้าง pixel match หรือ HTML validation แทน Figma validation.

## HTML verification ที่ทำจริง

ใช้ Playwright ที่ติดตั้งใน repo อยู่แล้วเปิด local HTML; ไม่ติดตั้ง deps ไม่รัน Next หรือ DB.
- Capture batch 10 screens ที่ widths 375/1280/1800; horizontal overflow = [] ทุกหน้า; page errors = [].
- เปิดดูทั้ง 10 PNG แล้ว: ไม่พบข้อความทับ/ถูกตัดในภาพรอบนี้. Body flow ขยายตามข้อความได้; ปุ่มหลัก/รองแยกกัน.
- กด Home → Questions → Results → Builder → กลับ Results → Edit กลับ Questions ผ่าน.
- กด insufficient-data → supporting board → restore issues ผ่าน.
- ฟอร์มเป็น static sample; การเห็นค่าเดิมไม่ใช่หลักฐาน form-state persistence. Copy ปิดไว้ใน HTML; ไม่อ้าง clipboard success.
- Impeccable detector หนึ่งรอบพบ warning ฟอนต์ Arial ทั่วไป; รับไว้เพราะเป็นโครง low fidelity ที่ยังไม่เลือก brand font.

ไม่มี production tests/build ซ้ำ เพราะไม่มี application change. ไม่มี user research, keyboard/screen-reader หรือเต็ม responsive/theme certification.

## สถานะงาน

| งาน | สถานะที่ควรบันทึก |
| --- | --- |
| D01 | ยังไม่ครบ; reuse baseline 4 ภาพเดิม ไม่อ้าง audit รอบใหม่ครบ |
| D03 | ใช้ contracts/reviewed samples ที่ตรวจรับแล้วเป็น input; ไม่ตีความ legacy draft เป็น published |
| D04 | IA + route/state map + 3 entry journeys ส่งตรวจรอบแรก; prerequisite D01 และ acceptance ยังไม่ปิด |
| D05 | Results/Builder/restore/insufficient-data ร่างแรก; role chooser/replacement, copy-failure, unknown states และ walkthrough ครบยังค้าง |
| D06 | Explore/Detail/Compare เป็น wireflow เท่านั้น ยังไม่ใช่ full screen set |
| D07 | Home + four-group question layout; option/edit/skip/back dynamic behavior ยังค้าง |
| D08 | ยังไม่เลือก A/B; หลัง structure review ทำ concept comparison Home/Results พร้อม supporting wireframes ตาม proposal |
| D09–D17 | ไม่เริ่ม/ไม่ปิดจากผลงานรอบนี้ |

## สิ่งที่ reviewer ต้องตรวจและงานค้าง

ตรวจว่า hierarchy ช่วยเข้าใจบทบาท/ข้อจำกัด, ทางกลับแก้และ navigation ตรง proposal, ตัวอย่างไม่ถูกเข้าใจเป็น engine output. บันทึกคำทักท้วงก่อนขยายร่าง. งานถัดไปคือเติม interactions/states ที่ยังค้างและ Figma post-fix visual confirmation เมื่อ quota พร้อม ไม่ขยาย high fidelity/สีในรอบนี้.

Modified scope เฉพาะ `docs/design/wireframes/`, handoff นี้ และ `docs/design/todo.md`. ไม่แตะ src/app, shared UI/tokens, DB/env/deps, central records, commit/push/deploy. พักที่จุดส่งตรวจรอบแรกให้ reviewer รับช่วง.

