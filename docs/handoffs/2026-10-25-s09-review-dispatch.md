# S09-A ผลตรวจและงาน B1 — 25 ตุลาคม 2026

REVIEW อ่าน [ข้อเสนอ DEV](2026-10-25-s09-planning.md), mapping กับ schema/canonical source และ [brief](../planning/2026-10-25-s09-next-slice.md). Jirawat อนุญาตให้ประสานงานและทำต่อตามแผนระหว่างพัก. เอกสารนี้รับขั้นวางแผนและเปิดเฉพาะ B1 ในเครื่อง ไม่เปิด B2/B3/C หรือ DB จริง.

## ข้อสรุปจากการทบทวน

- รับการใช้ interactive Client สำหรับ maintenance seed ที่ต้องอ่านแล้วตัดสินใน transaction เดียวกัน; HTTP batch ไม่ผิด แต่การย้าย preconditions ทั้งหมดเข้า SQL เพิ่มความซับซ้อนสำหรับงานนี้. ยังไม่เขียน driver ใน B1.
- รับขอบเขต previous/next/retire ที่อนุมัติชัดเจน ไม่ตีความแถวที่เหมือนกันว่าเราเป็นเจ้าของ และไม่เพิ่ม owner table/framework. No-op ต้องไม่แก้ timestamp หรือ serial IDs.
- รับข้อเสนอ REVIEW ให้ **ปฏิเสธ v0 collision ในรุ่นแรกและเลื่อน automatic promotion**. ยังไม่มี mapping/use case ที่ควรลงทุนระบบย้ายข้อมูลเก่า. การตอบ edge case ในแผนไม่ใช่คำสั่งให้พัฒนาระบบนั้น.
- ตาราง locks/read bounds/JSON reference scans/step position schedule เป็นแนวทางสำหรับตรวจ B2/B3 ต่อ ไม่รับรองว่า implementation ปลอดภัยจากเอกสารเพียงอย่างเดียว. ต้องตั้งชื่อ scope/files และตรวจ independently expected states ก่อน dispatch.
- แก้การแบ่งโมดูลจากข้อเสนอ: codec ที่ใช้ทั้ง writer และ public reader ควรอยู่ `content-rows.ts`; ไม่ใส่ conversion กับ ownership/diff ใน `seed-plan.ts` เดียวกัน. B2 ค่อยเป็น seed-specific plan. นี่ลดความรับผิดชอบปนกัน ไม่ใช่เพิ่ม generic abstraction.

## B1 ที่มอบหมายให้ DEV

Ownership source ใหม่เพียงสองไฟล์:

1. `src/db/content-rows.ts`
2. `src/db/content-rows.test.ts`

ส่งหลักฐานใน `docs/handoffs/2026-10-25-s09b1-content-rows.md` เพิ่มได้อีกหนึ่งไฟล์. REVIEW ดูแล central records. ไม่แก้ schema/SQL/journal/packages/runtime client/queries/CLI/canonical model/validator/projection/test fixture เดิม/UI หรือ config.

### ผลที่ต้องได้

ส่วนแปลง authored reviewed content เป็นแถวข้อมูลแบบชัดเจน และแปลงแถว v1 กลับเป็น canonical ผ่าน helper เดิม. ไม่มี environment, driver, connection, filesystem, SQL execution หรือ package/baseline ownership. ไม่เรียก seed CLI. Runtime import schema/ORM ไม่จำเป็นสำหรับ pure codec; ใช้ type-only ขอบเขตที่มีเหตุผล ไม่ cast arbitrary driver rows ให้เชื่อว่า valid.

ใช้ prepareContentForPersistence/restoreContentFromPersistence และ canonical validation เดิม ไม่เขียน validation ของ domain ซ้ำ. เลือกชื่อ API/types ที่ตรงความหมายและน้อยที่สุด; mapping ใช้ property names ที่ตรงกับ schema และระบุว่าเป็น typed column rows ก่อน SQL adapter ไม่ใช่ raw SQL rows.

