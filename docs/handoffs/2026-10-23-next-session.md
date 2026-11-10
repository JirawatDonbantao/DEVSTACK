# รับงานต่อ DEVSTACK — จุดพัก 23 ตุลาคม 2026

เอกสารนี้ช่วยแชตใหม่หรือ AI ตัวอื่นเริ่มต่อได้โดยไม่ต้องอ่านบทสนทนาทั้งหมด. ใช้ [สถานะกลาง](../../tasks/todo.md) และ source ปัจจุบันตรวจซ้ำก่อนลงมือ เพราะเอกสารนี้เป็น snapshot ตามวันที่.

**อัปเดตวันที่25:** รับ S09-A/B1/B2a แล้ว ตาม [ผลรับล่าสุดและจุดต่อ](2026-10-25-s09b2a-review.md); REVIEW362tests/29files, typecheck/lintผ่าน. Codecกับproduction content factoryพร้อม; DEVส่งงานแล้วและพักก่อนB2b. DESIGN ส่ง [readiness](2026-10-25-discovery-readiness.md) และพักแล้ว; [ผลตรวจ REVIEW](../reviews/2026-10-25-discovery-readiness.md) แยกสิ่งที่รับกับ technical decisions ที่รอ S10. ก่อนเริ่มตรวจสถานะ/แชตซ้ำเพื่อไม่ทำทับ. ไม่มี DB/Git/deploy authorization เพิ่ม. เนื้อหาด้านล่างคง snapshotวันที่23; ใช้สถานะกลางและ dispatch ใหม่ก่อน.

## อ่านก่อนเริ่ม

1. [ศูนย์เอกสาร](../README.md) → [รายการงาน](../../tasks/todo.md) → [แผนที่อนุมัติ](../../tasks/plan.md)
2. [ผลตรวจรับ B3](2026-10-23-s08b3-review.md) และ [developer handoff](2026-10-21-s08b3-runner.md) เพื่อดูงานที่รับแล้ว ผลคำสั่ง และข้อจำกัด
3. เมื่อทำ DB: [persistence contract](../contracts/content-persistence-v1.md), [Stack decision contract](../contracts/stack-decision-v1.md), [security checkpoint](../reviews/2026-10-15-security-checkpoint.md), [Neon seed notes](../technical/neon-http-seed-notes.md)
4. เมื่อทำ UI: [ดัชนีออกแบบ](../design/README.md) และสเปกสามหน้าแรกที่ลิงก์ไว้

Workspace คือ `D:\Jirawat\Project\L\DEVSTACK` ไม่ใช่โฟลเดอร์ Portfolio. สื่อสารกับ Jirawat ภาษาไทยที่อ่านง่าย; product copy ภาษาอังกฤษ. อ่าน AGENTS.md และคู่มือ Next ที่ติดตั้งก่อนเขียน source. ตรวจ Git เพื่อรักษางานที่ค้างจากหลายรอบไว้ ไม่ตีความทั้ง diff ว่าเป็นงานของตน.

## จุดพักที่รับแล้ว

B1 ปิดเส้นทางเก่าที่ไม่พร้อม; B2a ทำ schema; B2b ทำ forward SQL/snapshot/journal; B3 ทำตัวรัน migration/CLI พร้อม mock tests. ผู้ตรวจรับเฉพาะขอบเขตในเครื่อง. Latest proof วันที่23: reviewer focused65ผ่าน; ตรวจ output developer full292/lint/typecheck/guarded webpack build13/13ผ่าน. รายละเอียดและข้อจำกัดใช้ผลตรวจรับ ไม่ใช้จำนวน tests แทนความครบของเว็บ.

Migration0001 ยังไม่ได้ apply; canonical seed/public reader และ live DB proof ยังไม่ผ่าน. หน้า feature หลายหน้ายังเป็น preview. ภาพ47ภาพและสเปก Home→Explore→Detail เป็นฐานที่รับแล้ว; ยังไม่ใช่สามหน้าที่เชื่อมข้อมูลจริงหรือหลักฐาน complete Figma. รุ่นแรกไม่มี login/admin/AI API/cloud sync; personal favorites/progressวางไว้ใน browser.

## เริ่มงานถัดไปอย่างไร

งานถัดไปคือ S09 canonical atomic seed. ยังไม่มี dispatch/source ownership ของ S09 ณ จุดพักนี้. เริ่มจากอ่าน seed ที่ปิดไว้, pure persistence projection, schema, canonical validator และ technical note แล้วเสนอขอบเขตเล็กพร้อมไฟล์ที่จะเปลี่ยน วิธี validate-before-write/owned-graph cleanup/version promotion และการทดสอบ. ผู้ตรวจรับขอบเขตและมอบหมายก่อนเขียน source; ไม่ข้ามไป run seed เพราะมี script อยู่แล้ว.

