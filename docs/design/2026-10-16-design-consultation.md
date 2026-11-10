# DEVSTACK — Design consultation รอบ 1–2

วันที่ 2026-10-16 (Asia/Bangkok). ปรับตามคำทักท้วงและคำตอบ reviewer รอบ 2 แล้ว พร้อมเสนอ Jirawat; ยังไม่ใช่ visual direction ที่ผู้ใช้เลือก และไม่ใช่คำสั่งเริ่ม Figma/implementation

ต่อจาก [plan](plan.md), [todo](todo.md), [discovery](discovery.md) เดิม ไม่เปลี่ยนสถานะในแผนกลาง เอกสารนี้เป็นผลส่งมอบเพียงไฟล์เดียวของรอบปรึกษา ไม่มี app/UI/config/shared-token/Figma/database/deployment changes

## 1. หลักฐานปัจจุบันและความหมายต่อดีไซน์

อ่าน [S08-A acceptance](../handoffs/2026-10-16-s08a-review.md), [stack decision contract](../contracts/stack-decision-v1.md), [reviewed samples](../contracts/reviewed-samples.md), [content persistence](../contracts/content-persistence-v1.md), canonical types และ sample sources/compatibility/stacks/path ที่เกี่ยวข้อง

| ข้อเท็จจริง | ผลต่อข้อเสนอเดิม |
| --- | --- |
| S08-A accepted เฉพาะ canonical content contract และ pure persistence projection; M2/SQL/seed/query ยังไม่จบ | ออกแบบจาก contract ได้ แต่ไม่เรียกว่าเชื่อมข้อมูลจริงหรือพร้อมเผยแพร่ |
| Sample 12 technologies / 3 stacks / 1 path 8 steps / 27 source records เป็น unpublished | ใช้เป็น internal design sample; ไม่วางตัวเลขเหล่านี้เป็น public coverage promise และไม่รวมกับ draft 72 รายการเป็น reviewed catalog |
| Rubric มุ่งผู้มีพื้นฐานเขียนโปรแกรมที่เลือกเครื่องมือสำหรับเว็บ/CRUD API ขนาดเล็ก | มือใหม่ด้านการเลือก Stack เป็นกลุ่มหลักที่หลักฐานรองรับได้ดีกว่าผู้เริ่มเรียนเขียนโปรแกรมจากศูนย์ |
| Ratings 1–5 มี editorial rationale; popularity เป็น unmeasured/null | เลิก default “Popular” ในข้อเสนอใหม่ ใช้ชื่อ A–Z/category เป็นค่าที่ไม่แสร้งว่ามี measurement; ไม่แสดงดาว/อันดับยอดนิยม/0 downloads |
| Full-stack mapping, authored eligibility, languageRole และ strict restore มี contract แล้ว | ไม่ถามเรื่อง mapping ใหม่ แต่ต้องออกแบบ coverage, issues และ recovery ให้ตรง contract |
| Ready results รับ 1–3; unknown critical และ incompatible ไม่ผ่าน ready | แยก Builder draft ออกจาก recommended result; คำแนะนำไม่รับประกัน Top 3 ทุกครั้ง |
| Inference, documented support และ actual tuple testing เป็นคนละหลักฐาน | มี scope/date/source และ conditions; ไม่มี badge “production-ready”, “tested stack” หรือโล่รับรองจาก source-reviewed |
| Reviewed model มี provenance แต่ legacy query/UI ยังไม่ได้ย้ายมา | ข้อความในแผนเก่าว่าไม่มี provenance หมายถึง legacy API; ใหม่มี model แล้ว แต่ consumer integration ยังเป็น dependency |
| ไม่เคยทำ user research จริง และไม่มี Figma artifact ที่ยืนยันแล้ว | Personas, hierarchy, palette และ task time เป็นข้อเสนอ ไม่ใช่ผลวิจัย/สิ่งที่ implement แล้ว |

Steering ล่าสุดจาก Jirawat ที่ส่งผ่าน reviewer: ชอบกลุ่มดำ น้ำเงิน ม่วง เขียว ฟ้า ขาว และสีรองอื่น ๆ; อนุญาตศึกษาเว็บอ้างอิง และให้ทีมวิเคราะห์ต่อโดยไม่ถามสี/กลุ่มผู้ใช้ซ้ำ Palette ด้านล่างปรับตามข้อมูลนี้แล้ว ทั้งสองแนวรองรับ light/dark โดยยังไม่ล็อก default theme หรือเลือกแนวแทนผู้ใช้

## 2. กลุ่มหลัก โจทย์ และสิ่งที่ไม่ควรสัญญา

