# DEVSTACK — Visual reset หลังตรวจร่างรอบแรก

รับ feedback วันที่ 2026-10-17; สรุปวันที่ 2026-10-18 (Asia/Bangkok). ไฟล์คงวันที่เริ่มตาม assignment.

**ข้อเสนอ:** หยุดขยายร่างเดิมและหยุดแผน A/B ชั่วคราว เปลี่ยนจุดตั้งต้นเป็น “เห็นเครื่องมือ → เข้าใจหน้าที่ → รู้ว่าจะเลือกต่ออย่างไร” แล้วตรวจเฉพาะ Home, Results และ tool card ก่อนขยายหน้าอื่น รอบนี้เขียนแผนเท่านั้น ไม่มีการแก้ HTML/Figma/UI หรือเรียก Figma เพิ่ม.

## หลักฐานและขอบเขตคำวิจารณ์

อ่าน AGENTS.md, [HTML source](wireframes/index.html), [บันทึก wireframe](wireframes/README.md) และ reviewed stack samples. เปิดตรวจภาพจริง [Home 375](wireframes/preview-homeM.png), [Home 1280](wireframes/preview-homeD.png), [Results 375](wireframes/preview-resultsM.png). ภาพทั้งหมดมาจาก HTML fallback ไม่ใช่ภาพ Figma หลังแก้.

เป็นการตรวจภาพ/source โดยผู้ออกแบบร่างเดิม ไม่ใช่ independent audit, eye-tracking หรือผลทดสอบผู้ใช้. Feedback ว่า “ข้อความมาก รก ไม่มีจุดนำสายตา” มาจาก Jirawat ผ่าน reviewer; การวิเคราะห์สาเหตุและข้อเสนอด้านล่างเป็น judgment ของผู้ออกแบบ. ผลตรวจ overflow/navigation ก่อนหน้าไม่ใช่หลักฐานว่าการออกแบบดีหรือเข้าใจง่าย.

ข้อจำกัด Figma หลังแก้ยังคงเดิม: มี structural check แต่ภาพยืนยันติด Starter MCP quota. รอบนี้ไม่เรียกใช้หรือพยายามเลี่ยง quota.

## 1. รากปัญหา 5 ข้อ และความรับผิดชอบของเรา

| ปัญหา | สิ่งที่เห็นในร่าง/source | ความผิดพลาดของเรา / สิ่งที่จะเปลี่ยน |
| --- | --- | --- |
| เอาเอกสารระบบมาวางเป็นหน้าจอ | กล่อง Internal sample, pending engine, prototype limitations และคำอธิบาย contract ปรากฏในพื้นที่หลัก; note() และ coverage() ถูกเรียกซ้ำหลายหน้า | ผมให้ความครบของข้อกำหนดนำประสบการณ์ผู้ใช้ ต้องแยกข้อจำกัดที่มีผลต่อการเลือกออกจากบันทึกสำหรับ reviewer |
| เครื่องมือเป็นเพียงคำในย่อหน้า | React, FastAPI และ Next.js ไม่มีโลโก้หรือภาพอธิบายความสัมพันธ์; role เป็นข้อความเหนือชื่อ; frontend/backend แยกแถวจนต้องอ่านเพื่อประกอบภาพเอง | ผมไม่ได้ออกแบบหน่วยข้อมูลที่ “มองแล้วจำได้” ต้องให้ logo + name + role อยู่เป็นกลุ่มเดียว และใช้ความสัมพันธ์ของเครื่องมือเป็นภาพหลัก |
| น้ำหนักขององค์ประกอบไม่ช่วยนำสายตา | Home มีหัวข้อใหญ่ แต่ปุ่มยาวเต็มคอลัมน์ กล่องสีเทา หัวข้อย่อย เส้นคั่น และพื้นที่ว่างผลัดกันแย่งความสนใจ; desktop สองคอลัมน์ยังเป็นเอกสารสองกอง | ผมใช้ขนาดตัวหนังสือและช่องว่างแทนการจัดลำดับที่ชัด ต้องมี focal object หนึ่งชุดและ action หลักหนึ่งจุดในแต่ละช่วง |
| สิ่งที่ผู้ใช้ต้องตัดสินใจมาช้า | Results เริ่มด้วยชื่อหน้าทั่วไป → note → answer summary → Edit ก่อนจะเห็นชื่อชุด; รายการเครื่องมือและ Customize อยู่ลึกลงไป | ผมให้ metadata สำคัญกว่าวัตถุที่ผู้ใช้มาเลือก ต้องเห็นชื่อชุด/หน้าที่/เครื่องมือก่อน แล้วค่อยดูเหตุผล เงื่อนไข และ action |
| ขยายจำนวนหน้าก่อนพิสูจน์คุณภาพของหน้าแรก | สร้าง 10 frames และหลาย navigation links ก่อนตรวจว่าคนอ่าน Home/Results รู้เรื่องหรือไม่; verification เน้นไม่มี overflow และกดไปกลับได้ | ผมควรหยุดตรวจ comprehension ตั้งแต่กลุ่มแรก ไม่ใช้ “เป็น low fidelity” เป็นเหตุผลให้ไม่มี hierarchy หรือภาพช่วยเข้าใจ เปลี่ยน gate เป็นความเข้าใจของผู้ดูร่วมกับ technical checks |

