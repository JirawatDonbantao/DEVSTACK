# DEVSTACK — Atomic seed กับ Neon HTTP

วันที่ 2026-10-14 · Reviewer research สำหรับ S09/M2 · **ยังไม่ใช่ implementation หรือ database proof**

**สถานะติดตามวันที่25:** ใช้บทวิจัยนี้เป็นเหตุผลย้อนหลัง ไม่ใช่ข้อบังคับเลือก HTTP batch. [S09-A proposal](../handoffs/2026-10-25-s09-planning.md) ตรวจ installed driver อีกครั้งและเสนอ interactive Client เพราะต้องอ่าน/ตัดสินภายใน transaction; [REVIEW รับแนวทางและเปิดเฉพาะ pure codec B1](../handoffs/2026-10-25-s09-review-dispatch.md). ยังไม่พัฒนา seed driver หรือเปลี่ยน runtime HTTP client ใน B1 และไม่มี actual DB proof เพิ่ม.

## สิ่งที่ตรวจพบ

โปรเจกต์ใช้ Drizzle 0.45.2 adapter `drizzle-orm/neon-http` กับ Neon serverless driver 1.1.0. ใน installed `node_modules/drizzle-orm/neon-http/session.js` พบว่า callback `transaction()` โยนข้อผิดพลาด unsupported แต่ `batch()` เตรียม queries แล้วเรียก Neon client `transaction(builtQueries, queryConfig)`. `driver.js` ส่ง db.batch ไปที่ session.batch

[Neon driver docs](https://neon.com/docs/serverless/serverless-driver) รองรับหลาย queries ใน non-interactive HTTP transaction; interactive/session transaction ต้องใช้คนละ connection mode. จึงไม่ควรแก้ current seed โดยครอบหลาย awaits ด้วย db.transaction แล้วสมมติว่า adapterนี้รองรับ

## แนวทางให้ผู้พัฒนาประเมินเมื่อถึง S09

1. Validate และ normalize authored dataset ก่อนสร้าง query batch; รายการผิดต้องไม่เริ่มเขียน
2. เตรียม dependency-ordered statements ทั้งชุดก่อนส่ง: seed-owned removal/update, parents, children, relations และ paths ตาม schema จริง
3. ประเมิน db.batch กับ query builders ที่ installed version รองรับ; งานที่ต้องอ่านผล statement ก่อนสร้างคำสั่งถัดไปต้องเปลี่ยนวิธีเตรียมข้อมูลหรือเสนอ bounded alternativeก่อน ไม่สลับ driverเงียบ ๆ
4. จำกัดการลบตาม seed ownership policy ไม่ลบข้อมูลของ environmentอื่นหรือข้อมูลที่ไม่อยู่ในขอบเขต
5. Fresh development DB tests ต้องพิสูจน์ seed twice, changed seed cleanup, constraint violation กลางbatchที่ rollbackทั้งชุด และ stable path/step IDs
6. ตรวจ result mapping กับ parameters และ batch size จริง ไม่ใช้การมี API เป็นหลักฐานว่าทั้ง data pipeline atomicแล้ว

ยังไม่รัน SQL, ไม่สร้าง Neon resource, ไม่เปลี่ยน schema/seed/client และไม่มี connection stringในเอกสารนี้. ก่อนรันต้องยืนยัน development targetตามแผน

## References และขอบเขต

- [Neon serverless driver — transaction modes](https://neon.com/docs/serverless/serverless-driver)
- Installed source: `node_modules/drizzle-orm/neon-http/session.js:117` (batch), `:151` (callback transaction); `driver.js:65` (batch forwarding)
- [Drizzle batch documentation](https://orm.drizzle.team/docs/batch-api): web extraction ในวันที่ตรวจคืนหน้า shell ไม่คืนเนื้อหา API จึงยึด installed codeประกอบNeon primary docs ไม่อ้างว่าหน้านี้พิสูจน์behaviorแล้ว
- [Neon connection selection](https://neon.com/docs/connect/connect-from-any-app): เลือก branch/database/roleในConnect modal; connection stringเก็บในlocal environment ไม่แปะในแชตหรือ logs
