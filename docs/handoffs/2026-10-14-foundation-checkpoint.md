# DEVSTACK — Foundation UI checkpoint

จัดทำ 2026-10-14 (Asia/Bangkok) ใน `D:\Jirawat\Project\L\DEVSTACK`.

## ผลและจุดพัก

Task 5 และ Phase 1 UI checkpoint ผ่านการตรวจในเครื่องแล้ว พร้อมให้แชต reviewer ตรวจ diff ก่อนเริ่มงานฐานข้อมูล งานรอบนี้หยุดที่ UI checkpoint; Foundation remediation รวมยังเปิดอยู่ และ DEVSTACK ยังไม่ใช่ MVP ที่ใช้งานครบทุก feature.

ไม่มี commit, push, migration, seed, provisioning หรือ deployment. Branch ยังเป็น `main`, HEAD `fab628c` (`Initial commit`).

## งานเดิมก่อนเริ่ม

- `README.md` มี diff อยู่ก่อนเริ่ม (21 additions / 23 deletions); รอบนี้ไม่ได้แก้ไฟล์นี้.
- `docs/handoffs/README.md`, `2026-10-03-claude.md`, `2026-10-04-claude.md` เป็นไฟล์ untracked ที่มีอยู่แล้ว. คง handoff เก่าทั้งสองฉบับไว้; เพิ่มเฉพาะรายการใน index และรายงานฉบับนี้.
- `AGENTS.md`, `CLAUDE.md`, `tasks/`, brief ถูก ignore ตามเดิม. Checklist/plan ที่แก้ในรอบนี้ต้องเก็บพร้อม workspace.
- ผลตรวจใน handoff 4 ตุลาคมเป็นประวัติ ไม่ใช่หลักฐานสำหรับ checkpoint นี้.
- ระหว่างรอบนี้พบ `PRODUCT.md`, `docs/design/` และ Design planning track ใน `tasks/todo.md` กับ `tasks/plan.md` เพิ่มจากงานอื่น. ไม่ใช่ไฟล์/เนื้อหาที่จัดทำใน implementation รอบนี้; รักษาไว้และไม่แก้ design scope. UI Foundation proof นี้ไม่ปิด design tasks D01–D17.

## ปัญหาและสิ่งที่แก้

| จุด | ก่อนแก้ | หลังแก้ / หลักฐาน |
| --- | --- | --- |
| Progress | `5/10` ประกาศ 50% แต่แถบแสดง 5%; unknown ถูกแปลงเป็น 0 หรือ 100; ค่าเกิน custom max ขัดกับ ARIA | ใช้ max เดียวกันสำหรับภาพและ ARIA, clamp ค่าที่เป็น finite, ใช้ indeterminate สำหรับ null/undefined/NaN/Infinity. 11 unit cases และ browser ผ่าน |
| Drawer | ไม่ส่งต่อ content props; Vaul ปิด autofocus โดย default; เนื้อหายาวไม่จำกัดความสูง | ส่งต่อ props/ref/events, เปิด autofocus โดย default (override ได้), จำกัดด้วย `100dvh` และ scroll. Focus trap, Escape, restoration, last action ใน 375×360 ผ่าน |
| Select | รายการยาวล้น viewport (ขอบล่าง 1398px ใน viewport สูง 360px) | จำกัด Content/Viewport ด้วย Radix available-height; End ไป Tool 30 และเลือกได้ใน viewport เตี้ย |
| Toast | ไม่มีปุ่มปิดสำหรับ keyboard; normal colors แยกจาก tokens | เปิด `closeButton`, ใช้ normal surface/foreground/border tokens. Polite region, Alt+T, Tab และ Enter dismissal ผ่าน |
| Danger button | ข้อความขาวบน danger สีอ่อนใน dark theme มี contrast 2.21:1 | เพิ่ม `danger-foreground` token แยกตาม theme; rendered button และ core text pairs ผ่าน 4.5:1, ring on surface ผ่าน 3:1 |
| Not Found | Route ใช้ default `h2` แม้ EmptyState รองรับ `h1` | กำหนด `headingLevel={1}`; unknown route มี page heading และ Return home ใช้ได้ |
| Skip link | เลื่อนถึง main แต่ keyboard focus ไม่เข้า main | เพิ่ม `tabIndex={-1}` ที่ main; keyboard skip link ผ่านทั้งสอง projects |
| Test isolation | Testing Library cleanup ไม่ถูกติดตั้ง เพราะ Vitest globals ปิด | ติดตั้ง `afterEach(cleanup)` ชัดเจนใน test setup |

