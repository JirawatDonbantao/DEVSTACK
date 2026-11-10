# DEVSTACK — ข้อตกลงออกแบบกับระบบก่อนเริ่มงานต่อ

19 ตุลาคม 2026. Jirawat ให้เริ่มตามลำดับที่ reviewer ตัดสินใจหลังตรวจชุดภาพ และให้คุยกับผู้ออกแบบโดยตรง. ข้อตกลงนี้รับพฤติกรรมที่พร้อมจาก [designer behavior handoff](../design/2026-10-19-behavior-handoff.md) เป็นฐานส่งงาน ไม่ใช่คำอ้างว่าพัฒนา/ทดสอบแล้ว.

## สิ่งที่ตกลงแล้ว

- ใช้ชุดภาพ47ภาพและแนวสี/ลำดับชื่อ→หน้าที่เป็นฐาน ไม่ออกแบบใหม่ทั้งชุด. เก็บรายละเอียดเมื่อถึง slice ที่ใช้งานจริง.
- UI slice แรกคือ Home → Explore → Technology detail. เส้นทางรายละเอียดคือ `/technologies/[slug]`; About อยู่ footerทุกขนาด.
- ค้นหาเริ่มเรียงชื่อ A–Z ไม่ใช้ popularity เดิมที่ไม่ได้วัด. Query สำเร็จแต่ไม่มีรายการ, หา slug ไม่พบ/ไม่เผยแพร่, และ query ล้มเหลวเป็นคนละสถานะ.
- กลับจากรายละเอียดต้องรักษาคำค้น ตัวกรอง ตำแหน่งรายการ และตัวที่เลือก Compare ตามบริบท. Clear filters ไม่ลบคำค้น/Compare; ปุ่มล้างทั้งหมดต้องบอกขอบเขตจริง.
- Tools เป็น disclosure ที่มีลิงก์ Compare/Builder; มือถือเปิดแล้วปิดกลับหน้าที่เรียก รักษา scroll/focus. เปลี่ยน themeไม่ทิ้งคำตอบหรือเปลี่ยนหน้า. พฤติกรรมนี้ต้องพิสูจน์ใน browserภายหลัง.
- คำถามมี4กลุ่ม, projectต้องเลือกเองไม่มีdefaultลับ, optional defaultsแสดงก่อนส่ง. Back/Editรักษาคำตอบ; loadingไม่ทำให้ข้อมูลหาย. Errorไม่ปลอมเป็น insufficient-data.
- Next.js เลือกครั้งเดียวพร้อมหน้าที่ที่ครอบคลุม; unknownไม่ใช่compatible; optional roleไม่ใช่ช่องที่บังคับกรอก. เงื่อนไขต้องอยู่ใกล้การตัดสินใจ.
- Saved/learningprogressอยู่ในbrowser และ share selectionsอยู่ในURL. ไม่เพิ่มบัญชีผู้ใช้/password/Auth/admin/cloudsync/AI API หรือฐานข้อมูลสำหรับ transient UI state.
- โลโก้เป็นfrontendassetregistryตามslug; provenance/สิทธิ์ตรวจตอนcontent/releasegate. ไม่เพิ่มDBmodelเพื่อเก็บพิกัดปุ่มหรือเลียนแบบภาพ.

## สิ่งที่ต้องล็อกในแพ็กเกจของตัวเอง

เสนอ Explore URL `q`/`role`/optional `group=data`/`sort` ตามhandoff; conceptที่รับคือ categoryกับBuildereligibilityแยกกัน, Data groupรวมdatabase/ormอย่างexplicit, filtersทำงานบนnormalizedinput, A–Zมีtie-breakชื่อ/slug. Exact parser, collation, bounds/history และ capability-label mappingต้องรับร่วมS10/S13ก่อนimplement ไม่กลายเป็นDBenumจากภาพโดยอัตโนมัติ.

Search coreที่อาศัยname/summary/capability labelsเป็นincrementแรกได้ แต่ **ไม่ถือว่าS13หรือsearch/filterทั้งหมดเสร็จ**. Scopeเดิมเรื่องcategory/difficulty/useCaseและsearchในauthoredfieldsที่อนุมัติยังต้องทำเมื่อข้อมูลพร้อม หรือขอเปลี่ยนscopeอย่างชัดเจน. ไม่เติมtags/useCases/license/longdescriptionปลอมจากlegacyเพื่อให้canonicalดูครบ และไม่ลดMVPเงียบ ๆ.

Details/sourcepanel, toolchooser, exactquestion/CompareURLencoding, versionedlocalstoragekeys, expandedlearningsteps และ finalfont/tokenmeasurementsไปล็อกรายslice. ข้อที่ไม่บล็อกschemaไม่ต้องเป็นเหตุหยุดbackendทั้งโครงการ. Public UIไม่ตกกลับdraftfixturesเมื่อDBล้มเหลว; internalpreviewต้อง explicitและแยกจากpublicquery.

## ลำดับที่เริ่มแล้ว

1. Designerส่งbehaviorhandoffของactions/states/preservation เพื่อreview.
2. DeveloperทำS08-B0: schema/migration/recoveryและlegacytransitionproposalจากinstalledcode โดยไม่แก้sourceหรือต่อDB.
3. Reviewerอ่านproposalก่อนกำหนดboundedB1ให้เขียนโค้ดและทดสอบlocal; ไม่ให้schema/historyเปลี่ยนเองจากการมีภาพ.
4. เมื่อผ่านschema/seed/querygates จึงเชื่อมHome/Explore/Detailกับreviewedpublisheddataและทดสอบjourneyจริง. ค่อยต่อCompare/Recommendation/Builder/Learningตามmilestonesเดิม.

รอบนี้ยังไม่มีDBwrites/migration/seed/grants/production/commit/push/deployauthorization. รับข้อตกลงbehaviorไม่แทนSQL/runtime/accessibility/securityproof และไม่ปิดDทั้งหมด.