ความยาวไม่ใช่ปัญหาเดียว: การเพิ่มช่องว่างจนหน้า Results ยาวขึ้นยังทำให้ข้อมูลดูรกได้ เพราะทุกส่วนเรียกร้องให้อ่านพอ ๆ กัน. การลบย่อหน้าอย่างเดียวก็ไม่พอหากเครื่องมือยังไม่มีรูปร่างให้จดจำและไม่รู้ว่าต้องทำอะไรต่อ.

## 2. ลำดับที่ต้องการให้มอง 1 → 2 → 3

นี่คือเจตนาการจัดองค์ประกอบที่จะทดสอบ ไม่ใช่คำอ้างว่าตรวจการมองของผู้ใช้แล้ว.

### Home

1. **เว็บช่วยฉันเลือกอะไร:** หัวข้อสั้น “Choose your project’s tools.” และประโยคเดียว “See what each tool does and how it fits.”
2. **เริ่มตรงไหน:** ปุ่มหลัก “Help me choose” อยู่ติดข้อความนำ พร้อมทางรองแบบ text link “Explore tools”. ผู้ใช้ไม่ต้องเข้าใจทุกส่วนของ stack ก่อนเริ่มตอบคำถาม ไม่มี action ใหม่แทรกหลายปุ่มใน hero.
3. **สิ่งที่จะได้หน้าตาอย่างไร:** ภาพชุดตัวอย่างหนึ่งชุดที่มี logo + name + role จริง เช่น React สำหรับ browser UI และ FastAPI สำหรับ Python API เชื่อมด้วยเส้นที่ระบุ “HTTP”. จัด Python เป็นภาษาของ API ไม่ทำให้ดูว่า React ใช้ Python. ภาพอยู่ใกล้ primary action ไม่ดันลงหลังหัวข้อและ annotation หลายชั้น.

375px: header กระชับ → ข้อความนำ → primary action → visual sample แบบกะทัดรัด. ตั้งเป้าให้เห็นทั้งคุณค่า action และตัวอย่างใน viewport ปกติแรกที่ 375×812 โดยไม่ลดขนาดเนื้อหาเพื่อให้ยัดพอดี. ตัวอย่างมี caption “Database and hosting not chosen.” ติดอยู่กับชุด ไม่เอารายละเอียดระบบทั้งหมดมาขวางลำดับนี้.

1280px: hero เป็นองค์ประกอบเดียว มีข้อความ/action ฝั่งหนึ่งและ visual sample อีกฝั่ง ให้รูปชุดเครื่องมือมีน้ำหนักพอจะอธิบายคำว่า stack; ไม่สร้างกล่องขนาดเท่ากันหลายใบหรือโชว์รายชื่อเครื่องมือทุกตัว. กฎสามช่วงของ flow อยู่ถัดลงไปและใช้ “Project → Tools → Your stack” เป็นคำกำกับที่อ่านได้สั้น.

เก็บ navigation เข้าถึง Compare/Builder ได้ตามข้อเสนอเดิม แต่ไม่วางทุก destination เป็นปุ่มระดับ hero.

### Results

