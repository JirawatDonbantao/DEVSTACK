# DEVSTACK — Design task checklist

> สถานะอ่านต่อ ณ 23 ตุลาคม 2026: ใช้ [ดัชนีออกแบบ](README.md) และ [สถานะกลาง](../../tasks/todo.md) ก่อน. เนื้อหาด้านล่างเป็นแผน/checklistตั้งต้นตามวันที่; ชุดภาพหลักและสเปกสามหน้าแรกส่งแล้ว แต่ไม่ปิดD01–D17ทั้งหมดหรือยืนยันUI runtimeจากภาพ.

วันที่ 2026-10-14 · งานออกแบบแยกจาก implementation tasks 1–52 เดิม

## เสร็จในรอบศึกษาและวางแผน

- [x] อ่าน brief, delivery plan/checklist, handoffs และ Git status
- [x] ตรวจ source ของ routes, shell/theme, domain, catalog และ decision logic ที่เกี่ยวข้อง
- [x] ตรวจจำนวน catalog จาก exports จริงและระบุ content gaps
- [x] บันทึก product context, discovery, screen inventory และ design plan
- [x] กำหนดลำดับงาน, dependencies, acceptance และขอบเขต Figma
- [x] จับภาพและเปิดตรวจ baseline 4 ภาพ: Home 1280 light / 375 light / 768 dark และ Explore 1280 dark; หลักฐานอยู่ใน discovery
- [ ] ปิด D01: menu/focus/states/zoom และ viewport-theme combinations ที่เหลือ ยังไม่อ้าง full responsive/accessibility pass

## งานที่ต้องดำเนินการ

| ID | งาน / ผลส่งมอบ | Acceptance และวิธีตรวจ | Dependency | ขนาด |
| --- | --- | --- | --- | --- |
| D01 | Baseline visual audit: Home/menu/preview/states | จับภาพและเปิดตรวจ 375/768/1280px light/dark; บันทึก viewport, route, ข้อจำกัด ไม่อ้างผลย้อนหลัง | Discovery | S |
| D02 | Pattern research: directory/comparison/configurator | 3 ตัวอย่างมี URL/วันที่และ pattern ที่ตอบโจทย์; แยกสิ่งที่ยืม/ไม่ใช้และเหตุผล | Discovery | S |
| D03 | Content และ role matrix | 8–12 technology samples, 3 stacks, 1 path; ตรวจแหล่งข้อมูล; บันทึก mapping fullstack/hosting/Builder และ unknown compatibility | Discovery | M |
| D04 | IA + core wireflows | 3 entry journeys ต่อถึงผลลัพธ์และกลับแก้ได้; navigation ทุกขนาดเข้าถึง feature เท่ากัน; trace กับ route inventory | D01, D03 | S |
| D05 | Results → Builder wireframe | เหตุผล/trade-offs, edit answers, replace role, unknown และ share failure ครบ; walkthrough 2 sample stacks | D04 | M |
| D06 | Explore → Detail → Compare wireframe | Search/filter/clear, detail, compare 2–3, limit และ mobile reading ครบ; walkthrough shortlist scenario | D04 | M |
| D07 | Home + Wizard wireframe | CTA เข้า core flow, 4 question groups, optional skip, back preserves answers; walkthrough beginner scenario | D05, D06 | M |
| D08 | Visual concept comparison | 2 แนวใช้ content เดียวบน Explore/Results desktop/mobile; บันทึกข้อเลือกจาก readability/task clarity/feasibility | D02, D05, D06 | M |
| D09 | Figma foundations | Semantic variables light/dark, type/spacing/focus; ตรวจ contrast และ font availability; บันทึก decision ที่เลือกแล้ว | D08 | S |
| D10 | Shared/domain components | Variants สำหรับ state ที่ใช้จริง; instances บนตัวอย่างหน้าปรับตาม component ได้; ไม่มี UI raster ทดแทน layers | D09 | M |
| D11 | High fidelity discovery | Home/Explore/Technology Detail desktop/mobile + states; ตรวจ long content และ route/action mapping | D07, D10 | M |
| D12 | High fidelity recommendation | Wizard/Results desktop/mobile + empty/partial/error; คำอธิบายตรง inputs และข้อมูลที่ใช้ใน prototype | D05, D07, D10 | M |
| D13 | High fidelity decision tools | Builder/Compare desktop/mobile; statuses อ่านได้โดยไม่อาศัยสี; role/URL contracts มี annotation | D03, D05, D06, D10 | M |
| D14 | Stack list/detail + Favorites | Template → Builder ส่ง role ครบ; add/remove/local storage states; links มีปลายทาง | D10, D13 | M |
| D15 | Learning list/detail + About | Path 6–10 steps, progress/reset/storage states; About อธิบาย scoring/limits ถูกต้อง | D03, D10 | M |
| D16 | Prototype assembly + scenario validation | เชื่อม 3 core journeys; ตรวจ dead ends/back/recovery; แยก human usability evidence จาก heuristic walkthrough | D11–D15 | M |
| D17 | Handoff + bounded QA | ตรวจภาพทุก screen family desktop/mobile/light/dark หนึ่งรอบ แก้รวมและยืนยันอีกหนึ่งรอบ; ส่ง Figma links, tokens, state/data mapping และ residual issues | D16 | M |