ไม่มีการแก้ Dialog, Input, Tabs, Accordion, Tooltip หรือ Skeleton โดยไม่จำเป็น: ตรวจการประกอบและพฤติกรรมของ wrappers ที่ติดตั้งจริงแล้ว. Radix Dialog ปัจจุบันไม่มี dangling description เมื่อไม่ส่ง description. Radix autofocus ข้าม links จึงเริ่ม mobile menu ที่ Close dialog; Tab วนไป Explore ได้.

## ไฟล์ของรอบนี้

Application changes:

- `src/components/ui/progress.jsx`, `drawer.jsx`, `select.jsx`, `toaster.jsx`, `button.jsx`
- `src/app/globals.css`, `layout.js`, `not-found.js`

Audit/testing:

- เพิ่ม `src/app/ui-audit/page.js`, `primitive-audit.jsx`
- เพิ่ม `src/components/ui/progress.test.jsx`, `e2e/primitives.spec.js`, `e2e/responsive.spec.js`
- แก้ `e2e/foundation.spec.js`, `src/test/setup.ts`, `playwright.config.js`

Records:

- `tasks/todo.md`, `tasks/plan.md` (ignored)
- รายงานนี้และ `docs/handoffs/README.md` (untracked เดิมพร้อมรายการใหม่)

ไม่มีการเปลี่ยน dependencies/lockfile หรือ database source. UI ยังคง JavaScript/JSX; logic/contracts ยังคง TypeScript.

อ่านคู่มือ Next.js 16.3.4 ที่ติดตั้งก่อนเขียน route/client code: `use-client.md`, `page.md`, `not-found.md`, `connection.md`, environment variables, route segment config และ Playwright guide ภายใต้ `node_modules/next/dist/docs/`. หน้า audit ใช้ `connection()` ตามคู่มือ runtime environment variables.

## ผลตรวจล่าสุด

| Check | ผล |
| --- | --- |
| `npm.cmd run lint` | ผ่าน 14 ตุลาคม |
| `npm.cmd run typecheck` | ผ่าน 14 ตุลาคม |
| `npm.cmd run test:run` | ผ่าน 14 ตุลาคม: 12 files / 33 tests |
| `npm.cmd run build` | ผ่าน 14 ตุลาคม: Next.js 16.3.4, static pages + dynamic `/ui-audit` |
| Production E2E | ผ่าน 14 ตุลาคม: 50 tests, Chromium + Pixel 7 Chromium emulation; ไม่มี skip/retry |
| Audit flag off smoke | ผ่าน: production response แสดง Not Found, ไม่มี fixture text, มี noindex |
| `git diff --check` | ผ่าน; Git แจ้ง LF→CRLF ตาม Windows config |
| Live Neon / integration / deployment | ไม่ได้ตรวจ ไม่มี development `DATABASE_URL` |

Production E2E ใช้ server ที่ Playwright สร้างใหม่ทุกครั้ง; `reuseExistingServer=false` ป้องกันการตรวจผิด instance/flag. `PLAYWRIGHT_PRODUCTION=1` เลือก `next start`; default ยังใช้ dev server. Browser errors/warnings และ page errors ของทุก connected route และ primitive fixture ต้องเป็นศูนย์. Node runner มีคำเตือน NO_COLOR/FORCE_COLOR ซึ่งเป็น tooling output ไม่ใช่ application console error.

Regression failures ก่อนแก้ยืนยัน Progress, Drawer prop forwarding, Select overflow, dark danger contrast, Toast dismissal, Not Found heading และ skip-link focus. ข้อผิดพลาดใน test ที่แก้ระหว่างตรวจ ได้แก่ ValidityState ต้องอ่าน property โดยตรง, Sonner hotkey focus เข้า list ก่อน toast, รอ Vaul animation ก่อนวัดขอบ, Tooltip ต้อง scroll เข้า viewport ก่อน keyboard focus และ production CSS ย่อ hex เป็น `#fff` ได้.

## ตรวจซ้ำ