1. **ชุดนี้คืออะไรและทำไมควรพิจารณา:** ชื่อชุด “Next.js web app” พร้อมเหตุผลหนึ่งประโยค “One framework for your interface and server.” ในร่างมี internal-example label และใช้เหตุผลของ authored sample; เมื่อมี engine จริงจึงใช้เหตุผลที่โยงคำตอบจริงได้.
2. **มีเครื่องมืออะไรและทำหน้าที่ใด:** กลุ่มโลโก้/ชื่อ/บทบาทของตัวที่เลือก. Next.js มีครั้งเดียว ครอบคลุม Web + Server; ไม่วาดสองเครื่องมือปลอม. Architecture ต้องสื่อได้จากชื่อบทบาทและการจัดกลุ่ม โดยไม่ต้องอ่านนิยามยาวอีกย่อหน้า.
3. **ต้องรู้อะไรก่อนทำต่อ:** เงื่อนไขสำคัญแบบสั้นและ “Customize stack” อยู่ติดกัน ก่อนรายละเอียดหลักฐานยาว. “Edit answers” เป็นทางรองขนาดกระชับใกล้ answer summary; ไม่เป็นปุ่มก้อนใหญ่คั่นก่อนชื่อ Stack.

375px: ยุบ answer summary เป็นหนึ่งบรรทัดกับ Edit; ใช้รายการเครื่องมือกระชับที่อ่านชื่อ/บทบาทครบ ไม่มี carousel บังคับจำรายการนอกจอ. ไม่บังคับให้ทุกอย่างอยู่จอแรกจนซ่อนเงื่อนไขหรือทำตัวหนังสือเล็ก. ตั้งเป้าจอแรกเห็นตัวตนและองค์ประกอบของชุด; action มาเมื่ออ่าน essential conditions แล้ว ไม่ต้องเลื่อนผ่านบันทึกทีม.

1280px: สรุปชุดและ visual tool group เป็นจุดหลัก; เหตุผล/เงื่อนไขเป็นกลุ่มใกล้กัน. วาง action ในบริบทเดียวกับเงื่อนไข ไม่ใช้ sidebar ที่ชวนกดก่อนมองเห็นข้อจำกัด. หากจริงได้ 2–3 results ให้คง identity + key reason + essential caution + action ของแต่ละชุด และแสดงจำนวนจริง ไม่เติมตัวอย่างเป็นผลลัพธ์เพิ่ม.

### ตอบข้อเสนอ reviewer และชั่งภาพความสัมพันธ์กับ grid บน 375px

เห็นด้วยกับ eye-path ที่ reviewer เสนอและปรับลำดับด้านบนตามนั้น. Home ไม่ได้ขาด headline ที่มีน้ำหนัก แต่ขาดภาพที่ช่วยให้หัวข้อนั้นมีความหมาย จึงไม่เสนอเพิ่มขนาด title อีก. Results ต้องเอา Edit summary และ annotation ออกจากตำแหน่งนำ และไม่ปล่อย Customize อยู่หลังแถว role ที่เว้นระยะยาวทั้งหมด.

| รูปแบบ | เหมาะเมื่อใด | ข้อจำกัดบน 375px | ข้อเสนอรอบถัดไป |
| --- | --- | --- | --- |
| ภาพความสัมพันธ์ง่าย | Home ต้องอธิบายว่าเครื่องมือร่วมกันทำอะไร เช่น React ↔ FastAPI ผ่าน HTTP | ถ้าเพิ่มทุก tool/ทุกเส้นจะกลายเป็น architecture diagram ที่ต้องเรียนรู้ก่อนใช้ | ใช้สองกลุ่ม Browser / Python API พร้อมชื่อและโลโก้; จะเรียงบน–ล่างถ้าข้อความเริ่มเบียด ไม่เชื่อมทุกคู่ |
| Grid tool cards หลายคอลัมน์ | การสำรวจรายการที่มีหลายตัวเลือกและภาพเป็นหน่วยอิสระ | ชื่อ+บทบาท+description ในช่องแคบตัดบรรทัดมาก; การ์ดสูงไม่เท่ากัน; สื่อรายชื่อได้แต่ไม่สื่อความสัมพันธ์ | ยังไม่เลือกเป็นโครง Home/Results มือถือ ไม่เติมช่องว่างเพื่อให้ครบแปด roles |
| Compact tool rows / grouped list | Results ต้องสแกนชื่อและหน้าที่ของชุดที่เลือก | ถ้าใช้ description เต็มทุกแถวจะกลับไปยาวแบบเดิม | ใช้โลโก้+ชื่อ+บทบาทที่อ่านจบในกลุ่มเดียว; รายละเอียด tool card เปิดเพิ่มได้ โดยคง essential conditions ไว้ที่ระดับชุด |

