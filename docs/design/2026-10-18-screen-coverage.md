# DEVSTACK — หน้าที่ต้องมีในชุดออกแบบก่อนพัฒนา

18 ตุลาคม 2026. Jirawat สั่งให้ออกแบบและส่งภาพทุกหน้าก่อน ห้ามพัฒนา. คำสั่งนี้แทนจุดพักในแผนรีเซ็ตที่ให้ส่งเพียงแผน/สองหน้าก่อน: ใช้ Home/Results เป็นจุดเริ่มตรวจระหว่างทำ แล้วทำต่อให้ครบชุดโดยไม่หยุดขออนุมัติกลางทาง. ทั้งชุดเป็นข้อเสนอสำหรับผู้ใช้ตรวจ ยังไม่ใช่ design acceptance หรือ working app.

## บัญชีหน้าหลัก

ทุกแถวมี desktop 1280px และ mobile 375px แยกกัน. ชื่อไฟล์และขนาดภาพจริงให้ designer ลง manifest ใน mockups-v2/; บัญชีนี้เป็นเกณฑ์ตรวจความครบ ไม่ใช่หลักฐานว่าภาพสร้างแล้ว.

| หน้า | สิ่งที่ผู้ใช้ต้องเห็นก่อน | ทางไปต่อ/ข้อจำกัดที่ต้องปรากฏ |
| --- | --- | --- |
| Home | ประโยชน์สั้น ปุ่มช่วยเลือก ภาพชุดเครื่องมือพร้อมชื่อ/บทบาท | Explore และทางเข้าฟีเจอร์รองไม่แย่ง hero |
| Explore | ค้นหา/กรอง รายการเครื่องมือพร้อมโลโก้ ชื่อ หน้าที่ | Detail, Compare; แสดงจำนวนจริงของตัวอย่าง ไม่อ้าง 72 published |
| Technology detail | ชื่อ/หน้าที่ เหมาะกับอะไร ข้อแลกเปลี่ยน | Compare/เลือกบทบาทไป Builder, official reading; ไม่มี popularity ที่วัดไม่ได้ |
| Stack examples | ชุดตัวอย่างที่มีจริง พร้อมเครื่องมือ/สถาปัตยกรรมสั้น | Stack detail; ไม่แต่งชุดเพิ่มให้เต็ม grid |
| Stack detail | เครื่องมือ หน้าที่ เหตุผลและเงื่อนไขของชุด | Open Builder; learning เฉพาะ relatedPathSlugs จริง |
| Compare | เปรียบเทียบ 2–3 ตัวตามงาน/บทบาทเดียวกัน | Add/remove/at limit; ไม่มี universal winner หรือคะแนนรวมปลอม |
| Questions | เริ่มจากชนิดโปรเจกต์ พร้อมแสดงความคืบหน้า | 4 กลุ่ม project/experience/priorities/language; Back/Skip/default/effective summary ใน state sheet |
| Results | ชื่อชุด เหตุผลหลัก โลโก้/ชื่อ/หน้าที่ | เงื่อนไขติด Customize, Edit รอง; sample ไม่อ้างคำนวณจากคำตอบหรือมี match score จริง |
| Builder | ชุดที่กำลังจัด/role coverage และการเปลี่ยนตัวเลือก | 8 roles ไม่ใช่ 8 ช่องบังคับ; integrated tool ครั้งเดียว, unknown/incompatible/partial/share |
| Learning paths | ผลที่จะเรียนและ prerequisites ของ path ตัวอย่าง | ไป path detail; ไม่เติม 8 paths ที่ยังไม่มีเนื้อหาที่รับ |
| Path detail | outcome, ขั้นตอน meaningful, progress ที่เก็บในเครื่อง | actual 8 steps/official resources, resume/reset/storage failure |
| Saved | เครื่องมือ/ชุดที่บันทึกใน browser | Remove/empty/storage notice; ไม่อ้างบัญชีหรือ cloud sync |
| About / How we assess | เว็บช่วยอะไร วิธีประเมินและขอบเขตหลักฐาน | แยก authored judgment/unknown/วัดจริง, local-data limits; ไม่ทำหน้าอ่านหลักเป็น hero marketing |
| Not found | หาไม่เจอและทางกลับที่ชัด | กลับ Explore/Home, ไม่เปลี่ยนเป็น query-error หรือ insufficient-data |

14 หน้าหลัก × 2 ขนาด = 28 ภาพหลัก. เพิ่ม menu และ supporting state boards แยก ไม่ใช้แทนหน้าหลักที่ขาด.

## ภาพประกอบสถานะ

- Menu มือถือ: navigation ชุดเดียวกับ desktop, Compare/Builder เข้าตรงได้, Saved/Theme; focus/back มี annotation นอกหน้าผู้ใช้.
- Questions: ตัวอย่างกลุ่มที่ 2–4, no preference/skip, back/edit และสรุปค่าที่ใช้จริง; ไม่อ้าง state persistence ใช้งานแล้วจากรูป.
- Explore/Compare: loading, query error+Retry, no matches+clear, 0/1/2/3 selections และ at limit. รูปแบบไม่ต้องเท่ากับ functional UI ที่ยังไม่ได้สร้าง.
- Results: 1–3 ตามจำนวนจริง, insufficient reviewed information, query failure แยกกัน. ไม่เติม fake results/score/เหตุผลจาก engine.
- Builder/share: empty/partial, needs configuration, unknown/incompatible ที่มีคำอธิบาย, replace role, malformed restore เก็บ valid remainder, copy failure/manual fallback.
- Saved/Learning: empty, storage unavailable/corrupt, progress/reset confirmation. ข้อความต้องไม่อ้างบันทึกสำเร็จเมื่อไม่สำเร็จ.
- ชื่อยาว/ภาพโลโก้หาย/focus และ light-mode Home/Explore เป็นภาพประกอบ. ไม่ถือว่า static design ทดสอบ keyboard/zoom/runtime ผ่าน.

## ข้อมูลและภาพ

ใช้ reviewed unpublished samples ใน src/data/samples/ เท่านั้นเมื่อแสดงตัวอย่าง facts/stacks/path. ชื่อเครื่องมือและบทบาทต้องอยู่ด้วยกัน. ป้าย Internal example · unpublished อยู่กับภาพที่จับแยกได้; notes เรื่อง engine/route/quota อยู่ใน handoff ไม่ซ้ำเป็นย่อหน้าบนหน้าเว็บ. ไม่มี login/admin/AI API ในแบบ.

ผลส่งมอบ: ภาพ PNG รายหน้า, ภาพรวมอ่านชื่อหน้าได้, manifest อ้างไฟล์จริง/ขนาด/theme, review index Markdown, source แก้ไขได้และลิงก์ Figma เมื่อทำได้จริง. หากใช้ SVG/PNG ให้ระบุตรง ๆ ว่าไม่ใช่ Figma layers หรือ browser screenshots.

## ขอบเขต

Designer เป็นเจ้าของ docs/design/mockups-v2/ และ handoff รอบนี้. Reviewer ดูแลบัญชีนี้และแผน/checklistกลาง. ห้ามแก้ app/src/public/DB/env/deps/runtime tokens, รัน migration/seed หรือ commit/push/deploy. Static drawing source ที่ผลิตภาพไม่ใช่การอนุญาตให้สร้างเว็บ HTML/JS หรือเริ่มพัฒนา feature.
