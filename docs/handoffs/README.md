# เอกสารส่งงานและผลตรวจ

[กลับศูนย์เอกสาร](../README.md) · อัปเดต 25 ตุลาคม 2026

## เริ่มจากผลตรวจล่าสุด

- [ผลตรวจวันที่25และจุดรับต่อ](2026-10-25-s09b2a-review.md), [DEV B2a handoff](2026-10-25-s09b2a-seed-content.md) — รับcodec+production candidate; REVIEW362tests/typecheck/lintผ่าน. ยังไม่เปิดB2b/DB
- [รับงานต่อสำหรับแชตใหม่ / AI ตัวอื่น](2026-10-23-next-session.md) — ลำดับอ่าน source ที่เกี่ยวข้อง ownership ข้อจำกัด และขั้นเริ่มงานถัดไป

- [B3 reviewer acceptance](2026-10-23-s08b3-review.md) — รับตัวรัน/CLIในเครื่อง; reviewer65tests และหลักฐาน developer292/lint/typecheck/guarded webpack build ผ่าน ยังไม่รับ DB จริง
- [B3 developer handoff](2026-10-21-s08b3-runner.md) — รายละเอียดโค้ด ผลคำสั่ง ความล้มเหลวที่แก้แล้ว และข้อจำกัด; ส่งตรวจเสร็จวันที่23แม้ชื่อไฟล์เริ่มวันที่21
- [สเปกสามหน้าแรก](../design/2026-10-21-discovery-implementation-spec.md), [ผลส่งงานออกแบบ](2026-10-21-discovery-design.md) — ฐานสำหรับ UI ที่จะพัฒนาต่อ
- [S09-A ผลตรวจและ B1 dispatch](2026-10-25-s09-review-dispatch.md) — รับแผนแล้ว เปิด pure codec สองไฟล์; ยังไม่เปิด DB/writer/CLI
- [S09-B1 reviewer acceptance / B2a dispatch](2026-10-25-s09b1-review.md), [DEV handoff](2026-10-25-s09b1-content-rows.md) — REVIEW95focused/357full/typecheck/filelintผ่าน; เปิด production content factory เท่านั้น
- [Discovery readiness และผลตรวจ](2026-10-25-discovery-readiness.md), [REVIEW decisions](../reviews/2026-10-25-discovery-readiness.md) — ข้อเสนอด้าน query/results/history ที่ต้องใช้ก่อน S10/S13
- [สถานะและงานถัดไป](../../tasks/todo.md) — ใช้สถานะกลางก่อนเริ่ม ไม่ตีความข้อเสนอว่าเป็น implementation ที่เสร็จ
- [การจัดเอกสารรอบนี้](2026-10-23-documentation-organization.md) — รายการที่จัดใหม่และผลตรวจลิงก์

## วิธีใช้หลักฐาน

Developer handoff คือผลที่ผู้พัฒนาส่ง; reviewer acceptance คือขอบเขตที่ตรวจรับแล้ว. Dispatch ระบุงานที่มอบหมาย ไม่ใช่งานเสร็จ. Progress เป็นจุดตรวจระหว่างทำ และอาจถูกผลรับงานภายหลังแทนที่. อ่านวันที่ในเนื้อหาประกอบชื่อไฟล์.

ผลเก่าเก็บตามวันที่เพื่อย้อนเหตุผล. จุดพักเก่าหรือข้อความว่า pending ในฉบับก่อนหน้าไม่แทนสถานะกลางปัจจุบัน. การรับงานในเครื่องไม่ใช่สิทธิ์ให้ apply DB หรือเผยแพร่.

## เอกสารทั้งหมด เรียงวันที่ในชื่อไฟล์

