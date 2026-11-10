# DEVSTACK — ผลศึกษาโปรเจกต์เพื่อออกแบบ

วันที่ 2026-10-14 · สถานะ: วิเคราะห์เอกสาร/source และเปิดตรวจภาพ baseline 4 ภาพแล้ว; ยังไม่ใช่ผลวิจัยผู้ใช้หรือ full accessibility audit

## ข้อสรุปด้านผลิตภัณฑ์

คุณค่าหลักของ DEVSTACK คือช่วยให้ผู้ใช้เลือก Stack แล้วอธิบายเหตุผลของตัวเองได้ การค้นพบเทคโนโลยีเป็นทางเข้า ส่วนผลลัพธ์ที่ต้องออกแบบให้ไปถึงคือ Stack ที่เข้าใจบทบาท ข้อแลกเปลี่ยน และขั้นตอนเริ่มเรียน

เสนอให้ให้น้ำหนักมือใหม่และนักศึกษาที่มีโจทย์โปรเจกต์ก่อน โดยยังให้คนที่รู้ชื่อเครื่องมือเข้าถึง Explore และ Compare ได้ตรง ข้อนี้เป็นสมมติฐานการจัดลำดับ UX จาก brief ต้องตรวจด้วยการทดลองใช้ภายหลัง

## หลักฐานและขอบเขตการตรวจ

| แหล่ง | สิ่งที่ใช้ตัดสินใจ |
| --- | --- |
| `DEVSTACK_CODEX_PROJECT_PLAN.md` | กลุ่มผู้ใช้, 5 แกน Explore/Learn/Compare/Recommend/Build, MVP, tone, ข้อจำกัด |
| `tasks/plan.md`, `tasks/todo.md` | Neon เป็นแผนปัจจุบัน, Learning Paths อยู่ใน delivery scope, foundation gates ยังเปิด |
| `docs/handoffs/2026-10-04-claude.md` | ผลทดสอบในอดีตและงานค้าง ใช้เป็นบริบท ไม่ถือว่าเป็นผลทดสอบวันนี้ |
| `src/app/`, `src/components/` | หน้าจอที่มีจริง, navigation, preview, primitives, states |
| `src/types/domain.ts`, `src/data/catalog.ts` | ฟิลด์ที่หน้าจอใช้ได้จริง, ขนาดข้อมูล, เนื้อหาที่ยังต้องตรวจ |
| `src/lib/recommendation.ts`, `src/lib/builder-url.ts`, `src/db/queries.ts` | ข้อจำกัดของ explanation, role mapping, relations และ URL |

ตรวจจำนวนโดย import catalog exports จริง: 72 technologies / 14 categories / 12 stacks / 6 comparison presets / 8 learning paths / 7 compatibility rules ไม่มีการเชื่อมต่อหรือแก้ฐานข้อมูลในงานนี้

อ่าน source ของหน้าและ shared components และจับภาพด้วย Playwright ที่ติดตั้งอยู่ผ่าน local preview port 3200 สำเร็จ หลัง sandbox บล็อก localhost และ CLI ที่ต้องโหลดเพิ่มติดข้อจำกัด network เปิดตรวจภาพทั้ง 4 ภาพแล้ว:

| Route / viewport / theme | หลักฐานภาพ | สิ่งที่สังเกตได้ |
| --- | --- | --- |
| Home / 1280×900 / light | [Desktop Home](../../output/playwright/design-home-desktop-light.png) | Hero สองคอลัมน์อ่านลำดับได้ แต่เนื้อหาเน้นคำอธิบายบริการและจำนวนรายการ ยังไม่มีตัวอย่างผลการเลือก Stack |
| Home / 375×812 / light | [Mobile Home](../../output/playwright/design-home-mobile-light.png) | CTA เรียงเต็มความกว้าง; ต้องเลื่อนผ่าน intro และข้อมูลจำนวนมากก่อน workflow; แถบ Learn ด้านล่างไม่มี View paths |
| Home / 768×1024 / dark | [Tablet Home](../../output/playwright/design-home-tablet-dark.png) | Header ยังใช้ desktop nav, hero เรียงหนึ่งคอลัมน์; เก็บ breakpoint นี้ไว้ตรวจเมื่อเพิ่ม Build ใน nav |
| Explore / 1280×900 / dark | [Explore preview](../../output/playwright/design-explore-desktop-dark.png) | หน้าที่แสดงจริงยังเป็น foundation preview และข้อความความพร้อมทาง implementation |

