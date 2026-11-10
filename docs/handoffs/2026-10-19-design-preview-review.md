# DEVSTACK — ส่งภาพออกแบบครบหน้าหลักให้ Jirawat ตรวจ

19 ตุลาคม 2026 (Asia/Bangkok). ทำตามคำสั่งให้ออกแบบก่อนและห้ามพัฒนา. ประสานแชตออกแบบเดิม ตรวจภาพ ส่ง feedback เรื่องโลโก้และเมนู Tools แล้วรับชุด PNG/SVG เพื่อให้ผู้ใช้ตรวจ ไม่ใช่อนุมัติ implementation.

## ของที่เปิดดูได้

- [PDF รวมภาพทั้งหมด](../design/mockups-v2/DEVSTACK-design-preview.pdf): 48 หน้า ได้แก่สารบัญหนึ่งหน้าและภาพออกแบบ 47 ภาพ.
- [ดัชนีเปิดภาพรายหน้า](../design/mockups-v2/README.md).
- [ภาพรวมคอมพิวเตอร์](../design/mockups-v2/overview-desktop-viewport-crops.png) และ [มือถือ](../design/mockups-v2/overview-mobile-viewport-crops.png): ตัดเฉพาะ viewport แรกเพื่อดูภาพรวม ไม่ใช้แทน full-page ที่มีใน index/PDF.
- [Designer handoff](2026-10-18-complete-design-mockups.md), [manifest](../design/mockups-v2/manifest.json), [QA](../design/mockups-v2/qa-report.json), [การตรวจและจัดเล่มโดย reviewer](../design/mockups-v2/reviewer-package-check.json).

ครบ 14 กลุ่มหน้า: Home, Explore, Technology detail, Stack examples, Stack detail, Compare, Questions, Results, Builder, Learning paths, Path detail, Saved, About และ Not found. ภาพหลัก 28 ภาพคือหนึ่ง Desktop1280 และ Mobile375 ต่อกลุ่ม; เพิ่มอีก19ภาพสำหรับคำถามครบ4กลุ่ม, Compare3ตัว, tool rows, menu, recovery states และ light Home/Explore.

## ผลการคุยและปรับ

Home เริ่มด้วยประโยชน์และ Help me choose มีภาพ React/FastAPI อธิบายหน้าที่. Results นำด้วยชื่อชุดและเหตุผลสั้น ตามด้วยเครื่องมือ; เงื่อนไขสำคัญติดกับ Customize. Mobile Compare แสดงค่าของทุกตัวภายใต้เกณฑ์เดียวกันโดยไม่บังคับจำคอลัมน์ที่เลื่อนพ้นจอ. แยกหน้าที่ของ Tailwind ที่เป็นส่วนเสริม ไม่อ้างว่าเป็นตัวแทน React/Next.js.

Reviewer เปิดภาพแล้วพบว่ารอบแรกยังใช้ generic role icons เป็นส่วนใหญ่ จึงให้เปลี่ยนเป็นโลโก้จริงครบ12เครื่องมือพร้อมชื่อ/บทบาท. Reviewer ดาวน์โหลดไฟล์จาก Simple Icons ผ่านคำสั่งที่ได้รับอนุญาตพร้อม source/hash ใน assets/sources.json; designer ใช้ไฟล์ใน workspace แทน. ไม่มีการอ้างว่าโลโก้ทุกไฟล์มีสิทธิ์แบบเดียวกันหรือผ่านข้อกำหนดเครื่องหมายการค้าสำหรับ release แล้ว. Tools มี Compare/Build ระบุใน index และ mobile menu; desktop dropdown ยังเป็น design annotation ไม่ใช่ interaction ที่ทดสอบแล้ว.

ใช้สีดำอมน้ำเงิน/ฟ้า/น้ำเงิน/ขาวเป็นข้อเสนอ พร้อมม่วงเฉพาะป้าย unpublished. ยังไม่เลือก final visual system/tokens แทนผู้ใช้. ชุดข้อมูลเป็น unpublished samples12tools/3stacks/1path ไม่ใช่ published catalog หรือ engine output. ไม่มี fake fit scores; Next.js อยู่ครั้งเดียวใน selected-tools list และคงหน้าที่ server ตาม contract.