ครอบคลุมตาราง content ทั้งหมดและ category support policy: source metadata; parent metadata/review/publication; technology editorial/facts/roles/rating+rubric; relation direction; compatibility ID/pair/conditions/reason→note; selections/positions; path range/steps/key/positions; comparison order. Category labels จะถูกจัดการใน package/writer ภายหลัง ไม่ดึง legacy catalog ทั้งก้อนมาทำ canonical data ใน codec.

NULL กับ omitted optional arrays ต้องกลับได้ต่างจาก `[]`; numeric string ตรวจ exact integer/range ก่อนแปลงเป็น Number; unmeasured NULL กับ measured0 แยกกัน; ISO date ไม่แปลง timezone. ปฏิเสธ non-v1 และ metadata/popularity ที่ไม่สอดคล้องกัน. ไม่ default publication/rating/measurement/facts ขึ้นเอง. Preserve authored array order และ detached copies.

Serial ID/updated_at/legacy-only columns ไม่ใช่ authored content: encoder ไม่สร้าง/reset/ส่ง default เพื่อทับของเดิม. Decoder รับรู้ขอบเขตนี้โดยไม่ปลอม canonical keys; actual retained-ID/sidecar preservation เป็น writer test ใน B2/B3. B1 round trip ไม่ใช้แทนหลักฐาน preservation บนฐานข้อมูล.

### ตรวจรับ

- Literal TEST ONLY fixtures ระบุ expected column values แยกจาก encoder และ expected canonical fields แยกจาก decoder ครบทุกกลุ่ม ไม่ใช้ output ของ implementation เป็น oracle เพียงอย่างเดียว.
- กรณี NULL/omitted/empty, measured0/MAX_SAFE_INTEGER, fractional/unsafe/nonfinite/invalid numeric text, review/version/rubric, positioned orphan/duplicate/key, mutable nested data และ source/compatibility/comparison ที่ S06 ไม่มีต้องมี tests ที่มีความหมาย. Canonical-invalid input ต้อง fail ก่อนมี IO ซึ่ง codec ต้องไม่มีอยู่แล้ว.
- รัน focused codec + canonical persistence/validation suites, typecheck และ lint ของไฟล์ที่เปลี่ยน. Full suite/guarded build ค่อยทำเมื่อมีเหตุจำเป็นหรือก่อนรับช่วงรวม; ไม่ต้อง build ซ้ำเพียงเพราะเพิ่ม pure module ที่ยังไม่เชื่อม runtime.
- รายงาน commands/results จริง รวม failure กับ retry; ไม่อ้าง mock/codec tests เป็น SQL constraint/transaction proof. ส่งงานแล้วพักให้ REVIEW อ่าน source และรันทดสอบอิสระ ก่อน B2.

## หลักฐานรอบ A

DEV ส่งเฉพาะ planning handoff; ไม่มี source implementation ใน A. REVIEW ตรวจฐานเดิมใหม่ด้วย `npm.cmd run test:run -- src/lib/content-persistence.test.ts src/data/content-validation.test.ts`: sandbox ครั้งแรก fail EPERM ตอน rename cache ก่อน test รัน; คำสั่งเดิมที่ผ่าน approval รันสำเร็จ **30 tests / 2 files, exit0** วันที่25. ไม่ใช่ full suite หรือ DB proof. Protected baseline115ไฟล์บันทึกใน local tmp/s09 ก่อน B1; ไม่ใช่ Git snapshot/commit.

## งานออกแบบ

รับเอกสาร readiness ตาม [ผลตรวจ DESIGN](../reviews/2026-10-25-discovery-readiness.md). ยังไม่เปิด UI task และไม่เปลี่ยน query contract เงียบ ๆ. S10 ต้องตกลง bounds/parser/order/result ก่อนพัฒนา; S13 ต้องพิสูจน์ browser interaction. ไม่ขวาง pure codec B1.

ไม่มี private env, actual DB reads/writes, migrate/seed/DDL/DML, grants, production, commit/push/deploy ในรอบนี้. M2/MVP และ S09 ทั้งชุดยังไม่ปิด.
