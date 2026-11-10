# เอกสารออกแบบ DEVSTACK

[กลับศูนย์เอกสาร](../README.md) · สถานะ 25 ตุลาคม 2026

รับ [DESIGN readiness](../handoffs/2026-10-25-discovery-readiness.md) และบันทึก [REVIEW decisions](../reviews/2026-10-25-discovery-readiness.md) แล้ว. ใช้ประกอบสเปกสามหน้าแรก; query technical agreement ยังรอ S10. ไม่ใช่การเปลี่ยนภาพหรือเริ่ม UI implementation.

## ใช้ชุดไหนพัฒนาต่อ

1. [สเปก Home → Explore → Detail](2026-10-21-discovery-implementation-spec.md) — ข้อความจริง field mapping, การค้นหา สถานะผิดพลาด และการกลับหน้ารายการ
2. [ชุดภาพหลัก 47 ภาพ](mockups-v2/README.md) — แนวภาพที่ผู้ใช้รับเป็นฐาน; มี desktop/mobile และ supporting states
3. [PDF รวมภาพ](mockups-v2/DEVSTACK-design-preview.pdf) — เปิดดูภาพรวมต่อเนื่อง
4. [ข้อตกลงออกแบบกับระบบ](../handoffs/2026-10-19-design-system-alignment.md) และ [ผลส่งสเปก/ข้อแก้](../handoffs/2026-10-21-discovery-design.md) — ขอบเขตที่รับและประเด็นที่ต้องตกลงก่อน implementation

การค้นหารอบแรกใช้ Enter/Search. Home ใช้ Explore เป็นปุ่มหลักระหว่างที่ระบบแนะนำยังไม่พร้อม. Query/filter/count contract และ token/browser checks ยังต้องตรวจในงานของตน; ยังไม่ใช่ UI ที่พัฒนาเสร็จ.

ภาพ v2 เป็น static artifacts; ชุดล่าสุดไม่ได้อยู่ใน Figma เนื่องจากข้อจำกัด quota ที่บันทึกไว้. [reviewer-draft](mockups-v2/reviewer-draft/README.md) เป็นร่างสำรอง แยกจากชุดหลัก. ดู [ผลตรวจชุดภาพ](../handoffs/2026-10-19-design-preview-review.md) เมื่อต้องตรวจขอบเขตหลักฐาน.

## วางแผนและประวัติ

- [Design checklist D01–D17](todo.md), [แผนออกแบบ](plan.md) — บัญชีงานตามแผนเดิม; ยึดสถานะล่าสุดใน checklist กลางร่วมด้วย ไม่ติ๊กครบจากการมีภาพอย่างเดียว
- [บัญชีหน้าหลัก](2026-10-18-screen-coverage.md), [behavior handoff](2026-10-19-behavior-handoff.md) — ครอบคลุมหน้าและพฤติกรรมที่ตั้งใจทำ
- [Wireframe รอบแรก](wireframes/README.md), [visual reset](2026-10-17-visual-reset.md), [consultation](2026-10-16-design-consultation.md), [discovery](discovery.md) — ประวัติการศึกษา ไม่ใช่ชุดภาพปัจจุบัน

อ่าน [tasks/todo.md](../../tasks/todo.md) ก่อนเริ่มงานใหม่ เพื่อทราบ scope/ownership และ gate ที่ยังค้าง.