**Primary audience ที่ reviewer รับสำหรับ proposal:** นักศึกษา/Junior ที่มีพื้นฐานโค้ด มีโจทย์เว็บหรือ API แต่ไม่มั่นใจบทบาทเครื่องมือและ trade-offs ส่วนคนที่ยังไม่รู้ศัพท์เทคนิคต้องอ่านทางเข้าเข้าใจได้ กลุ่มรองคือนักพัฒนาที่มี shortlist แล้วต้องการตรวจบทบาท/เงื่อนไขของชุดที่เลือก ไม่ต้องกลับไปถาม Jirawat เรื่อง audience ซ้ำ และไม่อ้างว่าเป็นข้อค้นพบจาก user research

Job ที่ใช้ประเมินแบบ: “ฉันบอกได้ว่าชุดนี้ประกอบด้วยอะไร ทำไมเหมาะกับโจทย์ฉัน และมีอะไรที่ยังต้องตรวจ ก่อนเริ่มลงมือ” ไม่ตั้ง success เป็นจำนวน card ที่กดหรือเวลาบนเว็บ

ความต้องการของผู้เริ่มจากศูนย์ยังอยู่ใน product vision แต่ไม่ควรสัญญา complete zero-to-production learning path จาก sample ที่มี prerequisites และไม่มี authentication/persistence/deployment ครบ

หลีกเลี่ยงคำสัญญาที่ระบบยังรองรับไม่ได้: ทุกโปรเจกต์มีคำตอบครบสามชุด, คะแนนเป็นความน่าจะสำเร็จ, compatible หมายถึงติดตั้งเวอร์ชันไหนก็ได้, source-reviewed หมายถึง published, hosting รวมฐานข้อมูล/บริการ Python ทุกแบบ, ใช้ฟรีแน่นอน, favorite/progress sync ข้ามเครื่อง หรือทุก Stack มี learning path เฉพาะของมัน

## 3. ทางเข้าที่คนไม่รู้ศัพท์เข้าใจได้

เสนอ first viewport ของ Home ตามลำดับ:

1. Headline: **“Choose the tools for what you want to build.”** ตามด้วยคำอธิบายสั้นว่า **“A stack is the set of tools that builds and runs your project.”**
2. Primary CTA **“Help me choose”** และคำอธิบายข้างเคียง **“Start with your project and what matters to you.”** ใช้คำว่า Find my stack ในชื่อ flow/ภายหลังได้เมื่ออธิบายแล้ว ไม่ให้ผู้ใช้ต้องรู้ศัพท์ก่อนกด
3. Secondary action **“Explore tools”** สำหรับคนรู้ชื่อเครื่องมือแล้ว Search อยู่หน้า Explore; ยังไม่เพิ่ม global search dialog หรือคีย์ลัดซึ่งสร้าง flow ใหม่โดยไม่จำเป็น
4. ตัวอย่างแบบอ่านได้ว่า “What people use / What runs on the server / What stores data” พร้อมชื่อเครื่องมือเฉพาะที่ content gate อนุญาต ไม่ใช้ภาพ dashboard ปลอม ตัวอย่างเป็น starting point ที่ระบุ scope ไม่ใช่ผลคำนวณของผู้ชม
5. วิธีทำงานสั้นสามช่วง: Tell us your project → Understand the trade-offs → Adapt your starting stack

**Navigation ลดสิ่งที่ต้องคิดครั้งแรก:** logo/Home, Explore, Stack examples, Learn; action Help me choose และ utilities Saved/Theme หน้า Compare เข้าจาก selection tray และหน้า Builder เข้าจาก Stack/Results พร้อมทางตรงใน menu “Tools” ทั้ง desktop/mobile ใช้ destinations เดียวกัน ต้องใส่ discoverability annotation และทดสอบว่าหา Compare/Builder ได้โดยไม่เริ่ม flow อื่นก่อน สำหรับ returning users อาจใช้ Explore/Stacks/Compare/Build/Learn แบบเดิมถ้า concept B ชนะ ยังไม่ตัดสินทั้งสองแบบพร้อมกัน ไม่เพิ่ม custom command palette

ไม่จำเป็นให้ทุกคนเดินครบ Discover→Compare→Recommend ก่อนทำงานได้:

| เส้นทาง | จุดตัดสินใจและผลจบ |
| --- | --- |
| มีไอเดีย | Home → project questions → recommendation/insufficient-data → review reasons → Builder → copy link |
| มี shortlist | Explore → Detail → Compare ตาม shared task → เปิด/แก้ Stack |
| มีชุดอยู่แล้ว | Stack example/shared URL → restore report → Builder → inspect changes → share |