ข้อเสนอของผมจึงใช้ **Home เป็นภาพความสัมพันธ์หนึ่งตัวอย่าง และ Results เป็นรายการเครื่องมือที่กระชับ** ไม่ใช้ grid เป็นคำตอบเดียวทุกหน้า. Desktop เพิ่มพื้นที่จัดกลุ่มได้แต่ไม่เพิ่มปริมาณข้อความเพราะจอกว้าง. Tool card specimen สำหรับรอบถัดไปต้องแสดงทั้ง compact row และรายละเอียดที่ขยายได้ เพื่อพิสูจน์ลำดับข้อมูลเดียวกัน ไม่ทำสอง visual concepts ใหม่.

ข้อแย้งที่ควรรักษา: “ทางไปต่อเห็นเร็ว” ไม่ควรกลายเป็นวาง Customize ก่อนเงื่อนไขที่เปลี่ยนความหมายของชุด. ทำ overview/rows ให้สั้นแล้ววาง condition summary + action ติดกัน; ยังไม่เสนอ sticky CTA ที่แยกจากคำเตือน. ไม่บังคับให้ CTA อยู่จอแรกทุกกรณี เพราะชื่อยาวและหลายเงื่อนไขต้องยังอ่านได้.

เหตุผลที่อ่านตอนตัดสินใจคือขอบเขตงานของชุด ภาระเพิ่มจากสถาปัตยกรรม และเงื่อนไขที่อาจทำให้เลือกต่างไป เช่น database แยก, integration ยังไม่ทดสอบ. Technical review notes คือ field/route/node/engine dependency และวิธีสร้าง prototype; ตารางแยกเนื้อหาด้านล่างยึดเส้นแบ่งนี้.

## 3. Copy สั้นและภาพเครื่องมือที่มีหน้าที่

ข้อความต่อไปนี้เป็นข้อเสนอสำหรับร่างถัดไป ยังไม่ได้เผยแพร่หรือถือเป็นคำตอบจาก engine.

| จุด | Copy ที่เสนอ | ภาพ/ความหมายประกอบ |
| --- | --- | --- |
| Home headline | “Choose your project’s tools.” | ตัวอย่างชุดเครื่องมือหนึ่งชุดเป็นภาพหลัก |
| Home supporting text | “See what each tool does and how it fits.” | ไม่เพิ่มย่อหน้าอธิบายศัพท์ซ้ำ |
| Home primary / secondary | “Help me choose” / “Explore tools” | ปุ่มหลักหนึ่งปุ่ม ลิงก์รองหนึ่งทาง |
| Home sample label | “Example: React + Python API” | React + FastAPI, Python ผูกกับ backend |
| Sample caveat | “Database and hosting not chosen.” | อยู่ชิดตัวอย่าง ไม่ซ่อนใน tooltip |
| Results sample title | “Next.js web app” | ชื่อแสดงผลเสนอใหม่; ยังอ้าง slug nextjs-integrated เดิม |
| Architecture | “Web + server in one framework” | Next.js หนึ่ง node พร้อมสองหน้าที่ |
| Sample reason | “One framework for your interface and server.” | ย่อ authored rationale; ไม่บอกว่าเหมาะกับคำตอบที่ยังไม่ได้ประเมิน |
| Essential caution | “Separate database required. Driver and version setup still needs testing.” | เห็นก่อน Customize; รายละเอียดเพิ่มด้านล่าง |
| Evidence qualifier | “Integration inferred from documentation; not runtime-tested.” | แสดงในกลุ่มเงื่อนไข ไม่ใช้ verified badge ที่ชวนเชื่อว่า tested |
| Primary action | “Customize stack” | เปิด Builder ตาม canonical choices; ในร่างต้องบอกหากเป็นเพียง static link |
| Secondary detail | “Setup details and sources” | เปิดคำอธิบาย runtime/driver/scope/source เพิ่ม ไม่ซ่อนหัวใจของคำเตือน |

### Tool card / row หน่วยเดียวที่ต้องทดลอง

อ่านเรียง **โลโก้ → ชื่อ → บทบาท → คำอธิบายหนึ่งบรรทัด**. ตัวอย่าง:

| Name คู่กับโลโก้ | Role | Description |
| --- | --- | --- |
| Next.js | Web + server | “Build the interface and server handlers.” |
| React | Browser UI | “Build interactive browser interfaces.” |
| FastAPI | Python API | “Handle requests in a Python service.” |
| TypeScript | Language | “Language for this framework’s server code.” |
| PostgreSQL | Database | “Store the application’s data.” |
| Drizzle | Database queries | “Connect application code to the database.” |
| Vercel | Deployment · optional | “A deployment option for this Next.js example.” |

Role descriptions ผูกกับ sample นี้ ไม่ใช่ taxonomy ใหม่หรือ eligibility contract ใหม่. Drizzle/Next.js ต้องคง integration qualifier ในระดับ stack. Vercel ไม่แทนฐานข้อมูลและไม่รับรอง hosting สำหรับ Python. ข้อจำกัดสำคัญของ tool ใดต้องอยู่ชิด tool หรือกลุ่ม conditions ของชุด ไม่แยกไกลจนผิดความหมาย.

ในร่างถัดไปใช้โลโก้ที่ยืนยันแหล่งและเงื่อนไขการใช้ได้จากเจ้าของเครื่องมือ หรือ asset ที่โปรเจคมี provenance อยู่แล้ว. รอบนี้ยังไม่ค้นหา/ดาวน์โหลด/รับรอง asset ใด. ไม่สร้างโลโก้แบรนด์ด้วย AI และไม่ใช้รูปใกล้เคียงจนทำให้เข้าใจผิด. หาก asset ยังไม่พร้อม ใช้ชื่อที่อ่านได้กับช่อง placeholder ที่ติดป้ายใน reviewer notes.

ใช้กรอบขนาดสม่ำเสมอสำหรับโลโก้และปรับขนาดตามการมองเห็น ไม่ยืดภาพให้สัดส่วนเสีย; ชื่อยังต้องเห็นแม้รูปโหลดไม่ได้. ถ้าโลโก้อยู่ติดชื่อให้เป็น decorative สำหรับ screen reader เพื่อไม่อ่านชื่อซ้ำ. สัญลักษณ์สถานะใช้ชุดเดียวกับคำสั้น เช่น “Setup needed”, “Not established”; สีและโลโก้ไม่เป็นหลักฐาน compatibility.

## 4. แยกสิ่งที่ต้องเห็น รายละเอียดเพิ่ม และบันทึกทีม

| ต้องเห็นใน flow หลัก | เปิดอ่านเพิ่มได้ | ย้ายออกไป reviewer notes |
| --- | --- | --- |
| ชื่อชุด, architecture, logos + names + roles | ความหมายศัพท์ละเอียด/เปรียบเทียบ alternatives | node IDs, route mapping, DTO dependencies |
| เหตุผลหลักที่มีหลักฐานรองรับ | เหตุผลและ source excerpts เพิ่มเติม | “Fit score awaits engine”, factor schema, จำนวนผลสูงสุดตาม contract |
| Missing choices ที่มีผลต่อความเข้าใจ เช่น database/hosting ยังไม่เลือก | setup steps, driver/runtime detail โดยมี summary เตือนอยู่แล้ว | API/code implementation notes และ exact serialization |
| Unknown/incompatible และเงื่อนไขจำเป็น พร้อมเหตุผลสั้น | หลักฐาน/วันที่/scope เต็มของ assessment | quota, capture method, font substitution, viewport annotation |
| Status สำคัญ เช่น no-result, discarded restore choices, copy failure | รายการเหตุผลรองที่ไม่เปลี่ยนการตัดสินใจหลัก | checklist “not an eight-slot completion” ยาว ๆ; แทนใน UI ด้วย optional/covered labels |
| ในร่าง: ป้าย “Internal example · unpublished” ที่แยกจาก result จริงได้ | รายละเอียด provenance ของ internal sample | ข้อจำกัดของ clickable mock ทั้งหมดใน review shell/handoff ไม่ต้องซ้ำทุก section |

เก็บป้าย internal/unpublished สั้น ๆ ที่ตัวอย่างในทุกหน้าซึ่งอาจถูกจับภาพแยกได้ แม้มี review shell อยู่แล้ว. ย้ายคำอธิบายการสร้างร่างยาวออก ไม่ย้ายข้อเท็จจริงที่ทำให้ผู้ใช้ตีความชุดผิด.