S = หนึ่งผลส่งมอบขนาดเล็ก; M = flow หรือกลุ่มหน้าที่สัมพันธ์กันหนึ่งชุด ขนาดเป็นขอบเขตงาน ไม่ใช่การรับประกันระยะเวลา แต่ละงานแก้เอกสารหรือ Figma sections ของตนประมาณ 1–3 แห่ง

## Checkpoints

- [ ] หลัง D03: หลักฐานและ content sample พร้อม ข้อจำกัด engine/role mapping ถูกบันทึก
- [ ] หลัง D07: core flow เดินครบก่อนลงรายละเอียดภาพ
- [ ] หลัง D10: ทิศทางและระบบ component สอดคล้อง ไม่มีค่าที่ขัดกันระหว่าง theme
- [ ] หลัง D15: MVP screen/state coverage ครบ ไม่ตัด Learning/Recommendation โดยเงียบ ๆ
- [ ] หลัง D17: editable Figma/prototype/handoff พร้อม; ปัญหาสำคัญที่ยังค้างระบุชัด

## แยกเกณฑ์ design ออกจาก engineering

## อัปเดตรอบ wireframe 01 — 2026-10-17

- [x] ส่ง IA / route-state map / 3 entry journeys ระดับร่างใน [wireframe artifact](wireframes/README.md)
- [x] สร้าง editable Figma 10 frames และ HTML fallback แยกต่างหาก พร้อม [handoff](../handoffs/2026-10-16-design-wireframes.md)
- [x] ตรวจ HTML preview ทั้ง 10 ภาพ, ไม่มี horizontal overflow/page JS errors, เดิน core navigation และทางกลับถึงกันได้; เป็น static specimen ไม่ใช่ form/engine proof
- [ ] ตรวจ Figma หลังแก้ layout ด้วยภาพจริง: structural overlap check ผ่าน แต่ screenshot หลังแก้ติด Starter MCP quota; ภาพก่อนแก้อยู่ wireframes/figma-before-fix/ ไม่ใช่ final
- [ ] Reviewer รับ D04; D01 ยังไม่ครบ ไม่ปิด dependency จากการมีภาพร่าง
- [ ] เติม D05 role chooser/replacement/unknown/share failure และ walkthrough ให้ครบ
- [ ] เติม D06 Explore/Detail/Compare screens; รอบนี้เป็น wireflow supplement
- [ ] เติม D07 options/edit/skip/back interactions; รอบนี้มี Home และ four-group question layout เท่านั้น
- [ ] เริ่ม D08 หลังตรวจ structure: ใช้ Home/Results เป็นหน้าหลักเทียบ A/B พร้อม supporting wireframes ตาม proposal ล่าสุด; ยังไม่เลือก concept หรือเริ่ม tokens/high fidelity

ไม่มีการปิด D04–D08 ทั้งงานจาก checkpoint นี้ และไม่เปลี่ยนสถานะ engineering tasks. ภาพ preview-* เป็น HTML ไม่ใช่ Figma export.

## เกณฑ์ engineering คงเดิม

การผ่าน checkpoint นี้ไม่ปิดงานใน `tasks/todo.md` อัตโนมัติ เมื่อถึง implementation ต้องปิด foundation/DB gates เดิม อ่านคู่มือ Next.js ที่ติดตั้ง และตรวจ logic, persistence, accessibility, responsive และ runtime ด้วยข้อมูลจริงอีกครั้ง