Learning เป็นทางต่อเมื่อมี related path จริง: Python API/React+Python ใช้ path ที่มีใน sample; Next.js sample ไม่มี relatedPathSlugs จึงใช้ “Browse learning paths” ไปหน้ารวม หากไม่มี path ที่เกี่ยวข้องแสดงว่าไม่มี matching path ไม่แต่งแผนเฉพาะขึ้นมา ส่วน official resources ใช้เฉพาะ refs ที่ resolve/เผยแพร่ได้ตาม gate

## 4. สอง visual directions ที่ต่างด้านการใช้จริง

### A — Guided field guide / Ink–Blue–Cyan (เสนอเป็นแนวหลัก)

โครงสร้างเหมือนคู่มือช่วยเลือก: ตัวอักษรนำ, หนึ่งคอลัมน์อ่านหลัก, บทสรุปสั้นข้างเนื้อหาเมื่อพื้นที่พอ, เปิดรายละเอียดเพิ่มเติมเป็น section ที่ชัดเจน แสดงเหตุผลก่อนตัวเลข Home เริ่มจากคำถามผู้ใช้ Results เริ่มจาก “Why this fits” และ “What to check” Builder เรียงหน้าที่พร้อมคำอธิบายที่มองเห็นได้

Interaction: guided progression, แก้คำตอบจาก summary, เปิด chooser ทีละ role, compare แบบ criteria sections บน mobile พฤติกรรมหลักไม่ต้องอาศัย hover แถบ action มีได้เมื่อจำเป็นและไม่บังเนื้อหา

- Typography เสนอ IBM Plex Sans เป็นทั้ง UI และเนื้อหา; body 16/26px, heading 32/40 desktop และ 28/36 mobile; ใช้ mono เฉพาะ identifier/URL ที่ผู้ใช้ต้องอ่าน ไม่ใช้กับย่อหน้ายาว
- Density: desktop row/card ที่มี description สูงราว 80–96px, section padding 24–32px, body width 60–68ch; mobile gutter 20px และ touch target 44px ขึ้นไป
- จุดเด่น: เหตุผลและข้อจำกัดอ่านง่าย เหมาะกับผู้ไม่มั่นใจศัพท์ และข้อมูล source ยาว
- Trade-off: เลื่อนมากกว่า, ผู้ใช้เชี่ยวชาญเปรียบเทียบหลายรายการพร้อมกันได้ช้ากว่า ต้องมี summary anchors และไม่ซ่อนเหตุผลสำคัญไว้ใน accordion

### B — Decision workbench / Ink–Violet

โครงสร้างเป็นพื้นที่ทำงาน: desktop มี catalog/role rail, comparison/detail กลาง, selection summary ด้านข้าง ผู้ใช้ปรับหลายตัวแล้วเห็นผลของการเลือกอย่างต่อเนื่อง Home สั้นและพาเข้าชุดเครื่องมือเร็วกว่า A หน้า Compare และ Builder เป็น focal surface

Interaction: เลือกรายการแบบ non-modal, tray ที่คงอยู่, เปลี่ยน comparison baseline, inspect selected role โดยไม่ออกจาก workspace บน mobile เปลี่ยนเป็นสอง views “Options / Your stack” ที่มี selection count และปุ่มกลับชัดเจน ไม่บีบสาม panel ลงจอเดียวและไม่เพิ่ม bottom nav ที่ซ้ำ global navigation

- Typography เสนอ Inter สำหรับ UI; prose 16/24px, dense desktop rows 15/22px, headings 28/36px; mobile body 16/24px ตัวอักษร 12–13px จำกัด metadata รอง ไม่ใช้กับ rationale หรือ recovery
- Density: desktop rows 60–72px, section padding 16–24px, content gutters 24px; mobile gutters 16px และ controls 44px ขึ้นไป
- จุดเด่น: เห็นผลของการเปลี่ยน Stack เร็ว ใช้พื้นที่ desktop ได้คุ้ม เหมาะกับ returning users
- Trade-off: first-use ซับซ้อนกว่า, จัด focus/state transitions ยากกว่า และ mobile ไม่ได้เห็นบริบทพร้อมกันเท่า desktop จึงต้องทดสอบการกลับจาก detail/chooser มากเป็นพิเศษ

