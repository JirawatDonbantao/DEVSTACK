# DEVSTACK

DEVSTACK เป็นเว็บที่กำลังพัฒนาเพื่อช่วยค้นหาเครื่องมือสร้างเว็บ เข้าใจข้อดีและข้อจำกัด เปรียบเทียบชุดเทคโนโลยี และวางเส้นทางเรียนต่อ. หน้าผลิตภัณฑ์ใช้ภาษาอังกฤษ; เอกสารประสานงานใช้ภาษาไทย.

## ทำอะไรได้แล้ว (v1, อัปเดต 2026-11-14)

เว็บช่วยตอบคำถาม "จะสร้างแบบนี้ ควรใช้เครื่องมืออะไร เพราะอะไร" สำหรับนักศึกษาและมือใหม่ ข้อมูลอยู่ในไฟล์ของโปรเจค ยังไม่เชื่อมฐานข้อมูล

| หน้า | ใช้ทำอะไร |
| --- | --- |
| `/` Home | บอกว่าเว็บนี้สำหรับใคร, การ์ด "Start from what you know" 4 ทางเข้าตามสถานการณ์ของผู้ใช้, แผนภาพส่วนประกอบของเว็บ 4 ส่วน (คลิกแล้วไป Explore ตามหน้าที่) และ comparison ยอดนิยม |
| `/technologies` Explore | ค้นหา, กรองตามหน้าที่ 8 แบบ, เรียง A–Z / Easiest first; สถานะทั้งหมดเก็บใน URL; ปุ่ม + Compare และแถบเทียบลอย |
| `/technologies/[slug]` | 72 หน้า static: หน้าที่, ระดับ, ภาษา, ลิงก์เอกสารทางการ, good fit / trade-off, alternatives, starter stacks ที่ใช้; 12 ตัวที่ตรวจกับเอกสารแล้วมี facts พร้อมแหล่งอ้างอิงและคะแนนพร้อมเหตุผล |
| `/compare?items=a,b,c` | เทียบ 2–3 ตัว แชร์ลิงก์ได้ อธิบายเมื่อเลือกเครื่องมือที่ทำคนละหน้าที่ |
| `/recommend` Help me choose | ตอบ 3 คำถาม (ประเภทโปรเจค, ประสบการณ์, ภาษา) → แนะนำ starter stack 3 ชุดพร้อมเหตุผลและสิ่งที่ไม่ตรง; กติกาเป็นฟังก์ชัน pure ใน `src/lib/stack-recommender.ts` |
| `/stacks`, `/stacks/[slug]` | 6 starter stacks พร้อมเหตุผลของแต่ละเครื่องมือ, สิ่งที่ต้องตัดสินใจก่อนใช้ และ trade-off |
| `/builder` Stack Builder | เลือกเครื่องมือ 6 บทบาท → ตรวจทุกคู่จาก `src/data/compatibility.ts` (~100 คู่): Works / Needs setup / Doesn't fit; คู่ที่ไม่มีข้อมูลบอกว่า "No information yet" ไม่เดา; แชร์ผ่าน URL |
| `/favorites` Saved | บันทึกเครื่องมือและ stack ไว้ใน browser (localStorage ไม่มีบัญชี) ลบได้ และส่งเครื่องมือที่บันทึกไปเทียบได้ |
| `/about` | ผู้ใช้เป้าหมาย, ที่มาของข้อมูล, เทคโนโลยีที่ใช้สร้าง |

ฟีเจอร์ที่ยังไม่ทำ (Learning paths) แสดงหน้า "isn't available yet" และไม่มีลิงก์ในเมนู ขอบเขตและรายการงานอยู่ใน `tasks/v0.1.md` (ไฟล์ในเครื่อง ถูก Git-ignore)

**ผลตรวจล่าสุด 2026-11-14:** lint, typecheck, unit 414 tests, `npm run build` (93 หน้า) และ Playwright 72 tests (desktop + mobile, 375/768/1280 px, มืด/สว่าง, จำลองการแปลภาษาด้วย Google Translate) ผ่านทั้งหมด ยังไม่ได้ deploy

เว็บใช้งานได้แม้เบราว์เซอร์แปลหน้าเป็นภาษาอื่น (`src/app/translation-guard.js`)

### โครงสร้างโค้ดหลักของ v1