| วันที่ในชื่อไฟล์ | เอกสาร |
| --- | --- |
| 2026-10-25 | [S09-B2a review / จุดรับต่อ — REVIEW](2026-10-25-s09b2a-review.md) |
| 2026-10-25 | [S09-B2a seed candidate — DEV](2026-10-25-s09b2a-seed-content.md) |
| 2026-10-25 | [S09-B1 review / B2a dispatch — REVIEW](2026-10-25-s09b1-review.md) |
| 2026-10-25 | [S09-B1 content rows — DEV](2026-10-25-s09b1-content-rows.md) |
| 2026-10-25 | [S09-A proposal — DEV](2026-10-25-s09-planning.md) |
| 2026-10-25 | [S09-A review / B1 dispatch — REVIEW](2026-10-25-s09-review-dispatch.md) |
| 2026-10-25 | [Discovery readiness — DESIGN](2026-10-25-discovery-readiness.md) |
| 2026-10-23 | [S08-B3 reviewer acceptance — 2026-10-23](2026-10-23-s08b3-review.md) |
| 2026-10-23 | [B3 reviewer progress — 2026-10-23](2026-10-23-s08b3-review-progress.md) |
| 2026-10-23 | [รับงานต่อ DEVSTACK — จุดพัก 23 ตุลาคม 2026](2026-10-23-next-session.md) |
| 2026-10-23 | [จัดเอกสารและสถานะโครงการ — 23 ตุลาคม 2026](2026-10-23-documentation-organization.md) |
| 2026-10-21 | [S08-B3 — Interactive migration runner handoff](2026-10-21-s08b3-runner.md) |
| 2026-10-21 | [S08-B2b reviewer acceptance / B3 dispatch — 2026-10-21](2026-10-21-s08b2b-review.md) |
| 2026-10-21 | [S08-B2b — Offline forward migration artifacts](2026-10-21-s08b2b-migration.md) |
| 2026-10-21 | [S08-B2b dispatch — 2026-10-21](2026-10-21-s08b2b-dispatch.md) |
| 2026-10-21 | [S08-B2a — Local reviewed schema handoff](2026-10-21-s08b2a-schema.md) |
| 2026-10-21 | [S08-B2a reviewer checkpoint — 2026-10-21](2026-10-21-s08b2a-review.md) |
| 2026-10-21 | [Approved parallel dispatch — 2026-10-21](2026-10-21-parallel-dispatch.md) |
| 2026-10-21 | [DESIGN handoff — discovery increment](2026-10-21-discovery-design.md) |
| 2026-10-20 | [S08-B1 reviewer acceptance — 2026-10-20](2026-10-20-s08b1-review.md) |
| 2026-10-20 | [DEVSTACK — S08-B1 admission guards ส่งตรวจ](2026-10-20-s08b1-admission.md) |
| 2026-10-20 | [S08-B0 review and B1 dispatch — 2026-10-20](2026-10-20-s08b0-review.md) |
| 2026-10-19 | [DEVSTACK — S08-B0 planning handoff](2026-10-19-s08b-planning.md) |
| 2026-10-19 | [DEVSTACK — ข้อตกลงออกแบบกับระบบก่อนเริ่มงานต่อ](2026-10-19-design-system-alignment.md) |
| 2026-10-19 | [DEVSTACK — ส่งภาพออกแบบครบหน้าหลักให้ Jirawat ตรวจ](2026-10-19-design-preview-review.md) |
| 2026-10-18 | [DEVSTACK — ตรวจสาเหตุความรกและปรับแผนออกแบบ](2026-10-18-design-reset-review.md) |
| 2026-10-18 | [Complete page-family design mockups — 2026-10-18](2026-10-18-complete-design-mockups.md) |
| 2026-10-17 | [DEVSTACK — ตรวจภาพร่างรอบแรก](2026-10-17-design-wireframes-review.md) |
| 2026-10-16 | [DEVSTACK — รับ S08-A และพักก่อน S08-B](2026-10-16-s08a-review.md) |
| 2026-10-16 | [DEVSTACK — S08-A developer closeout](2026-10-16-s08a-developer-closeout.md) |
| 2026-10-16 | [Design wireframes 01 — ส่งตรวจโครงร่าง](2026-10-16-design-wireframes.md) |
| 2026-10-15 | [DEVSTACK — Reviewer รับ S07 และส่งต่อ S08-A](2026-10-15-s07-review.md) |
| 2026-10-15 | [DEVSTACK — S07 environment และ development readiness ส่งตรวจ](2026-10-15-s07-environment.md) |
| 2026-10-15 | [DEVSTACK — Reviewer รับ S06 / M1](2026-10-15-s06-review.md) |
| 2026-10-15 | [DEVSTACK — S06 verified content samples ส่งตรวจ](2026-10-15-s06-content.md) |
| 2026-10-15 | [Neon development — local environment checkpoint](2026-10-15-neon-local-setup.md) |
| 2026-10-15 | [DEVSTACK — Reviewer รับ S03–S05 และส่งต่อ S06](2026-10-15-m1-review.md) |
| 2026-10-14 | [DEVSTACK — รับแผนกลางและเริ่มแพ็กเกจ M0](2026-10-14-plan-adoption.md) |
| 2026-10-14 | [DEVSTACK — S03–S05 / M1 contracts ส่งตรวจ](2026-10-14-m1-contracts.md) |
| 2026-10-14 | [DEVSTACK — Reviewer acceptance M0](2026-10-14-m0-review.md) |
| 2026-10-14 | [DEVSTACK — S01–S02 / M0 dependency handoff](2026-10-14-m0-dependencies.md) |
| 2026-10-14 | [DEVSTACK — Foundation UI checkpoint](2026-10-14-foundation-checkpoint.md) |
| 2026-10-04 | [DEVSTACK — Claude handoff](2026-10-04-claude.md) |
| 2026-10-03 | [DEVSTACK — Claude handoff](2026-10-03-claude.md) |

## เมื่อเพิ่มเอกสารส่งงาน

ใช้ชื่อ YYYY-MM-DD-topic.md ระบุสถานะ ขอบเขต ผลที่รันจริง ข้อจำกัด และจุดพัก โดยไม่มีค่าลับ. เพิ่มฉบับใหม่ในตารางตามวันที่; เมื่อรับงานแล้วปรับทางลัดด้านบนและสถานะกลาง แทนการต่อรายการอีกชุดท้ายไฟล์.