ข้อเสนอหลักคือ A เพราะจำนวนข้อมูลที่ต้องอ่านและระดับความไม่แน่ใจของกลุ่มผู้ใช้ ข้อนี้เป็น design judgment ที่ยังต้องทดลอง ไม่ใช่ user preference ส่วน B เป็นทางเลือกที่ต่างทั้ง topology และ task flow ไม่ใช่เปลี่ยนสีให้ A ไม่ผสมสอง navigation models ก่อนเลือก concept ทั้งสองแนวต้องมีฟีเจอร์/ปลายทางเท่ากันและทดลองด้วยเนื้อหา/สถานการณ์เดียวกัน ไม่ทำ A ดูดีกว่าด้วยการให้ B ขาดฟีเจอร์หรือใช้ข้อมูลยากกว่า

### Palette proposals — ยังไม่เขียนลง tokens

| Token | A light | A dark | B light | B dark |
| --- | --- | --- | --- | --- |
| Background | `#F5F8FC` | `#0B1220` | `#F6F5FA` | `#12101A` |
| Surface | `#FFFFFF` | `#142033` | `#FFFFFF` | `#1C1827` |
| Text | `#17263C` | `#EEF5FF` | `#241D35` | `#F4F0FF` |
| Secondary text | `#4D6077` | `#B3C3D9` | `#655B75` | `#C2B7D5` |
| Brand / action accent | `#175CD3` | `#7DD3FC` | `#6941C6` | `#C3A6FF` |
| Text on accent | `#FFFFFF` | `#0A2433` | `#FFFFFF` | `#271744` |
| Decorative divider | `#D8E1EC` | `#30425B` | `#DED8E8` | `#3B304D` |
| Control outline | `#74839A` | `#8398B5` | `#887A9B` | `#9C8CAF` |

A ใช้ blue/cyan เป็น brand/action ส่วน B ใช้ violet แยกจาก semantic success green ทั้งคู่ ไม่จำเป็นต้องใช้ทุกสีที่ชอบในปริมาณเท่ากัน สีเขียวสงวนสำหรับ supported/success ที่มีข้อความประกอบ และไม่ทำ selected tool เป็น “compatible” เพียงเพราะถูกเลือก Unknown ใช้ slate ไม่ใช้ brand tint หรือ success green

Semantic palette ใช้ร่วมกันเพื่อให้ความหมายไม่เปลี่ยนตามแนวภาพ (ลำดับค่า text/background):

| State | Light | Dark | ความหมายใน UI |
| --- | --- | --- | --- |
| Supported / compatible | `#166534 / #DCFCE7` | `#86EFAC / #143322` | Check + “Supported in this scope”; แสดง conditions ไม่ใช่ certificate |
| Needs configuration | `#854D0E / #FEF3C7` | `#FCD34D / #3A2B12` | Wrench + “Setup required”; มีรายการสิ่งที่ต้องตั้งค่า |
| Incompatible | `#B42318 / #FEE4E2` | `#FDA29B / #3B1B1D` | Cross + “Not compatible in this setup”; มีทาง replace/remove |
| Unknown | `#475569 / #E2E8F0` | `#CBD5E1 / #263244` | Question + “Not established”; ไม่มีข้อมูลพอ ไม่ใช่ผลทดสอบตก |

Unknown critical ยังใช้สถานะ unknown แต่เพิ่ม warning ว่า **“This essential connection needs evidence before we can recommend it.”** ไม่เปลี่ยนเป็น incompatible ด้วยสีแดง ส่วน selected/active ใช้ brand accent พร้อม selected label แยกจาก compatibility badge

คำนวณ contrast จาก HEX ที่ปรับแล้วในรอบนี้: body/surface ≥14.91:1, secondary/surface ≥6.35:1, control/surface ≥3.85:1; CTA A light/dark 5.99/9.59:1 และ B 6.62/7.91:1; semantic text/background ≥5.45:1 ทุกคู่ ค่านี้ครอบคลุมเฉพาะคู่สีทึบที่คำนวณ ไม่ใช่การผ่าน WCAG ทั้งหน้า ต้องตรวจจริงเมื่อมี fonts, opacity, focus, sizing และ state ทุกชุด Decorative dividers ไม่ใช้แทนขอบ control ที่จำเป็น Focus ใช้ accent outer ring พร้อม surface gap; ยังต้องตรวจ adjoining colors ของจริง

Font families ข้างต้นเป็นข้อเสนอ ต้องตรวจ availability/loading และ layout ใน Figma/browser ก่อนเลือก ไม่มีการโหลด font หรือเปลี่ยน font implementation ในรอบนี้

### เว็บอ้างอิงที่เปิดอ่านจริง — 2026-10-16