## หลักฐานตรวจจริงและขอบเขต

Designer ตรวจ47ภาพผ่าน12full-pagecontact sheets พร้อมภาพหลักรายภาพ แล้วแก้รวมและยืนยันตัวแทนตาม QA. Reviewer เปิดตรวจ Home Desktop/Mobile, Results Mobile, Compare3Mobile, Explore Light และ sheets/overview ที่ระบุระหว่างรอบ feedback. หลังโลโก้แก้แล้ว reviewer เปิด Home Desktop, Results Mobile, Explore Light และ Mobile viewport overview ซ้ำเพื่อยืนยันสิ่งที่สั่งแก้. ไม่อ้างว่าเปิด final47ภาพทีละไฟล์ทั้งหมดหรือเป็น usability research.

`reviewer-export-book.cjs` รัน exit0: primary28 + supporting19 =47, ทุก PNG/SVG มีไฟล์จริง, PNG dimensions ตรง manifest, recorded textBoundsOverflow ไม่มีรายการ. PDFมี48หน้า ขนาดประมาณ2.9MB. `pdfinfo` อ่านได้; `pdftoppm` render หน้า1/2/17 exit0 แล้วเปิดภาพ cover/HomeDesktop/ResultsMobile ตรวจแล้ว. Poppler พิมพ์ warning เรื่อง fallback fonts Symbol/ArialUnicode ซึ่งไม่ได้ใช้ในเนื้อหาที่เปิดตรวจ; ไม่พบตัวอักษรหายหรือรูปผิดในสามหน้าที่ตรวจ ไม่อ้างว่า render PDFครบ48หน้า.

เทียบ SHA-256 กับ `tmp/design-v2-source-baseline.json`: ไฟล์ app/source/DB/public/dependency/config ทั้ง105ไฟล์คงเดิม ไม่มีเพิ่มความสามารถในแอปจากรอบนี้. `git diff --check` exit0 แต่ working tree มีงานเก่าค้างอยู่ ไม่อ้าง clean Git หรือทำ commit. ไม่มี build/test runtime ใหม่เพราะไม่ได้เปลี่ยนแอป. ไม่เชื่อม DB หรืออ่านแสดง credentials.

## ข้อจำกัดและจุดพัก

Figma อ่านไฟล์เดิมได้แต่คำสั่งเตรียมงานถัดไปติด Starter quota จึงใช้ PNG/SVG ตามทางเลือกที่ Jirawat อนุญาต. ห้ามนำ Figma เดิมมาอ้างว่ามี redesign นี้. แชตออกแบบเคยติด usage แล้วกลับมาทำต่อ; reviewer มี draft สำรองระหว่างนั้น เก็บแยกใน mockups-v2/reviewer-draft/ และไม่รวมกับชุดหลักใน manifest/index/PDF. Draft นั้นไม่ใช่ทางเลือกให้พัฒนาต่อโดยอัตโนมัติ.

Independent finish-review agent เริ่มอ่านแล้วติด usage limit ไม่มี verdict จึงไม่อ้าง independent pass. งานส่งมอบนี้ผ่านการตรวจภาพ/sourceโดยผู้ประสานกับผู้ออกแบบเดิมเท่านั้น.

ครบหน้าหลักไม่เท่ากับครบทุก expanded panel/theme/interaction substate. SVGเป็นต้นฉบับ vector/text ไม่ใช่ Figma components/Auto Layout; ไม่มี working controls, keyboard/screen reader proof, browser behavior, copy/storage/engine integration หรือ user acceptance. Light mode มีตัวอย่าง Home/Explore ไม่ใช่ครบทุกหน้า.

**จุดพัก: ให้ Jirawat เปิดดูภาพและวิจารณ์ก่อนพัฒนา.** Designer ส่งงานและพัก; developer ยังพัก S08-A ก่อน S08-B. ไม่ปิด D01–D17 หรือ engineering milestonesจากจำนวนภาพ ไม่อนุญาต app/DB/commit/push/deploy จากการส่งงานนี้.