สิ่งที่ห้ามใช้การยุบซ่อนเพื่อทำให้ดูสะอาด: critical unknown, incompatibility, setup prerequisite สำคัญ, แหล่งเก็บข้อมูลที่ยังไม่มี, ข้อจำกัดว่า integration เป็น inference และยังไม่ tested, หรือรายการจาก shared URL ที่ถูกทิ้ง. ไม่ใช้ hover-only tooltip สำหรับข้อมูลเหล่านี้. No-result ต้องอิง message/missingRoles ไม่แต่ง rejected candidate reason.

“Browse learning paths” ไม่ควรแย่ง primary action ของ Next.js example ที่ไม่มี relatedPathSlugs. หากมีทางไป Learn ให้เป็นทางรองระดับหน้ารวม ไม่เรียก “Your learning plan” หรือแต่ง path เฉพาะขึ้นมา.

## 5. แผนรอบถัดไปที่เล็กและตรวจได้

**หยุดขยาย 10 screens เดิมและพัก A/B เดิม.** ไม่เลือก A แฝงด้วยการเรียกแบบใหม่ว่า cleaner A และไม่แก้สีเพื่อสรุปว่าตอบ feedback แล้ว.

1. ทำ content priority sheet ของ Home/Results: ทุกชิ้นต้องมีบทบาทว่า promise, tool identity, decision reason, essential condition หรือ next action. ข้อความที่เป็นงานของทีมย้ายไป notes. ใช้ Next.js/React–Python samples เดิมเพื่อให้เทียบก่อน–หลังได้.
2. ตรวจ provenance/การใช้ asset ของเครื่องมือที่ต้องใช้จริง แล้วทดลอง tool card หนึ่งแบบที่ 375/1280 กับชื่อและบทบาทจริง รวมกรณีโลโก้หาย/ชื่อยาว. ยังไม่ทำ component library หรือ token system.
3. ร่าง **Home 375, Home 1280, Results 375, Results 1280** รวม 4 หน้าหลักและ tool-card specimen. ใช้หนึ่งโครงที่แก้ปัญหานี้ก่อน ไม่ทำ 16 theme frames. แสดงโลโก้/ภาพความสัมพันธ์จริงในระดับที่พอประเมิน recognition ได้.
4. ตรวจทั้ง viewport crop (375×812 และ 1280×900) และ full-page เพื่อแยก “จอแรกนำสายตาดี” จาก “เนื้อหาทั้งหน้าไม่ล้น”. ตรวจ text growth, logo fallback, width และ touch targets โดยไม่ลด font เพื่อให้ผ่าน.
5. ให้ reviewer/Jirawat ดูภาพโดยไม่มีผู้ออกแบบบรรยายก่อน แล้วตอบด้วยคำของตน: เว็บช่วยอะไร, ชุดมีเครื่องมืออะไรและทำหน้าที่อะไร, จุดไหนยังต้องตรวจ, ปุ่มไหนคือขั้นต่อไป. ถ้ายังตอบไม่ได้ แก้ composition/copy ก่อนขยาย. เป็นแผนการตรวจในอนาคต ยังไม่มีคำตอบหรือผลทดสอบนี้.
6. ตรวจภาพหนึ่ง batch จดปัญหารวม แก้และยืนยันหนึ่ง batch. คงความจริงเรื่อง unpublished/engine/compatibility. ส่งให้รับโครงใหม่ก่อนอนุมัติขยาย Results states/Builder/Compare และก่อนกลับไปตัดสิน visual direction.

### Acceptance ที่เสนอ