รอบนี้เปิดผ่าน web retrieval ได้ทั้ง 3 หน้า ตรวจโครงสร้างเนื้อหาและ control labels ไม่ได้ทดลอง usability หรืออ้าง pixel-level visual audit จาก HTML ข้อเสนอว่าจะยืมอะไรเป็นการวิเคราะห์ของผู้ออกแบบ ไม่ใช่ผลการทดสอบผู้ใช้

| หน้าแหล่งต้นทาง | สิ่งที่สังเกตได้ | เสนอให้ยืม | สิ่งที่ไม่ยืม |
| --- | --- | --- | --- |
| [Raycast Store](https://www.raycast.com/store) | มี search, Featured, รายการชื่อ+คำอธิบายสั้น, actions และ All/Recent/Popular | รูปแบบรายการที่บอกหน้าที่ก่อนเปิด detail และ search เป็นทางเข้าตรง | Popular/install counts เพราะ DEVSTACK ยังไม่มี measurement; Install CTA เพราะไม่ได้ติดตั้งเครื่องมือให้ผู้ใช้; custom command palette |
| [React — Creating a React App](https://react.dev/learn/creating-a-react-app) | แบ่ง framework options, ข้อควรรู้ของ full-stack และทางเลือกเริ่มจาก scratch พร้อมภาระตัดสินใจเพิ่ม | อธิบายทางเลือกตาม scope และ trade-offs; ใช้เป็นแบบอย่างการอธิบาย React/Next.js ที่ไม่ตัดสิน winner | คำสั่งติดตั้ง/version/latest และคำรับรอง production ของ ecosystem มาเป็นคำรับรอง DEVSTACK; เนื้อหานี้ไม่ได้อัปเดต sample registry อัตโนมัติ |
| [roadmap.sh](https://roadmap.sh/) | แยก Role-based/Skill-based และมี guides/lesson packs/project ideas | แยกการเลือกจากเป้าหมายกับทักษะที่รู้แล้ว และตั้งชื่อเส้นทางตาม outcome | คัดรายชื่อหลายสิบหัวข้อมาทั้งหมด, AI tutor/accounts, อ้างว่ามี path ให้ทุก Stack |

Reviewer รายงานแยกว่าดู Raycast ใน browser แล้วพบ hero สูง จึงเสนอไม่ยืมพื้นที่ hero บนมือถือ ผมรับเป็น critique ที่ reviewer ให้มา ไม่อ้างว่าเป็นภาพที่ผมตรวจเอง ส่วน StackShare/npmtrends ที่ reviewer พบ 403 ไม่ใช้เป็นหลักฐานวิเคราะห์หน้าตา

## 5. รูปแบบบน mobile และ edge cases

### Compare: shared task ก่อนคะแนน

ไม่เพิ่ม hard block จาก category ต่างกัน React กับ Next.js มี shared frontend role แต่ coverage ต่างกัน: แสดง heading ว่าเทียบเพื่อสร้าง browser-facing UI พร้อม coverage row “UI library” กับ “Application framework; also covers backend” และอธิบายว่าขอบเขตของชุดที่ต้องประกอบเพิ่มต่างกัน ไม่มี overall winner หรือเอาคะแนนทั้ง 8 ช่องมาเฉลี่ยข้าม role

บน mobile ให้ชื่อและ scope ของ 2–3 ตัวอยู่ใน selector ที่อ่านได้ แล้วอ่านหนึ่ง criterion ต่อ section โดยเรียงชื่อ+คำอธิบายของทุกตัวในแนวตั้ง เห็นความแตกต่างใน section เดียว ไม่ต้องสลับ tab เพื่อจำค่าของอีกตัว ถ้ามี 3 ตัวต้องไม่ซ่อนตัวที่สามออกจากการเทียบโดยไม่บอก ใช้ jump links สำหรับกลุ่มเนื้อหาและ action เพิ่ม/ลบที่เข้าถึงได้เสมอ

แต่ละ metric แสดง editorial score พร้อม rationale และ context; metric นอกหน้าที่มีคำอธิบาย “Outside this tool’s role in this comparison” ไม่แสดงเป็นคะแนนแย่ของเครื่องมือ และไม่เปลี่ยนค่าที่เก็บเป็น null เอง การเลือก relevant criteria ต้องได้ mapping จาก rubric/profile ไม่เดาจาก category อย่างเดียว หากไม่มี shared role ให้เสนอเลือกโจทย์ที่เหมาะและอธิบายว่าเป็นเครื่องมือคนละหน้าที่ โดยไม่เพิ่ม rule ปฏิเสธ URL ที่ contract ยังอนุญาต

### Recommendation: เหตุผลก่อนตัวเลข

ลำดับ mobile: answers summary + Edit → result count → ชื่อ/architecture → เหตุผลที่โยงกับคำตอบ 2–3 ข้อ → trade-offs → role summary → setup/uncertainty → Customize stack เลข score เป็นรอง ใช้ “Fit score 82/100” พร้อมบอกว่าอิงคำตอบและ editorial rubric; 82 เป็นตัวอย่างรูปแบบข้อความเท่านั้น ห้ามนำไปเป็นค่าผลแนะนำจริงหรือคะแนน prototype ที่อ้างว่าคำนวณแล้ว

เปิด “How this was assessed” เพื่อดู relevant factors, editorial rationale และ sources แต่ scope/ข้อจำกัดสำคัญต้องเห็นก่อนกด onward ไม่ให้ reader ต้องเปิดหลายชั้นจึงรู้ว่ายังไม่ได้ทดสอบ installed tuple ถ้ามีหนึ่งหรือสอง results ให้แสดงจำนวนจริง ไม่เติมให้ครบสามจากชุดที่ซ้ำ

### Full-stack coverage และภาษา

แสดง Next.js เป็น tool เดียวในรายการ หน้า responsibility view แสดง frontend = Next.js และ backend = “Included with Next.js” แบบ derived coverage ไม่ใช่ dropdown ที่เลือก Next.js ซ้ำ ไม่คิดเป็นสอง tools; เมื่อตั้ง explicit backend ให้เปลี่ยนเป็น “Separate backend” พร้อมอธิบายสิ่งที่เปลี่ยน

React+FastAPI ต้องบอกว่า Python เป็น **backend language** และ React frontend ใช้ภาษาที่ authored metadata รองรับ ไม่เพิ่ม language slot ที่สองเพื่อให้ภาพดูครบ แสดง required/optional/covered/missing จาก profile หรือ authored stack ที่มีจริง ไม่สร้าง progress “8/8 complete” เพราะทุกโปรเจกต์ไม่ได้ต้องใช้ครบแปด roles

### Unknown, no result และ URL recovery

| กรณี | ข้อเสนอ UX | ขอบเขตที่ต้องรักษา |
| --- | --- | --- |
| Unknown noncritical | Neutral notice + reason/scope/date และสิ่งที่ยังต้องตรวจ | Ready result ยอมได้ตาม contract; ไม่เรียก compatible |
| Unknown critical / incompatible | ห้ามอยู่ใน ready recommendation; ใน Builder แจ้งยังมีจุดที่ต้องแก้ | Reviewer รับให้ Builder เก็บ/แชร์ valid canonical exploratory selections ได้ แต่ไม่เรียก recommendation หรือรับรองว่าใช้งานได้ |
| `insufficient-data` | “We don’t have enough reviewed information to recommend a complete stack for this project.” แสดง missing roles เมื่อมีและอธิบายว่าเป็นช่องว่างข้อมูล | ไม่โทษผู้ใช้ ไม่เปลี่ยนคำตอบให้อัตโนมัติ ไม่บอกว่าการสร้างโปรเจกต์เป็นไปไม่ได้ |
| No result actions | Edit project details / Explore tools; ถ้า missingRoles ว่างให้แสดง message ที่ระบบให้ | Contract ยังไม่มี structured exclusion reasons ห้ามเดาว่าคู่ใดทำให้ไม่มีผลจาก missingRoles เพียงอย่างเดียว |
| Network/query failure | “We couldn’t load the catalog” + Retry และรักษาคำตอบ | แยกจาก insufficient-data; error contract จาก S10 ยังต้องยืนยัน |
| Shared URL มี invalid bindings | Summary “Some selections could not be restored” + issues ผูกกับ role, เก็บ valid selections | Unknown slug/duplicate-role ต้องให้เลือกใหม่ ไม่แทนด้วย tool อื่นเงียบ ๆ; แจ้ง discarded issues ก่อน copy clean state และไม่รายงาน success หาก clipboard ล้มเหลว |
| Oversized/invalid state ทั้งชุด | หน้า recoverable empty builder พร้อมคำอธิบายและ Start again | ไม่ render invalid values เป็น accepted selections หรือ copy กลับเป็น canonical state |

Builder share ที่ reviewer รับคือแชร์ canonical valid selections แม้ยังมี unknown/incompatible พร้อม notice ว่าเป็น exploratory stack; compatibility ต้องคำนวณใหม่เมื่อ restore และ metadata อาจเปลี่ยนตาม contract ไม่มีการรับรอง freeze/version ของ facts ใน URL ลิงก์เป็น snapshot ของ choices ไม่ใช่ certificate ว่าใช้ได้ การแจ้ง restored/discarded issues ต้องเกิดก่อน copy clean state แต่ไม่เพิ่ม modal confirmation ทุกครั้งโดยไม่มีเหตุผล

## 6. จุดเริ่ม wireframe และชุดส่ง developer

เมื่อเข้าสู่รอบออกแบบ ให้เริ่มจาก wireflow และ wireframe ระดับต่ำตาม contract ก่อนเลือก visual direction ตามลำดับ D05–D07 → D08 ของแผนเดิม เสนอเริ่มตรวจจุดเสี่ยงที่ **mobile Recommendation decision view** สองสถานะคู่กัน: result ที่มี setup conditions กับ insufficient-data แล้วทำ Builder coverage/restore ต่อ เหตุผลคือพิสูจน์ความเข้าใจขอบเขตระบบก่อนสร้าง hero ที่สัญญาเกินความจริง ตามด้วย Compare ของ React/Next.js, Explore/Detail และ Home/Wizard; ใช้ 3 sample architectures เดิมเป็น boundary cases ไม่เอา sample static stacks ไปอ้างเป็น engine output

จากนั้นนำ A/B มาเทียบบน content/scenario เดียวกัน โดยใช้ **Home + Results บน desktop/mobile** เป็นหน้าหลักของ concept presentation และใช้ Explore/Compare/Builder wireframes เสริมเพื่ออธิบายความต่างของ interaction ให้ Jirawat เลือกแนวก่อน high fidelity และ tokens ไม่ต้องทำครบทุกชุดหน้า × viewport × theme เป็น 16 frames ก่อนเลือก; แสดง palette light/dark และตัวอย่างที่เพียงพอต่อการตัดสินใจให้ครบ รอบ consultation นี้แก้เฉพาะแผน ยังไม่เริ่ม wireframe หรือสร้าง Figma จริง

ลำดับทดลองความเสี่ยงนี้ต่างจากลำดับส่ง implementation: developer ยังต้องผ่าน gates เดิม ชุดต่อไปนี้เป็นข้อเสนอ handoff ทีละชุด ไม่ได้อนุญาตเริ่ม code:

| ชุด | สิ่งที่จะส่ง | Dependency / acceptance ก่อน developer รับ |
| --- | --- | --- |
| H0 — Contracts for presentation | State vocabulary, evidence hierarchy, DTO→UI matrix, navigation/role/score decisions | Reviewer ปิดคำถามด้านล่าง; ไม่มี invented fields/statuses และ preserve publication boundary |
| H1 — Foundation | Selected visual system + shell + primitives + recovery pattern | Jirawat เลือก concept; keyboard/focus/mobile/theme specs ครบ; ใช้ foundation gate เดิม |
| H2 — Read & discover | Home/Explore/Technology Detail + content states + evidence disclosure | S08-B/S09/S10/S11 และ M2 gate ตามแผนกลางผ่าน; published reader ไม่ fallback เป็น draft; Home ไม่อ้างว่าฟีเจอร์ปลายทางที่ยังไม่พร้อมใช้งานแล้ว |
| H3 — Evaluate examples | Stack list/detail และ Compare | Published source/relations/criteria พร้อม; role differences ไม่ถูกบิดเป็น winner; predefined presets มีข้อมูลจริง |
| H4 — Recommend | Wizard + ready 1–3 + insufficient-data + explanations | S18–S19 actual engine proof/required roles/relevance/score explanation และ error boundary พร้อม |
| H5 — Compose & share | Builder/coverage/strict restore/URL issues + Favorites | Recommendation/template→Builder mapping ผ่าน; persistence semantics และ share policy รับแล้ว; browser back/reload/copy tests ตาม phase |
| H6 — Learn & complete | Learning/progress/official resources + About + ตรวจ release copy อีกครั้ง | Stable step IDs, published reciprocal links และ storage behaviors พร้อม; ตรวจ Home CTAs ตาม feature availability ก่อน release ไม่เลื่อน Home ทั้งหน้าออกจาก H2 |

H0–H6 เป็นชื่อชุดออกแบบ ไม่แทน engineering phase IDs และไม่เปลี่ยน dependency graph กลาง หน้า Home wireframe ทำหลัง proof ของ core flow แต่ marketing copy ที่บอกว่าใช้งานอะไรได้ต้องจบตาม release availability จริง

## 7. คำถามรอบแรกและคำตอบ reviewer รอบ 2

| ประเด็นที่ถาม | คำตอบ reviewer / disposition |
| --- | --- |
| Coverage ของเก้า project types และ availability | เก้า profiles เป็นปลายทางของ scope; V1 ใช้ actual engine insufficient-data ไม่ disable ประเภทงานหรือเดา availability จาก sample หากจะเพิ่ม availability ต้องมี contract แยก จึงถอนข้อเสนอให้แสดง availability ก่อน wizard ใน V1 |
| Compare ข้าม category และ criteria relevance | ใช้ shared eligible role/task ได้ ไม่ hard-block React/Next.js; author/review criteria ใน S16/S17; internal fixture ไม่ใช่ published preset |
| No-result detail ที่ contract คืนไม่ครบ | ใช้ message/missingRoles ตาม contract ไม่มี rejected candidates หรือ exclusion reason ที่ระบบยังไม่คืน |
| Exploratory Builder sharing | แชร์ valid canonical choices ที่มี unknown/incompatible ได้พร้อม notice; ไม่แชร์ invalid bindings; แจ้ง discarded URL issues ก่อน copy clean state; clipboard fail ไม่แสดง success |
| Query/presentation mapping | S10 final DTO ยังเปิด ใช้ canonical reviewed fields เป็นฐานและระบุ proposed/blocked ชัด; ไม่ parse prose หรือเติม fields เอง ไม่เปิด DB ทำ mock |
| Skip/default assumptions | แสดง effective assumption ก่อน submit และใน answer summary; Back/Edit รักษาค่า; enum/default ต้องตรง contract ไม่สร้างใหม่ |

ข้อทักท้วงเพิ่มเติมที่รับแล้ว: A/B มีฟีเจอร์และ destinations เท่ากัน ใช้ content/scenario เดียว; Compare/Builder มีทางเข้าตรงทั้ง desktop/mobile; ไม่มี custom global command palette; unknown แยกจาก brand/success; Home อยู่ H2; และต้องให้ Jirawat เลือก concept ก่อน high fidelity ไม่ถือว่างาน SQL/engine ถูกปลด gate จากการตอบรอบนี้

## 8. Proposal ที่พร้อมนำเสนอ Jirawat

ข้อเสนอคือ **A — Guided field guide** ในกลุ่มสี ink/blue/cyan เพราะช่วยอ่านเหตุผลและข้อมูลยาวได้เป็นลำดับ เทียบกับ **B — Decision workbench** ในกลุ่ม ink/violet ที่เน้นสแกนและแก้หลายตัวเลือกพร้อมกัน ทั้งคู่มี light/dark, ฟีเจอร์ครบเท่ากัน และ semantic states เดียวกัน

สิ่งที่ยังเป็นการตัดสินใจของ Jirawat คือเลือกแนวประสบการณ์ก่อน high fidelity ไม่ถาม audience, HEX, font, padding หรือเว็บตัวอย่างซ้ำ และไม่ถือว่ารายการสีที่ชอบเป็นคำสั่งเลือก default theme ผู้ออกแบบรับผิดชอบรายละเอียดเหล่านั้นภายในแนวที่เลือก

ชุดนำเสนอใช้ Home + Results บน desktop/mobile เป็นหน้าหลักตาม [ข้อเสนอสำหรับ Jirawat](../planning/2026-10-16-design-proposal.md) พร้อม wireframe เสริม Explore/Compare/Builder ใช้ scenario เดียวสามแบบ: integrated Next.js, React+Python และ Python API รวม insufficient-data หนึ่งกรณี เพื่อเทียบ A/B อย่างตรงไปตรงมา ก่อนเลือกแนวสำหรับ high fidelity/tokens สำหรับรอบนี้มีเพียงข้อเสนอข้อความและ palette ยังไม่มี wireframe/Figma screens/prototype ที่สร้างในรอบนี้ และไม่มีผล research ผู้ใช้

## รอบถัดไป

รอบถามตอบกับ reviewer ปิดประเด็นเชิงพฤติกรรมหลักแล้ว แผนพร้อมให้ reviewer นำเสนอ Jirawat เมื่อเริ่มรอบออกแบบจึงทำ wireflow/wireframe ระดับต่ำก่อน นำ A/B มาเทียบ แล้วให้ Jirawat เลือกทิศทางก่อน high fidelity/tokens งาน DTO/criteria/profile ที่ยังรอ implementation ระบุ dependency ไว้ ไม่อ้างว่าปิดแล้ว ไม่มีการเริ่ม Figma หรือ app implementation จากการมีเอกสารฉบับนี้