ภาพบันทึกจาก development mode จึงมี Next.js dev indicator บางภาพ ไม่ถือเป็น UI ของผลิตภัณฑ์ ไฟล์ภาพอยู่ใน output ที่ Git-ignore เก็บร่วม workspace หากต้องส่งต่อ การตรวจ menu interactions, focus, states, zoom และทุก combination ของ viewport/theme ยังเป็นงาน D01 ที่เหลือ ไม่มีข้อสรุปว่า accessibility/responsive ผ่านทั้งหมด

## สถานะหน้าจอ

| Surface | สถานะใน source | สิ่งที่ต้องออกแบบ |
| --- | --- | --- |
| Home `/` | มี hero, CTA, จำนวน catalog และลิงก์ workflow | จุดเริ่มจากโจทย์, ตัวอย่างผลลัพธ์ที่น่าเชื่อถือ, ทางลัดสำหรับผู้ใช้แต่ละแบบ |
| Explore `/technologies` | FeaturePreview | Search, filters, sorting, results, compare selection |
| Technology detail `/technologies/[slug]` | ยังไม่มี route | บทบาท, เหมาะ/ไม่เหมาะ, ทางเลือก, official resources, ต่อไป Stack/Compare |
| Stacks `/stacks` | FeaturePreview | รายการที่กรองตามเป้าหมายและความยากได้ |
| Stack detail `/stacks/[slug]` | ยังไม่มี route | แผนผังหน้าที่, เหตุผล, ข้อแลกเปลี่ยน, เปิดใน Builder |
| Compare `/compare` | FeaturePreview | เลือก 2–3 รายการ, เปรียบเทียบตามบริบท, mobile reading |
| Recommend `/recommend` | FeaturePreview | Wizard 4 กลุ่มคำถาม, กลับแก้คำตอบ, ผลลัพธ์และคำอธิบาย |
| Builder `/builder` | FeaturePreview | เลือกตาม role, compatibility, เปลี่ยน/ลบ, แชร์/restore |
| Favorites `/favorites` | Empty state | รายการที่บันทึก, การลบ, local-only notice และ storage failures |
| Learning `/learning-paths` | FeaturePreview | รายการเส้นทาง, prerequisite, outcome, ต่อจาก Stack |
| Learning detail `/learning-paths/[slug]` | ยังไม่มี route | ขั้นตอน, resource, progress, reset |
| About `/about` | FeaturePreview | วิธีทำงาน, ขอบเขตคะแนน, ความไม่แน่นอน, local data |
| Shared shell/states | มี theme, nav, footer, loading/error/not-found | รักษาสัญญา accessibility และเพิ่ม feature-specific recovery |
| `/ui-audit` | เครื่องมือตรวจภายใน เปิดด้วย env flag | ใช้ตรวจ primitives; ไม่รวมใน public navigation |

## ปัญหาที่มีผลต่อดีไซน์

