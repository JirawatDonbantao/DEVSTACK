# DEVSTACK — ตรวจภาพร่างรอบแรก

**อัปเดต 18 ตุลาคม:** Jirawat ไม่รับความรก/ข้อความมากและลำดับสายตาของภาพร่างนี้. ให้ใช้ [คำวิจารณ์และแผนใหม่](2026-10-18-design-reset-review.md) ก่อนรับงานต่อ. ข้อรับร่างด้านล่างเป็นประวัติการตรวจ artifact เท่านั้น ไม่ใช่ UX approval หรืออนุญาตขยายแบบเดิม. ผล bounds/links เดิมยังคงตามขอบเขตที่รายงาน.

วันที่17ตุลาคม2026 (Asia/Bangkok). ตรวจ [designer handoff](2026-10-16-design-wireframes.md), HTML source/verification script, manifest/README, actual command output และเปิดภาพHTMLล่าสุดครบ10ส่วน. **รับเป็นภาพร่างเริ่มต้นที่ให้Jirawatดูโครงสร้างได้; ไม่รับรองFigmaหลังแก้หรือปิดD04–D08ทั้งงาน.** ยังไม่เลือกA/B/high fidelity และdeveloperยังพักก่อนS08-B

## ผลที่เปิดดูได้

- [Home desktop](../design/wireframes/preview-homeD.png), [Home mobile](../design/wireframes/preview-homeM.png)
- [Results desktop](../design/wireframes/preview-resultsD.png), [Results mobile](../design/wireframes/preview-resultsM.png)
- [Questions](../design/wireframes/preview-questionsM.png), [Builder](../design/wireframes/preview-builderM.png)
- [Insufficient data](../design/wireframes/preview-emptyM.png), [Restore issues](../design/wireframes/preview-restoreM.png), [Menu](../design/wireframes/preview-menuM.png), [Wireflow board](../design/wireframes/preview-flow.png)
- [HTML preview](../design/wireframes/index.html), [manifest](../design/wireframes/manifest.json), [editable Figma draft](https://www.figma.com/design/npZ517gbUdY8LvTVzFGGLn?node-id=2-275)

ภาพpreviewทั้งหมดมาจากHTMLแยก ไม่ใช่Figmaexport. Figmaยังเป็นdraftรอตรวจภาพหลังแก้; ห้ามนำภาพก่อนแก้ในfigma-before-fixมาใช้แสดงเป็นfinal

## สิ่งที่ตรวจพบและขอบเขตการรับ

- Homeอธิบายstackและมีทางเข้าช่วยเลือก/ค้นหาแยกกัน. Exampleบอกหน้าที่ReactกับPythonAPIและสิ่งที่ยังไม่เลือก. ไม่อ้างว่าตัวอย่างเป็นpublishedหรือผลคำนวณ
- Resultsให้เหตุผล/เงื่อนไขก่อนcustomize แสดงNext.jsครั้งเดียวและbackendcoverageที่อนุมานจากcontract. ไม่มีคะแนน/เหตุผลที่แสร้งว่าengineคำนวณจากคำตอบแล้ว
- Mobile/desktopHTMLภาพล่าสุดไม่มีข้อความทับหรือตัดใน10ภาพที่reviewerเปิดดู; contrast/typeยังเป็นwireframeกลาง ไม่ใช่brandที่เลือก. เมนูdesktopบางส่วนเป็นข้อความและsupportinglinksไปflowboard ยังไม่ใช่fullinteractiveprototype
- Insufficient-dataอธิบายว่าเป็นช่องว่างข้อมูล ไม่ตัดสินว่าโปรเจกต์ทำไม่ได้. Restoreแสดงตัวเลือกที่ถูกทิ้งและvalidremainder ไม่แทนtoolเงียบๆ. Copydisabledชัดเจน ไม่อ้างclipboardสำเร็จ
- โครงหน้าคำถามแสดงdefaultsและคำตอบตัวอย่าง; ไม่มีformeditingจริง. การกลับมาเจอค่าเดิมในภาพไม่ใช่proofของstatepersistence. Fullrolechooser/replacement/compareview/skip/back/focusยังค้างตามhandoff

## หลักฐานและข้อจำกัด

Designerรัน `node docs/design/wireframes/verify-preview.cjs` วันที่17 exit0 โดยใช้Playwrightที่ติดตั้งอยู่: captures10, horizontalOverflow=[]ทุกส่วน, page errors=[], links Home→Questions→Results→Builder→Results→Questions และempty→board→restoreผ่าน. Reviewerอ่านactualtooloutputกับpreview-check.jsonและsourceที่กดลิงก์จริง ไม่อ้างว่ารันทดสอบนี้เอง

Root CUAเปิดfile://เพื่อทดลองอิสระถูกbrowserURLpolicyปฏิเสธเพราะรองรับเฉพาะHTTP/HTTPS จึงหยุดวิธีนั้น ไม่เปลี่ยนเป็นlocalserver/browserอื่น/terminalbrowserเพื่อเลี่ยงการปฏิเสธ. ใช้read-onlysource/ภาพในเครื่องกับหลักฐานdesignerแทน. Rootจึงไม่ได้ยืนยันinteractiveflowอิสระและไม่อ้างbrowser/accessibilitypassของตน

RootเปิดภาพFigmaก่อนแก้พบheadlines/summaryทับกันและส่งfeedback. Designerแก้HUG/secondarybuttons มีstructuralreportแล้ว แต่get_screenshotถูกStarterMCPquotaปฏิเสธทั้งdesignerและroot จึงยังไม่มีpost-fixvisualconfirmation. WF-01ยังเปิดสำหรับFigma; ไม่ซื้อplan/เปลี่ยนช่องทางเพื่อเลี่ยงquota. HTMLfallbackเป็นผลส่งมอบที่อนุญาตและตรวจภาพได้ ไม่ใช้แทนหลักฐานว่าFigmaผ่าน

Reviewer `git diff --check` ผ่าน. Protectedbaseline75filesมี4changes: CLAUDE.md/tasks/plan.md/tasks/todo.mdที่rootดูแล และdocs/design/todo.mdที่designerได้รับownership. อีก71ไฟล์คงเดิมตามbaseline รวมapp/UI/DB/config/dependenciesที่ครอบคลุม. ไม่มีDB/env/commit/push/deployในรอบนี้; ไม่รันproduction179unit/build/E2Eซ้ำสำหรับartifactร่างที่ไม่แก้app. นี่เป็นheuristic/artifactreview ไม่ใช่usabilityกับคนจริง

## งานที่ต้องทำต่อก่อนconcept comparison

1. เติมภาพ/interactionของการแก้คำตอบ4กลุ่ม, skip/defaultsummary และbackที่รักษาค่าที่แก้จริงในprototype
2. เติมrolechooser/replacementกับcoverage/unknown/incompatible, sharefailureและmenureturn/focus. ข้อความภายในสำหรับผู้ตรวจแยกจากproductcopyเมื่อทำconcept
3. เติมExplore→Detail→Compare2–3ตัวบนมือถือ/คอมพิวเตอร์ ใช้role/contextจริงและไม่ให้มีwinnerที่เดาจากคะแนนรวม
4. ตรวจFigmaหลังแก้เมื่อquotaพร้อม; ระหว่างนั้นทำisolatedHTMLร่างต่อได้ในขอบเขตที่มอบหมาย โดยรักษาว่าไม่ใช่Figmafinal
5. เมื่อโครงสร้างหลักพอเปรียบเทียบ จึงทำA/BHome/Resultsด้วยcontent/scenarioเดียวกัน พร้อมsupportingframesตามแผน. ยังไม่ล็อกtokens/highfidelityหรือย้ายเข้าappจากจุดรับภาพร่างนี้

จุดพักรอบนี้: ให้Jirawatดูภาพร่างที่มีแล้วและรายงานความพร้อมตามขอบเขต ไม่เรียกเว็บเสร็จหรือFigmaผ่านทั้งชุด. Designerturnจบและidle; ไม่มีdispatchใหม่จากการบันทึกรับร่างนี้