- `src/data/catalog.ts` + `src/data/technology-details.ts` — ข้อมูล 72 เครื่องมือ ลิงก์ทางการ และโน้ต good fit / trade-off
- `src/data/samples/` — 12 เครื่องมือที่ตรวจกับเอกสารแล้ว (facts, sources, ratings)
- `src/data/starter-stacks.ts` — 6 starter stacks
- `src/lib/technologies.ts` — ตัวอ่านข้อมูลเดียวที่ทุกหน้าใช้ รวมสามแหล่งข้างบน
- `src/lib/explore-query.ts`, `src/lib/compare-query.ts` — แปลง URL เป็นตัวกรอง/รายการเทียบ พร้อมเทสต์
- `src/app/` — หน้าเว็บ (Server Components); `src/components/compare/` — ปุ่ม + Compare และแถบเทียบ (Client Components)

## เอกสารเดิม

- [รับงานต่อสำหรับแชตใหม่หรือ AI ตัวอื่น](docs/handoffs/2026-10-23-next-session.md) และ [ศูนย์เอกสาร](docs/README.md) — ประวัติงาน S01–S09 (สัญญาข้อมูล, schema, migration แบบ offline) ซึ่งยังใช้กับงานเชื่อมฐานข้อมูลในรุ่นถัดไป

## เปิดในเครื่องบน Windows

```powershell
Set-Location 'D:\Jirawat\Project\L\DEVSTACK'
npm.cmd ci
npm.cmd run dev
```

ใช้ dependencies ที่ติดตั้งอยู่ได้เมื่อไม่ต้องติดตั้งใหม่. เปิด [localhost:3000](http://localhost:3000). Node ที่กำหนดใน package.json คือ >=24 <27.

| คำสั่ง | ใช้ทำอะไร |
| --- | --- |
| `npm.cmd run lint` | ตรวจรูปแบบโค้ด |
| `npm.cmd run typecheck` | ตรวจชนิดข้อมูล |
| `npm.cmd run test:run` | รัน unit tests |
| `npm.cmd run build` | สั่ง production build ตาม script ปัจจุบัน; หลักฐาน B3 ใช้ guarded webpack build แยกตาม handoff |
| `npm.cmd run test:e2e -- --reporter=line` | Browser tests; ดูพอร์ตและอุปกรณ์ใน playwright.config.js |

คำสั่ง DB ต้องยึด dispatch และ gate ของขั้นนั้น. CLI migrate ที่ไม่มี flag ตั้งใจให้แสดงแผนในเครื่อง; `--apply` เชื่อมต่อและเปลี่ยนฐานข้อมูลจริง จึงยังไม่อยู่ในขอบเขตที่รับแล้ว. Seed เดิมปิดไว้รอ S09. เครื่องมือ generate มีข้อจำกัดการโหลด environment ของ CLI ตาม [บันทึก B2b](docs/handoffs/2026-10-21-s08b2b-migration.md); offline config เพียงอย่างเดียวไม่รับรองการแยก environment.

## โครงสร้างและสิ่งที่ต้องรู้ก่อนพัฒนา

- `src/app/`, `src/components/` — หน้าเว็บ เมนู ธีม และองค์ประกอบ UI
- `src/types/`, `src/data/`, `src/lib/` — สัญญาข้อมูล เนื้อหา และกฎหลัก
- `src/db/`, `drizzle/` — การเชื่อมต่อ โครงสร้าง ตัวรัน และประวัติ migration
- `docs/` — ข้อกำหนด ออกแบบ หลักฐาน และบันทึกส่งงาน
- `tasks/` — แผนและสถานะกลางในเครื่อง

ใช้ Next.js/React กับ Neon PostgreSQL/Drizzle. ก่อนแก้ source ให้อ่าน AGENTS.md และคู่มือ Next ที่ติดตั้ง. ค่าลับใช้ private environment ซึ่งถูก ignore; `.env.example` เป็นตัวอย่าง ไม่ใช่ที่เก็บรหัสจริง.

AGENTS.md, CLAUDE.md, brief และ tasks/ ถูก Git-ignore ตามการตั้งค่าเดิม จึงต้องเก็บพร้อม workspace เมื่อย้ายเครื่อง. ถ้า clone แล้วไม่มี tasks ให้เริ่มจากศูนย์เอกสารและผลตรวจล่าสุด พร้อมกู้แผนที่อนุมัติก่อนรับงานต่อ. รอบจัดเอกสารนี้ไม่ได้เปลี่ยนการตั้งค่า Git.