- Home: บอกหน้าที่เว็บและขั้นต่อไปได้; เห็นว่าตัวอย่างเป็นชุดเครื่องมือ ไม่ใช่รายชื่อ sponsor.
- Results: มองเจอชื่อชุด/เครื่องมือก่อน review notes; อธิบาย Next.js หนึ่งตัวมีสองหน้าที่ได้; อ่านเงื่อนไขหลักได้ก่อน Customize.
- Card: ชื่อและบทบาทยังสื่อความได้เมื่อไม่เห็นโลโก้; เมื่อมีโลโก้ช่วยจำ ไม่เพิ่มภาระตีความ.
- Editorial: มีคำอธิบายหลักหนึ่งประโยคต่อหน่วยข้อมูล ไม่มี paragraph เชิง implementation ใน flow หลัก. ไม่กำหนด word cap จนต้องตัดคำเตือนสำคัญ.
- Interaction: ปุ่มหลักเด่นหนึ่งจุดต่อบริบท, คง Edit/Explore เป็นทางรอง; ไม่มี icon-only action ที่ต้องเดา.
- Evidence: ไม่มี fake score, winner, measured popularity, production-ready หรือคำอ้างว่า source review คือ runtime test.
- การผ่าน bounds/links เป็นเงื่อนไขพื้นฐาน ต้องมี reviewer feedback เรื่อง hierarchy/comprehension เพิ่ม จึงจะถือว่าปรับทิศทางสำเร็จ.

## 6. ข้อโต้แย้งที่ควรรักษา และสิ่งที่ยังตัดสินใจไม่ได้

- **โลโก้ช่วยจำ แต่ไม่สอนหน้าที่เอง:** คนไม่รู้ React ยังต้องเห็น “Browser UI”. การวาง logo wall อย่างเดียวจะทำให้เว็บดูเป็นแคตตาล็อกหรือ sponsor grid.
- **ไม่เพิ่มไอคอนทุกบรรทัด:** ใช้เฉพาะ identity, ความสัมพันธ์หรือสถานะที่ช่วยอ่าน; ไม่ติดไอคอนให้ทุก heading/paragraph.
- **ไม่บีบเนื้อหาเพียงเพื่อให้สั้น:** Essential conditions ยังอยู่ในเส้นทางตัดสินใจ. ทำให้เห็นเป็นกลุ่มสั้นที่มีบริบท ไม่หายไปหลัง accordion.
- **เส้นเชื่อมไม่เท่ากับ “ใช้ด้วยกันได้แน่นอน”:** ภาพ React → FastAPI บอก HTTP boundary; Next.js/Drizzle ที่เป็น inference ต้องติด qualifier. ไม่วาด checkmark ทุกคู่หรือเส้นเขียวที่หมายถึง verified.
- **ความชอบสีไม่แก้โครงสร้าง:** สีดำ/น้ำเงิน/ม่วง/เขียว/ฟ้า/ขาวเป็น input ที่เก็บไว้ แต่รอบต่อไปต้องผ่านการจัดองค์ประกอบก่อนเพิ่มธีม/เอฟเฟกต์.
- **ความเคร่งครัดเรื่องข้อมูลไม่จำเป็นต้องกลายเป็นย่อหน้าป้องกันตัว:** ข้อจำกัดต้องชัดและอยู่ถูกที่ ส่วนบันทึกทีมออกนอก flow. ผมรับผิดชอบการแปล contract เป็นคำที่ผู้ใช้ใช้ตัดสินใจได้.
- **ยังไม่รู้ว่า composition ใหม่ได้ผลหรือไม่:** ต้องเห็นภาพใหม่และฟังการอธิบายจากผู้ดูจริง ไม่อ้างผลจากแผนข้อความนี้.
- **ยังไม่เลือกรูปแบบ visual sample ขั้นสุดท้าย:** เสนอ connected tool group เป็นตัวตั้ง; จะเป็น 2-node strip หรือกลุ่มแยก browser/server ต้องตัดสินจากพื้นที่ 375px และความเข้าใจจริง.
- **Asset set/rights และ final typography ยังไม่ตรวจ:** เป็นงานตรวจของผู้ออกแบบรอบถัดไป ไม่โยนให้ผู้ใช้เลือกค่า CSS.
- **A/B และ high fidelity ยังพัก:** feedback นี้อนุมัติให้แก้โจทย์การมองและความเข้าใจ ไม่ได้เลือก concept/palette โดยอัตโนมัติ.

Questions skipped: ผู้ใช้ให้ปัญหาและขอบเขตรอบนี้ชัดแล้ว; ไม่มีคำถามที่จำเป็นก่อนส่งแผนใหม่. รอ reviewer ตรวจเอกสารนี้ก่อนเริ่มแก้ artifact.

เปลี่ยนเฉพาะเอกสารฉบับนี้. ไม่แก้แผนกลาง, todo, HTML, Figma, app, DB, env, deps หรือ commit/push/deploy.