| ลำดับ | หลักฐาน | ผลต่อผู้ใช้ | แนวทางออกแบบ |
| --- | --- | --- | --- |
| P0 | Recommend UI ยังไม่มี; logic เลือกตามอันดับ role และยังไม่ตรวจ compatibility | ผลลัพธ์อาจดูมั่นใจกว่าหลักฐาน | ออกแบบผลลัพธ์พร้อม reasons/trade-offs/unknown/ไม่พอสร้าง Stack; ต้องผ่าน engine fixtures ก่อนเชื่อมข้อมูลจริง |
| P0 | คะแนนตั้งต้นจำนวนมากอิงระดับ difficulty; คำอธิบายและ URL หลายรายการสร้างจาก template | ตัวเลขและลิงก์อาจชวนเข้าใจผิด | ต้องมี content verification; ไม่ใช้คะแนนเป็น benchmark หรือความน่าจะเป็น; ไม่สร้างคำว่า “verified” โดยไม่มีข้อมูลรองรับ |
| P0 | Recommendation มี `fullstack`/`hosting`; Builder URL มี `frontend`/`backend`/`deployment` | เปิด recommendation ใน Builder แล้วบทบาทอาจหายหรือซ้ำ | กำหนด role mapping และกรณี framework ทำได้หลายหน้าที่ก่อนวาด flow ฉบับสุดท้าย |
| P0 | มี compatibility rule เพียง 7 คู่ และ query เทคโนโลยีคืน relations เป็น arrays ว่าง | มีคู่ที่ยังอธิบายไม่ได้จำนวนมาก | เพิ่ม neutral state “Not checked” พร้อมเหตุผล ไม่ใช้สีเขียวเป็น default |
| P1 | Home CTA หลักไปยังหน้า preview; Home เล่า workflow แต่ยังไม่แสดงผลการตัดสินใจ | ผู้ใช้ยังพิสูจน์คุณค่าผลิตภัณฑ์ไม่ได้ | ออกแบบ golden path แบบครบ: project → reasons → edit → share |
| P1 | Desktop header ไม่มี Builder โดยตรง แต่ mobile menu มี | การหาฟีเจอร์แตกต่างตามอุปกรณ์ | จัด navigation ให้เข้าถึง Builder ได้สม่ำเสมอทุกขนาด |
| P1 | ลิงก์ “View paths” ใน Home ซ่อนใต้ `sm` | แถบ Learn ไม่มี action เดิมบนมือถือ | วาง action ที่เข้าถึงได้ทั้งสองขนาดและทดสอบ destination |
| P1 | หน้าปัจจุบันใช้ข้อความเรื่อง implementation เช่น “foundation is ready” | ข้อความไม่ช่วยทำงานของผู้ใช้ | แทนด้วย task-specific guidance เมื่อฟีเจอร์พร้อม; แบบใหม่ใช้ copy ของผลิตภัณฑ์ |
| P1 | 5 ใน 8 Learning Paths มี 4–5 ขั้น แผนปัจจุบันต้องการ 6–10 | ถ้าออกแบบจากชื่อ feature อย่างเดียวจะมองข้ามเนื้อหา | ทำ content matrix ก่อน high fidelity และรองรับ 6–10 ขั้นกับชื่อยาว |
| P2 | CSS ระบุ Inter แต่ root layout ไม่มี font loader | Figma และเว็บอาจแสดงคนละฟอนต์ | ยืนยัน rendered font และวิธีโหลดก่อนล็อก typography |

รายการข้างต้นเป็นข้อค้นพบจาก source ไม่ใช่ผลทดสอบว่าผู้ใช้ทุกคนจะมีปัญหานั้น และยังไม่ใช่ bug fixes ที่ลงมือแก้แล้ว

## ผู้ใช้และเส้นทางที่ต้องออกแบบ

| กลุ่ม/สถานการณ์ | คำถาม | ทางเข้าและผลลัพธ์ | ความเสี่ยง |
| --- | --- | --- | --- |
| มือใหม่มีไอเดียโปรเจกต์ | ต้องใช้อะไรและเริ่มตรงไหน | Home → Recommend → Results → Builder → Learning | ไม่เข้าใจศัพท์, เชื่อคะแนนอย่างเดียว, เพิ่มเครื่องมือเกินจำเป็น |
| Junior มี shortlist | ต่างกันอย่างไรสำหรับงานนี้ | Explore → Detail → Compare → Stack/Builder | เปรียบเทียบคนละหน้าที่, ตารางกว้างจนอ่านมือถือไม่ได้ |
| นักพัฒนารู้ Stack คร่าว ๆ | เปลี่ยนบางตัวแล้วมีผลอะไร | Stacks → Detail → Builder → Share | role mapping ไม่ตรง, warning ไม่อธิบาย, state หายเมื่อย้อนกลับ |
| คนกลับมาเรียนต่อ | ค้างขั้นไหนและทำอะไรต่อ | Favorites/Learning → Detail → Resume | เข้าใจผิดว่าข้อมูล sync ข้ามเครื่อง, progress หายโดยไม่อธิบาย |

