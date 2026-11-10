# DEVSTACK — S08-A developer closeout

วันที่ 2026-10-16 (Asia/Bangkok). ปิดเอกสารที่ค้างหลัง developer turn หยุดด้วย usage limit. **Reviewer รับ S08-A แล้ว** ตาม [consolidated acceptance](2026-10-16-s08a-review.md); เอกสารนั้นยังเป็นจุดรับงานล่าสุด. ฉบับนี้เสริมหลักฐานและขอบเขตของฝั่งพัฒนา ไม่เริ่ม S08-B หรือเปลี่ยนสถานะแผนกลาง.

## ผลงานและขอบเขต

ส่งมอบ canonical reviewed-content contracts, shared validation และ pure persistence projection ตาม [S08 brief](../planning/s08-schema-brief.md), [S07 acceptance](2026-10-15-s07-review.md) และ [content/persistence mapping](../contracts/content-persistence-v1.md). Mapping ระบุข้อมูลที่ต้องรักษาและแนวทาง legacy transition; ยังไม่ใช่ schema ที่ apply หรือทดสอบกับฐานข้อมูลแล้ว.

- Unknown popularity เก็บเป็น null พร้อม unmeasured context. Measured v1 เป็น nonnegative safe integer count พร้อม basis/date/evidence; zero ต่างจาก unknown. Numeric storage/range checks เป็นข้อเสนอสำหรับ B ไม่ใช่ DB guarantee ที่ผ่านแล้ว.
- Source-reviewed แยกจาก publication; ตัวอย่างยัง unpublished. ไม่เติม metadata, authored keys หรือ measurement ให้ legacy drafts เพื่อทำให้ผ่าน validation.
- รักษา sources, claim scope/date, rubric, score rationales, roles/capabilities และ compatibility context ผ่าน JSON round-trip. Comparison/relations ที่เพิ่มใน tests เป็น synthetic fixtures ไม่ใช่การเพิ่ม editorial records ที่จะเผยแพร่.
- Authored learning-step key แยกจาก position; การเปลี่ยนชื่อและลำดับไม่เปลี่ยน identity.
- Prepare/restore คืน detached copies. แก้ SEC-DATA-02 ด้วย regression ก่อนแก้และ structuredClone ทั้งสอง boundary; tests ตรวจ mutation isolation ทั้งสองทิศทาง. Caller ยังแก้ snapshot ได้ จึงต้อง validate actual payload ทันทีก่อน atomic write ใน S09.

Source delta ของ S08-A มี 11 ไฟล์ แบ่งทำเป็นช่วงตาม ownership ที่ประกาศไว้:

| กลุ่ม | ไฟล์ |
| --- | --- |
| Canonical types + S06 aliases (5) | `src/types/content.ts`; `src/data/samples/{sources,technologies,compatibility,stacks-and-path}.ts` |
| Shared validation + wrapper + tests/fixture (4) | `src/data/content-validation.ts`; `src/data/samples/validation.ts`; `src/data/content-validation.test.ts`; `src/test/fixtures/reviewed-content.ts` |
| Pure persistence + tests (2) | `src/lib/content-persistence.ts`; `src/lib/content-persistence.test.ts` |

Static S06 exported data ทั้ง 4 sections ไม่เปลี่ยน. Legacy `domain.ts`, schema, migrations, seed/query consumers, app/UI, design, dependencies และ private environment ไม่ได้แก้ใน S08-A. Working tree มีงานรอบก่อนค้างอยู่ จึงไม่ถือ diff ทั้งหมดจาก initial commit เป็น delta รอบนี้.

## หลักฐานตรวจ

ผลรันวันที่ 2026-10-15 หลัง source fix; วันที่ 16 ปิดเอกสารและตรวจขอบเขต ไม่อ้างว่ารัน source checks ใหม่เพราะเปลี่ยนวัน.

| คำสั่ง / ขอบเขต | ผล |
| --- | --- |
| Focused canonical validation, persistence และ S06 tests | exit0; 4 files /52 tests |
| `npm.cmd run test:run` | exit0; 22 files /179 tests เริ่ม20:24:47; reviewer รันอิสระผ่าน179เช่นกัน |
| `npm.cmd run typecheck` | exit0 |
| `npm.cmd run lint` | exit0 |
| `node tmp/s07/build-check.cjs` → `npm.cmd run build` | exit0; compiled/completed=true, loadedLocalEnvironment=true, prerenderFailure=false, missingRelations=[]; ไม่พิมพ์ credentials |

Tests ครอบคลุม missing/unknown/poisoned fields, malformed nested data, unsafe URLs, collection/text bounds, bad refs, publication dependencies, popularity precision/context, orphan/duplicate/negative positions และ mutation isolation. Regression ของ mutation issue เห็น 2 failures ก่อนแก้แล้วผ่าน; intermediate failures ระหว่าง implementation แก้ครบ ไม่มีการ skip เพื่อให้ผลผ่าน. Build scratch wrapper มี Node DEP0190 warning จาก fixed-command shell invocation ตามข้อจำกัดที่ reviewer บันทึก; ไม่ใช่ build failure.

ไม่มี UI change จึงไม่รัน browser/E2E ใหม่. ผล50เคสของรอบ S06 เป็นประวัติ ไม่ใช่หลักฐาน DB journey รอบนี้. ไม่รัน SQL/readiness, migrate/generate/seed, DDL/DML หรือ grants; pure tests ไม่พิสูจน์ DB constraints, rollback หรือ query filtering.

ตรวจ snapshot75 protected files วันที่16: 72ไฟล์คงเดิม อีก3ไฟล์คือ `CLAUDE.md`, `tasks/plan.md`, `tasks/todo.md` เป็น reviewer-owned updates ที่บันทึก acceptance/security gates; ฝั่งพัฒนาไม่ได้แก้หรือ revert. Sample data hashes4sectionsคงเดิม. ไม่มี staged changes, commit, push หรือ deploy. เอกสาร mapping/closeout/index เป็นการแก้ที่เหลือในรอบปิดงานนี้.

## จุดพัก

พักที่ **S08-A accepted** ก่อน S08-B. อ่าน mapping และ [security checkpoint](../reviews/2026-10-15-security-checkpoint.md) ก่อนเสนอ schema/migration strategy และ ownership ของ B. หากต้องเปลี่ยน legacy seed/query เพื่อรองรับ types ต้องประกาศ delta ก่อน; seed เก่าต้อง fail ก่อน write แรกจนมี canonical atomic writer ไม่แต่ง default เพื่อซ่อนข้อมูลหาย.

SEC-DB-02 ยังเปิด: installed Neon HTTP migrator ไม่มี transaction ครอบ migration statements/journal. ต้องเสนอ atomic/recovery strategy ก่อน apply และพิสูจน์ failure/schema/journal ใน S11. Least-privilege runtime, HTTP/CSP hardening, server-only query/failure semantics และ development dependency advisories ยังคง gates ตาม reviewer; การรับ pure contracts ไม่ปิดประเด็นเหล่านี้. S08 ทั้งแพ็กเกจและ M2 ยังไม่เสร็จ.