S09 ต้องไม่เปลี่ยนข้อมูล draft เป็น published เอง ไม่ตีความ legacy popularity เป็น measurement และไม่ทำ metadata/แหล่งอ้างอิง/keysหาย. Version FK กับ parent slug PK ทำให้การเลื่อนversionต้องจัด graph/ownershipอย่างชัดเจน ห้ามลบความสัมพันธ์ทั้งระบบเพื่อให้ upsert ผ่าน.

หลัง S09 จึง S10 typed published reader และ S11 ทดสอบฐานข้อมูลจริงตาม gate. UI ช่วงแรกเชื่อม Home→Explore→Detail โดยรักษาคำค้น/ตัวกรอง/ตำแหน่งเมื่อกลับ และแยก no published content/no results/not found/query failure. ไม่ตัด Compare/Builder/Learning หรือ full discovery scope ออกจาก MVP เงียบ ๆ.

## ขอบเขตและปัญหาที่ต้องจำ

- งานถัดไปในเครื่องต้องมี scope และเจ้าของไฟล์; DB connection/application, DDL/DML/grants, production, commit/push/deploy ยังต้องมีคำอนุญาตเฉพาะขั้น. ไม่ใช้การรับ mock tests เป็นสิทธิ์รัน DB จริง
- B3 เทียบ CHECK/index ได้เฉพาะโครงสร้างบางส่วน; ชื่อเดิมแต่เปลี่ยนนิยามอาจผ่านได้. S11 ต้องพิสูจน์ actual definitions/constraints/rollback/concurrency/unknown-COMMIT ก่อนยอมรับ DB จริง
- ใช้ development target ที่ยืนยันใน S07; ไม่เปลี่ยน endpoint/roleเอง. เก็บค่าลับใน private environment ไม่พิมพ์ลงแชต/เอกสาร และไม่ใช้ .env.example เป็นที่เก็บรหัส
- Drizzle Kit มี dotenv side effect แม้ใช้ offline config; B2b มีข้อจำกัดการรัน/guard ที่บันทึกแล้ว. อ่าน handoff ก่อน invoke tool ไม่ generateซ้ำเพียงเพื่อให้ logดูผ่าน
- latest build เป็น guarded webpack result; browser/E2E/Turbopack/online behavior ไม่ได้ผ่านใหม่จาก B3

## ส่งงานและประสานทีม

ผู้ตรวจดูแล tasks/plan.md, tasks/todo.md และดัชนี; ผู้พัฒนาดูแล source ตาม dispatch; ผู้ออกแบบดูแล docs/design และภาพตาม dispatch. งานที่ไม่เห็นด้วยให้แย้งพร้อมหลักฐาน/ผลต่อผู้ใช้ ไม่ตกลงตามกันโดยไม่มีเหตุผล.

Jirawat อนุญาตผู้ประสานงานคุยกับสองแชตแล้ว. ถ้าเครื่องมือของแชตใหม่รองรับ ให้ตรวจ snapshot ก่อนส่งคำสั่งซ้ำ:

- DEV: `01a134bf-0734-7783-bf75-8b2c873ad164`, host local — DEVSTACK — พัฒนารุ่นแรก
- DESIGN: `01a135b9-96c8-7a71-a612-f93332e84136`, host local — ตรวจสอบการออกแบบเว็บและ Figma

ถ้าไม่มีเครื่องมือแชต ให้อ่าน source/เอกสารและรายงานสิ่งที่ตรวจได้; ไม่อ้างว่าได้ส่งงานหรือเห็นความคืบหน้าแชตโดยไม่ได้ตรวจ. เอกสารไม่ทำให้ tool permission หรือคำอนุญาตเฉพาะการกระทำขยายขึ้นเอง.

เมื่อส่งงาน ระบุ changed files, ผลคำสั่งที่รันจริงพร้อมวันที่, ข้อจำกัด และจุดพัก. เมื่อรับแล้วผู้ตรวจอัปเดตสถานะและดัชนี; คงเอกสารเก่าเป็นประวัติและชี้ว่าฉบับใดแทนที่.

## ย้ายแชตหรือย้ายเครื่อง

AGENTS.md, CLAUDE.md, original brief และ tasks/ ถูก Git-ignore ตามการตั้งค่าเดิม. แชตที่ใช้ workspace เดียวกันอ่านได้ แต่ Git clone อย่างเดียวไม่มีไฟล์เหล่านี้. เก็บ/ส่งต่อไฟล์ local เหล่านี้พร้อม workspaceอย่างปลอดภัย; ค่าลับตั้งใหม่ผ่านช่องทาง privateแยกจากเอกสาร. ถ้าขาดแผนที่อนุมัติ ให้กู้แผนก่อนอ้างว่า scopeครบ ไม่สร้างแผนใหม่จากความทรงจำ.