รันจาก workspace นี้ใน PowerShell:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:run
npm.cmd run build
$env:PLAYWRIGHT_PRODUCTION = '1'
npm.cmd run test:e2e -- --workers=2 --reporter=line
Remove-Item Env:PLAYWRIGHT_PRODUCTION
```

Vite temp-file rename, browser processes และ localhost sockets ถูก sandbox จำกัดในเครื่องนี้. Commands ที่จำเป็นผ่านการอนุมัติให้รันนอก sandbox แล้ว. หนึ่งรอบ E2E ไม่ได้เริ่มรันเพราะ automatic approval review ติด usage limit; รอบที่กลับมาทำต่ออนุมัติได้และผ่านครบตามผลด้านบน.

เปิด fixture เพื่อตรวจด้วยตนเอง:

```powershell
$env:DEVSTACK_UI_AUDIT = '1'
npm.cmd run start -- --hostname 127.0.0.1 --port 3100
# Open http://127.0.0.1:3100/ui-audit
```

เมื่อไม่มี `DEVSTACK_UI_AUDIT=1` หน้า fixture ไม่ render. ตรวจ flag off เพิ่มด้วย local helper `node output/playwright/check-audit-disabled.cjs` (ignored artifact). เนื่องจาก `connection()` อยู่ใต้ loading boundary response ได้ status **200** พร้อม Not Found UI และ noindex (soft 404); ไม่อ้างว่า smoke นี้พิสูจน์ HTTP 404.

## Browser / keyboard evidence

- Matrix ทุก public route (`/`, `/about`, `/builder`, `/compare`, `/favorites`, `/learning-paths`, `/recommend`, `/stacks`, `/technologies`) และ audit ที่ 375/768/1280 × light/dark × desktop/touch emulation: หนึ่ง h1, theme ถูกต้อง, ไม่มี horizontal overflow หรือ application console errors/warnings.
- Form: labels, help description, native required validation, disabled controls และ Button-as-link.
- Select: Space/arrows/typeahead, ข้าม disabled item, Enter, Escape และคืน focus.
- Tabs/Accordion: roving focus, Home, linked panels, single expansion, Space/Enter.
- Dialog/Drawer: accessible title/description, optional description, focus trap, Escape/close action และ trigger restoration.
- Tooltip: keyboard focus ให้ description และ Escape ปิดได้.
- Progress/Skeleton: range/unknown/busy semantics และไม่มี keyboard stop เกินจำเป็น.
- Toast: polite notification region, Alt+T และปุ่มปิดด้วย keyboard.
- Shell: Skip link, mobile dialog loop/restoration, short landscape, navigation/reload, theme persistence, reduced motion.

Screenshots อยู่ `output/playwright/foundation/` (ignored): 24 Home/audit images และ 2 mobile-menu images. Accessibility trees แนบใน `test-results/`. ภาพตัวอย่างที่เปิดตรวจด้วยสายตา ได้แก่ Chromium Home light 375/1280, Home dark 768, audit light 375, audit dark 768/1280, mobile menu และ Pixel 7 Home dark 375. ตรวจ layout, text wrapping, control visibility และ focus ring; screenshot inspection เป็นตัวอย่าง ส่วน route matrix ตรวจทุก route ตามรายการด้านบน.

ตัวอย่างภาพ:

- [Desktop Home](../../output/playwright/foundation/chromium-home-light-1280.png)
- [Mobile Home](../../output/playwright/foundation/mobile-home-dark-375.png)
- [Mobile menu with focus](../../output/playwright/foundation/chromium-mobile-menu.png)
- [Primitive audit](../../output/playwright/foundation/chromium-audit-dark-768.png)

## ขอบเขตและงานถัดไป

นี่เป็น local UI Foundation proof บน Chromium; ไม่ใช่ NVDA/VoiceOver audit, Firefox/WebKit proof, physical-device test หรือ complete product journeys. Most feature pages ยังเป็น `FeaturePreview`; numbers/static catalog ไม่พิสูจน์ Neon.

ตรวจ environment โดยโหลด Next-style env แล้วรายงานเฉพาะ boolean: `databaseUrlConfigured=false`; มีเพียง `.env.example`. ไม่แสดง credentials. งานฐานข้อมูลที่ยังเปิด: schema domain constraints/stable learning-step keys, Next-style environment loading, atomic repeatable seed, server-only query boundary, explicit one-hour cache และ fresh-development-database integration proof.

ให้ reviewer ตรวจ diff, browser artifacts, reproduction และสถานะ checklist ก่อนรอบถัดไป. หลัง reviewer รับ UI checkpoint จึงวาง database remediation ตาม Tasks 8–12. ต้องมี development target ที่ยืนยันได้ก่อน migrate/seed; ไม่สร้างทรัพยากรเสียเงินหรือ deploy โดยพลการ.