## สิ่งที่คงไว้และสิ่งที่ยังเป็นข้อเสนอ

คง product truth: ชื่อ DEVSTACK, English copy, no login, rule-based engine, share URL, local preferences, ทั้งสอง theme และ responsive layout ใช้แผน delivery ล่าสุดเมื่อขัดกับ brief เก่าเรื่อง database/ภาษา implementation

โทนที่มีอยู่เป็นพื้นสว่างอมเขียวและ accent เขียว พร้อม dark theme ถือเป็น baseline ที่ยัง provisional ตาม checklist ไม่ถือว่าได้รับอนุมัติให้เป็น brand ถาวร การจัดองค์ประกอบ สีและฟอนต์สุดท้ายจะตัดสินจาก concept บนหน้าที่ใช้ข้อมูลจริง

คำแนะนำจาก UI/UX Pro Max รอบแรกจับหมวด entertainment ผิดบริบท จึงไม่ใช้ รอบที่สองจับ developer documentation และให้แนว minimal/grid/อ่านง่ายได้ตรงขึ้น แต่โครง FAQ/support CTA ไม่เหมาะกับ DEVSTACK จึงใช้เพียงหลักการ readability และระบบตัวอักษรเป็นตัวเลือกทดลอง ไม่คัดลอก design system อัตโนมัติ

## งานศึกษาที่ยังต้องทำ

1. ตรวจ baseline ต่อจากภาพที่มี: menu/focus/preview states ที่ 375/768/1280px ทั้ง light/dark และ zoom; แยก observation ออกจากข้อเสนอ
2. ศึกษาตัวอย่างผลิตภัณฑ์จริง 3 กลุ่ม: technology directory, tool comparison, guided configurator บันทึก URL/วันที่/ภาพเฉพาะ pattern ที่ใช้ตอบคำถาม UX; ยังไม่ได้ทำ competitor research ในรอบนี้
3. ทำ content sample 8–12 technologies, 3 stacks และ 1 learning path ให้มีข้อมูลและแหล่งอ้างอิงครบก่อนนำไปใช้กับ prototype สำคัญ
4. ทดสอบ scenario กับผู้ใช้เป้าหมายเมื่อมีผู้เข้าร่วม: ไม่มีผู้เข้าร่วมให้รายงานเป็น heuristic walkthrough แยกจาก usability test

## ข้อเสนอที่ตัดสินใจต่อได้โดยไม่ต้องถามรายละเอียดเล็กน้อย

- เริ่ม wireframe จาก Recommend Results, Explore และ Builder เพื่อแก้ความเสี่ยง ก่อนขยายกลับไป Home
- ให้ primary CTA เป็น “Find my stack”; Explore เป็นทางเข้าตรงสำหรับคนรู้ชื่อเครื่องมือ
- ให้คะแนนแสดง “Match score” พร้อมสเกลและคำอธิบาย; ไม่ใช้วงแหวนเปอร์เซ็นต์เป็นจุดนำของผลลัพธ์
- แสดงคำอธิบายศัพท์ติดบริบท เช่น ORM ในบริเวณที่เลือกใช้งาน
- ใช้ task-based navigation และ component system เดียวกัน แทนการออกแบบแต่ละหน้าขาดจากกัน

การเลือก brand ใหม่, ลด scope, เปลี่ยนระบบข้อมูล หรือเพิ่ม account เป็นการตัดสินใจระดับผลิตภัณฑ์ ต้องเปิดประเด็นเมื่อมีเหตุผลจริง ไม่สมมติว่าได้รับอนุมัติจากแผนดีไซน์นี้
