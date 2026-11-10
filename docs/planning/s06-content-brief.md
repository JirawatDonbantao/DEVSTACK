# S06 — ชุดข้อมูลจริงสำหรับตรวจระบบและออกแบบ

วันที่ 2026-10-15. เอกสารประกอบ dispatch ตาม `tasks/plan.md` และ `tasks/todo.md`; ไม่ใช่ checklist กลางฉบับใหม่. เริ่ม implementation หลัง reviewer รับ S03–S05 เท่านั้น

## ผลงานที่ต้องส่ง

- ชุดตัวอย่างประมาณ 8–12 technologies; เพิ่มเฉพาะเมื่อ relations ของตัวอย่างจำเป็นต้องใช้ พร้อมเหตุผล ไม่เริ่มเปลี่ยนทั้ง 72 draft records
- Stack examples 3 แบบ: Next.js integrated full-stack, React + Python/FastAPI backend แยก และ Python API. เลือก framework ครั้งเดียว; hosting เป็นตัวเลือกที่ต้องมีหลักฐานรองรับสภาพ deployment ที่อ้างจริง
- Learning path 1 เส้นทาง มี 6–10 ขั้นที่มีเป้าหมายและแหล่งอ่านจริง; ใช้ stable authored keys เตรียมให้ S08/S26 โดยไม่ migrate DB
- Provenance และผล validator/tests ที่ reviewer ตรวจซ้ำได้ พร้อม handoff และรายการข้อเท็จจริงที่ยังยืนยันไม่ได้

ตัวเลือกเริ่มต้นที่ครอบคลุมตัวอย่างได้ใน 12 รายการคือ JavaScript, TypeScript, Python, React, Next.js, FastAPI, PostgreSQL, Drizzle, SQLAlchemy, Vercel, Vitest และ Tailwind CSS. ผู้พัฒนาเลือกปรับตามหลักฐานได้ ไม่บังคับเพิ่ม testing/UI/deployment ให้ทุก stack และไม่เดาว่าแพลตฟอร์มรองรับ backend ทุกชนิด

## หลักฐานและสถานะข้อมูล

1. ใช้ official documentation/repository ของเทคโนโลยี และเปิดอ่านหน้าที่รองรับ claim จริง บันทึก URL, วันที่ตรวจ, ขอบเขตเวอร์ชัน/การใช้งาน และ claim ที่หน้านั้นสนับสนุน. URL ตอบสำเร็จเพียงอย่างเดียวไม่พิสูจน์เนื้อหา
2. แยก factual claims ออกจาก editorial judgments. Scores 1–5 ต้องมี rationale ของแต่ละ metric ตาม rubric เดียวกัน; ห้ามอ้างว่า docs ยืนยันคะแนนหรือเป็น benchmark. ห้ามใช้ difficulty สร้างคะแนนทั้งแถวโดยอัตโนมัติ
3. ค่า popularity เดิมไม่มีหลักฐานวัด จึงห้ามนำตัวเลขตัวอย่างไปอ้างเป็นสถิติ. ระบุสถานะ/วิธีใช้ที่ตรงข้อเท็จจริงในชุดตัวอย่าง และแจ้ง reviewer หากต้องปรับ contract ก่อนใช้จริง
4. สถานะ editorial review และสถานะเผยแพร่ต้องชัด. Draft catalog เดิมไม่กลายเป็น verified/published เพราะผ่าน structural validator. ชุดตัวอย่างที่ตรวจแล้วก็ยังไม่ใช่หลักฐานว่าทั้ง catalog พร้อมเผยแพร่
5. Evidence refs ของ compatibility ต้อง resolve ไปบันทึกหลักฐานจริงในชุดนี้; synthetic fixture IDs ใน S05 ใช้เฉพาะ tests. ตรวจคู่สำคัญตาม contract เช่น implementation-language, frontend-backend และ ORM-database/backend ตาม selections ที่มี. `unknown` ต้องคงเป็น unknown เมื่อหลักฐานไม่พอ
6. Relations และ resources ของ stack/path ที่ส่งมอบต้องอ้าง item ที่มีจริงในชุดตัวอย่าง หรือเพิ่ม dependency ที่ตรวจแล้ว. ไม่ใส่ลิงก์ placeholder/generated slug domains และไม่แต่ง facts เพื่อเติมช่อง

## ขอบเขตไฟล์และการตรวจ

ผู้พัฒนารับผิดชอบ sample data/provenance module, validators และ focused tests ที่จำเป็น รวมถึงเอกสาร contract/handoff. แยกจาก draft catalog เดิมได้เพื่อไม่ให้หน้า scaffold เปลี่ยนตัวเลขหรือแสดงข้อมูลที่ยังไม่พร้อม. หากต้องแก้ domain ให้เล็กและอธิบายเหตุผล ไม่ขยาย generic CMS หรือระบบจัดการ editorial

ทำเป็นสองช่วงตรวจได้: metadata/rubric + technologies ก่อน แล้ว stack/path/relations. แยกเมื่อเกินประมาณ 5 ไฟล์หรือมากกว่าหนึ่ง subsystem. ใช้ tests ตรวจโครงสร้าง, refs, required metadata, role coverage, stable keys และการแยก draft; ไม่เขียน tests ที่อ้างว่าข้อความถูกต้องเพียงเพราะมี URL

ไม่แก้ app/routes/components/design, recommendation algorithm, DB/schema/query/seed, dependencies หรือ task checklist กลางใน S06. ไม่ commit/push/deploy. ส่งรายงานจำนวนรายการที่ตรวจจริง, แหล่งอ้างอิง, ข้อจำกัด และคำสั่งที่รันจริง แล้วพัก review ก่อน S07. Neon ยังไม่มี development target ที่ยืนยันแล้ว

Jirawat เป็นผู้ส่งชุดข้อมูล/ข้อกำหนดให้แชตออกแบบ ผู้ตรวจและผู้พัฒนาไม่ส่งข้อความหาแชตออกแบบเอง
