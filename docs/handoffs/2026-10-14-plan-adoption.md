# DEVSTACK — รับแผนกลางและเริ่มแพ็กเกจ M0

วันที่ 2026-10-14 · เจ้าของ: reviewer · สถานะ: รับแผนแล้ว; S01–S02 รอผลตรวจ developer

## คำอนุมัติ

Jirawat อ่านข้อเสนอและตอบในแชตผู้ตรวจ: “โอเค ฉันโอเค ได้ไปทำ ให้เสร็จ และรายงานว่าเป็นยังไง”. จึงนำแผนมาใช้งานและ dispatch S01–S02 ตามแพ็กเกจแรกที่ระบุไว้ ไม่ตีความเป็นคำอนุญาต Git/production deployment/การแก้ Figma แทนอีกแชต

## แผนที่มีผล

- `tasks/plan.md`: แผนกลาง M0–M9, contracts และขอบเขตบทบาท
- `tasks/todo.md`: live checklist เดียว มี S01–S34 packages และเลขงานเดิม 1–52
- `docs/planning/plan.md`, `todo.md`: archived proposals ชี้ไฟล์ใช้งานจริง
- `docs/planning/archive/2026-10-14-before-adoption-{plan,todo}.md`: snapshot แผน/checklist ก่อนรวม เก็บข้อความต้นฉบับและ paths ตามตำแหน่งเดิม
- `docs/planning/design-handoff.md`: brief ที่ Jirawat เป็นผู้ส่งให้นักออกแบบเอง
- `docs/reviews/2026-10-14-project-review.md`: independent review snapshot

ผู้ตรวจอัปเดต README/CLAUDE ให้ไม่ส่งกลับไป Task 5 และเป็นเจ้าของการแก้สถานะใน central checklist. Developer เป็นเจ้าของ package files/lockfile/dependency config และ handoff ผลงาน. AGENTS.md managed Next rules คงเดิม

## Baseline

Branch `main`, HEAD `fab628c` Initial commit; มี changes เดิมที่ยังไม่ commit. UI Foundation reviewer independently verified: lint/typecheck, 12 files/33 unit tests, production build และ 50 production Chromium/Pixel 7 E2E ผ่านวันที่ 2026-10-14. เก็บเป็น baseline ไม่ใช่หลักฐานหลังอัปเดต dependencies

วันที่ตรวจ audit พบ 17 affected package entries ทั้งหมด; production 3 (Next critical, sharp high, source-map-js high). Audit registry advisory label ไม่เท่ากับพิสูจน์ exploit ใน source; triage reachability/versions และอัปเดตอย่างมีขอบเขต. ไม่มี dev DATABASE_URL ที่ยืนยันแล้ว

## คำสั่งงานแรก

S01: ยืนยัน baseline/ownership และ pointers ที่ผู้ตรวจรวมไว้; รายงานความไม่ตรงกันหากพบโดยไม่แก้ tasks/plan.md/tasks/todo.md เอง. ตรวจ README/CLAUDE และ update version/results เฉพาะส่วนที่ผล dependency remediation ทำให้เปลี่ยน

S02: อ่าน installed Next docs และ official changelogs/advisories; triage runtime/dev packages; อัปเดต patched compatible versions ทีละชุดที่มีเหตุผลและ review lockfile. ไม่ใช้ forced bulk fix หรือ downgrade เครื่องมือเพื่อให้ audit เงียบ. Run audit/lint/typecheck/unit/build/production E2E หลัง final changes; list residual advisories พร้อมเหตุผล/next action ไม่อ้าง audit clean ถ้ายังมี

จบ S01–S02 ให้ส่ง handoff ใน docs/handoffs พร้อม changed files, versions, audit before/after, tests/results, residual issues และข้อจำกัด แล้วพักให้ reviewer. ไม่เริ่ม M1/DB/feature, ไม่แก้ design scope และไม่ commit/push/deploy. ผู้ตรวจจะรับงานและส่งแพ็กเกจถัดไปตามแผนที่อนุมัติ
