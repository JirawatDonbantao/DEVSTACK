# Discovery readiness — S10 / S13

25 ตุลาคม 2026 · DESIGN → REVIEW · ตรวจเอกสารและ source แบบอ่านอย่างเดียว

**ผลตรวจ:** สเปก Home → Explore → Detail พร้อมใช้เป็นฐานออกแบบ แต่ยังต้องรับ shared query/result contract ก่อนพัฒนา reader และ controls. ไม่มีเหตุให้รื้อ 47 ภาพหรือรอภาพใหม่. ข้อเสนอด้านล่างยังไม่ใช่ข้อตกลงกับ DEV และไม่แก้สเปกเดิมโดยอัตโนมัติ.

สถานะจาก [ศูนย์เอกสาร](../README.md) และ [บันทึกวันที่ 23](2026-10-23-next-session.md): B3 รับเฉพาะงานในเครื่อง; วันที่ 25 เริ่ม S09-A วางแผน. S10 public reader, S11 หลักฐานฐานข้อมูลจริง และสามหน้าที่เชื่อมข้อมูลยังไม่เสร็จ. [queries.ts](../../src/db/queries.ts) ยังเป็น legacy preview และปฏิเสธ configured DB; ไม่ใช่ implementation ของข้อเสนอนี้.

## สิ่งที่ล็อกแล้ว

อ้าง [สเปกวันที่ 21](../design/2026-10-21-discovery-implementation-spec.md), [ข้อแก้ที่รับแล้ว](2026-10-21-discovery-design.md) และ [design index](../design/README.md):

- ใช้ภาพเดิมและ canonical content; Explore เป็น Home primary. ซ่อน actions ที่ยังไม่พร้อม/Tools ที่ว่าง; direct URL ของฟีเจอร์ที่รู้จักมี unavailable + Explore; About/footer คงอยู่.
- Public แสดงเฉพาะ reviewed published content. Missing/unpublished ไม่เปิดเผยความต่าง; failure ไม่กลายเป็น Not found/empty/fixture fallback. เรียง A–Z โดยไม่ใช้ popularity ที่ไม่ได้วัด.
- ค้นหาข้อความเมื่อกด Enter/Search เท่านั้น; typing ไม่ส่ง request หรือเปลี่ยน history. คำค้นยาวเกินใช้ `Search is too long. Shorten it and try again.` เก็บ input ไม่ truncate. Exact bound/maxlength ยังไม่ล็อก.
- Back รักษาคำค้น/ตัวกรอง/ตำแหน่งรายการและ focus ตามบริบท; Clear filters ไม่ลบคำค้น. Compare preservation ต้องพิสูจน์เมื่อมี state จริง.
- Facts, source dates, scope และ editorial guidance ต้องตรงข้อมูล. ใช้ชื่อเครื่องมือเสมอแม้โลโก้เสีย. การตรวจแหล่งข้อมูลไม่ใช่ runtime compatibility proof.
- การเลื่อน category/difficulty/use-case controls ไม่ทำให้ S13 หรือ MVP ทั้งหมดเสร็จ. รอบนี้ไม่มี source/UI/schema/asset/token changes.

## Issue → ข้อเสนอ → ผู้ตัดสินใจ / ช่วงตรวจ

ทุกแถวเป็น **Proposal** ที่ทำให้ locked behavior ใช้งานได้จริง; ไม่เพิ่ม canonical fields หรือ DB schema.

| Issue และหลักฐาน | ข้อเสนอที่แนะนำ | ผู้ตัดสินใจ / ช่วงตรวจ |
|---|---|---|
| สเปก §4–5 ขอ total public catalog count แต่ UX ใช้เพียงแยก catalog ว่างจาก no matches; count ทั้งหมดเป็นภาระที่อาจไม่จำเป็น | ให้ผลสำเร็จมี matching count จริงและหลักฐาน `catalogHasItems` (ชื่อ DTO ให้ DEV กำหนด). `false` + zero matches → catalog empty; `true` + zero → no results. ถ้า reader มี total count อยู่แล้วใช้ได้ ไม่ต้องเพิ่ม bool ซ้ำ. ข้อมูลทั้งคู่ต้องใช้ public/version predicate และ read snapshot เดียวกัน; failure ของ metadata นี้เป็น failure ไม่เดาว่า empty. | REVIEW รับความหมาย; DEV เลือก query/DTO ใน S10; S11 พิสูจน์ consistency บน DB |
| Canonical authoring validator `validateReviewedTechnologies` ปฏิเสธ array ว่าง; search/public projection กลับว่างได้โดยชอบ | แยก empty result envelope ออกจากการ validate record/bundle. อย่าส่ง `[]` เข้า authoring validator แล้วอ้างว่าค้นหาพัง และอย่าผ่อน authoring contract เพื่อให้ UI ผ่าน. Record ที่อ่านได้แต่ invalid ต้องเป็น data failure ไม่ถูกกรองทิ้งเงียบ ๆ เพื่อให้ count ดูถูกต้อง. | DEV / S10 adapter tests; REVIEW ตรวจ boundary |
| มี draft input กับ submitted q แต่สเปกไม่ระบุว่ากด Role ระหว่างพิมพ์จะใช้ค่าไหน | แยก draft กับ committed q. Role/Clear filters ใช้ committed q และเก็บ draft; แสดง `Search text changed. Press Search to update results.` เมื่อทั้งคู่ต่างกัน. Search/Enter จึง commit draft พร้อม role ปัจจุบัน. Clear search เป็น explicit action ที่ล้างทั้ง draft/committed q แต่เก็บ role. | REVIEW + DESIGN รับ interaction; DEV / S13 journey tests |
| สเปกเสนอ replace history ของคำค้นเพื่อกันรายการทุก keystroke แต่ตอนนี้ไม่มี live search แล้ว | **เสนอเปลี่ยนเฉพาะข้อเสนอ history:** explicit Search ที่เปลี่ยน normalized state ให้ push หนึ่ง entry เช่นเดียวกับ filter; submit ค่าเดิมไม่เพิ่ม entry. Canonicalization/reset URL ใช้ replace. ช่วยให้ Back กลับคำค้นก่อนหน้าได้โดยไม่สร้าง history ทุกตัวอักษร. นี่แย้งข้อเสนอเดิมอย่างมีเหตุผล ไม่ใช่การเปลี่ยน locked submit rule. | REVIEW + DEV ร่วมรับก่อน S13; S10 ไม่ต้องรอวิธีเก็บ browser history |
| q bound, normalization และ empty value ยังไม่ครบ; native maxlength อาจตัด paste ก่อนแสดง feedback | เสนอ trim outer whitespace ก่อนตรวจ bound; ใช้ 120 UTF-16 code units เป็น technical default ที่รอ DEV รับ. ไม่ตั้ง native maxlength ที่ขัดกับการเก็บ input ทั้งหมด. ค่าที่เกิน bound หยุดค้นหา พร้อม inline error ผูกกับ input; direct URL ที่เกิน boundต้องให้แก้ค่า ไม่ reset เป็นผลทั้งหมด. Empty selector values เทียบ omitted; case ของ enum ต้องตรงค่าที่กำหนด. ไม่เพิ่ม fuzzy/accent normalization. | DEV + REVIEW / S10 parser contract; DESIGN ตรวจ copy ใน S13 |
| Search “by role” อาจไม่เจอ `frontend` เพราะ label คือ Browser UI; category กับ eligibility ไม่เหมือนกัน | ใช้ shared registry เดียวสำหรับ label + canonical role key เป็น search terms ของ authored eligibleRoles/covers. คง OR coverage semantics และ `group=data` = database OR orm; q AND selector. ไม่อนุมาน role จาก category และไม่เอา `fullstack` มาเป็น role. การค้น canonical key เพิ่มจาก label เป็นข้อเสนอเล็กที่ต้องรับร่วม; ไม่เพิ่ม content field. | DEV + REVIEW / S10 normalization/matching fixtures; S13 ใช้ registry เดียวกัน |
| Invalid/repeated params ต้องไม่เลือกค่าตามลำดับโดยบังเอิญ | Normalize แต่ละค่าก่อนตรวจ duplicates; ค่าที่เหมือนกัน collapse. Conflicting q → blank + notice ตามข้อเสนอเดิม; conflicting selector → reset เฉพาะ key. ถ้าหลัง normalize มี role และ group ที่ valid ทั้งคู่ ให้ล้างทั้งคู่ + notice. Unknown sort → A–Z + notice. Unknown keys ไม่ส่งเข้า query/publication predicate; ไม่ต้องสร้าง public query options เพิ่ม. | REVIEW + DEV / S10 parser table tests; S13 แสดง effective controls/notice |
| A–Z เป็น locked แต่ natural numeric sorting และ locale ยังเป็น proposal; SQL กับ client อาจเรียงต่างกัน | ใช้ comparator ที่ DEV เลือกและ REVIEW รับเพียงแห่งเดียวที่ reader; client ไม่ re-sort. ชื่อ case-insensitive แล้ว slug เป็น tie-break คงที่. ไม่บังคับ natural numeric sort เพียงเพราะสเปกเสนอไว้ หากเพิ่มความซับซ้อนให้ defer และบันทึกตัวอย่างลำดับที่รับ. ห้าม sort แค่ first page แล้วอ้างว่าเรียงทั้ง catalog. | DEV เสนอ fixtures / S10; REVIEW รับ ordering ก่อน S13 |
| Back context ผูกกับ pathname อย่างเดียวจะปะปนหลายคำค้น; draft กับ result URL อาจต่างกัน | เก็บ origin ต่อ history entry ใน same-tab state: normalized list URL, draft, clicked slug, scroll. Return ไป entry เดิมเฉพาะเมื่อทราบว่าเป็น origin; fallback ไป recorded internal list URL ถ้ามี context แต่ entry ใช้ไม่ได้. Cold/new-tab detail → Explore. Restore หลัง rows พร้อม; item หายให้ focus results heading/clamp scroll. ไม่ใช้ arbitrary return URL หรือ localStorage เพื่อสัญญาข้าม session. | DEV / S13 browser Back + explicit return + Forward tests; REVIEW ตรวจหลักฐาน |
| Missing/unpublished กับ malformed published record อาจถูกยุบเป็น null | Invalid slug syntax → Not found ได้ก่อน query. Valid slug + successful lookup ไม่มี published row → Not found โดยไม่บอกว่า draft. Read/adapter/evidence validation fail → error/retry. Known feature route ที่ยังไม่พร้อม → unavailable. แยกชนิดผลภายใน; ไม่ส่ง raw exception หรือ unpublished metadata สู่หน้าเว็บ. | DEV / S10 result/error contract; S13 state wiring |
| สเปกเปิดทาง independent source loading แต่ canonical facts ต้อง resolve evidence; เพิ่ม partial states โดยยังไม่มีความจำเป็น | แนะนำอ่าน detail + referenced sources เป็น logical result เดียวใน incrementนี้. Source resolution/validation ล้มเหลวให้ detail error/retry โดยคง return navigation. ไม่ต้องเพิ่ม lazy source fetch/partial-source state ตอนนี้. การแสดงเนื้อหาอื่นระหว่าง source ล้มเหลวค่อยเสนอภายหลังพร้อม contract. | REVIEW รับการลดทางเลือก; DEV / S10 adapter and failure tests |
| Citation ลิงก์ไปเป้าหมายใน disclosure ที่ปิดอยู่ และ source เดียวถูกอ้างหลาย facts | คง layout เดิม: native Sources disclosure เดียว; citation เปิด disclosure ก่อน focus source heading. Accessible name เป็น `Source 1: {title}` แม้แสดงสั้นว่า Source 1. เก็บ origin citation ล่าสุดเพื่อให้ `Back to fact` กลับถูกจุด; ถ้าไม่มี origin ไม่แสดงปุ่มนี้. การเปิด disclosure เองไม่ย้าย focus; source URL เป็นลิงก์ปกติเปิด same tab. รายละเอียดการตรวจอยู่ด้านล่าง. | DESIGN + DEV / S13 keyboard/browser proof; ไม่เป็น blocker ของ S09 |
| ContentSource ไม่มี publicationStatus และ subjects อาจรวมหลายเครื่องมือ; ส่ง source object ดิบอาจเผย unpublished slugs | เลือกเฉพาะ source ที่ resolve จาก public detail facts; ใช้ subjects ตรวจ relevance ฝั่ง reader ไม่แสดงเป็น tags/related tools. ส่งเฉพาะ fields ที่ source panel ต้องใช้. ไม่สร้าง “published source” flag จากการเดา. title/scope/supports ต้องผ่าน editorial release review เพราะเป็น prose ที่ validator ไม่พิสูจน์ความถูกต้อง/ความเหมาะสมในการเผยแพร่. | DEV / S10 public DTO; REVIEW / content-publication gate |

## Minimal result semantics สำหรับตกลงกับ DEV

นี่เป็นตัวอย่างเชิงความหมาย ไม่ใช่ TypeScript API ใหม่หรือ schema ที่ต้องทำตามชื่อ:

| ผลที่รู้จริง | หน้า Explore / Detail ต้องทำ |
|---|---|
| Success, catalog has no public items, matches = 0 | `No tools published yet.` แม้ URL มี q; เก็บ controls ไว้ |
| Success, catalog has public items, matches = 0 | `No tools match your search.` พร้อม clear actions ตามค่าที่มี |
| Success, matches > 0 | แสดงจำนวนที่ตรงจริงและรายการที่เรียงแล้ว; catalogHasItems ต้องเป็น true |
| Read/metadata/record validation failure | Error + Retry ไม่คืน empty success และไม่โชว์ draft fallback |
| Detail public record + resolved evidence | แสดง facts/scope/editorial/sources ตาม canonical mapping |
| Detail valid slug แต่ไม่มี public record | Not found แบบเดียวกันทั้ง missing/unpublished |

หากไม่มี pagination ใน increment ให้ `matchingCount` เท่ากับจำนวนรายการทั้งหมดที่คืนจริง; ไม่ตั้ง limit แล้วใช้ array length เป็น total. ถ้า DEV ต้องแบ่งหน้าเพราะขนาดจริง ให้ REVIEW รับ pagination/result-count contract ก่อน UI ไม่เพิ่ม pagination โดยคำแนะนำของ DESIGN รอบนี้. Bool “มี catalog หรือไม่” ไม่ทดแทน matching count ที่ใช้แสดงผู้ใช้.

## ตัวอย่างตรวจรับที่จำเป็น

1. **Empty boundary:** catalog ว่าง / มีแต่ unpublished / มี published แต่ q ไม่ตรง ให้สองกรณีแรกเป็น catalog empty และกรณีสุดท้ายเป็น no results. Inject query/metadata error ต้องเป็น error. Invalid published row ต้องไม่หายไปกลายเป็น empty.
2. **Draft ไม่ถูกส่งเงียบ ๆ:** commit `sql`, พิมพ์ `python` แต่ยังไม่ submit แล้วเลือก Server → request ใช้ `sql` + backend, input ยัง `python` พร้อม notice. กด Search จึง request `python` + backend. Clear filters ไม่ลบทั้ง draft และ committed q; Clear search ล้างทั้งคู่เท่านั้น.
3. **Parser parity:** `q=%20sql%20&group=data`, repeated q ที่ normalize เท่ากัน, repeated q ขัดกัน, role+group valid ทั้งคู่, enum ผิด, sort ผิด, whitespace-only q และ over-limit q. UI/direct link ต้องใช้ normalized result เดียวกัน. Input ภาษาไทย/emoji ไม่ถูกตัด และ Enter ระหว่าง IME composition ไม่ submit ก่อนยืนยันตัวอักษร.
4. **History:** Search A → Search B → Detail → Back to results ต้องกลับ B พร้อม scroll/focus/draft; browser Back ต่อกลับ A ตามข้อเสนอ push. Back/Forward rehydrate entry เป้าหมาย ไม่เอา draft จากอีก entry มาทับ. Double-submit ค่าเดิมไม่เพิ่ม entries; canonicalization ไม่วน navigation.
5. **Unavailable vs failure:** missing/unpublished detail ให้ copy/response class เดียวกัน; malformed public evidence กับ DB rejection ให้ error/retry; known unready feature ให้ unavailable + Explore. Retry ใช้ committed request ที่ล้มเหลว เก็บ unsent draft ไว้.
6. **Citations:** Tab/Enter จาก fact เปิด Sources แล้ว focus source headingที่มีชื่อ; heading รับ programmatic focusแต่ไม่เพิ่ม tab stop ถาวร. Escape ไม่ต้องมีพฤติกรรม custom สำหรับ native disclosure. `Back to fact` กลับ citation ที่เรียกจริงแบบไม่ทำให้ list/detail history มี entry เพิ่ม. ทดสอบ source เดียวถูกอ้างจากสอง facts, เปิด Sources ด้วย summary เอง, ปิด/เปิดใหม่, keyboard focus ที่มองเห็นได้และไม่ถูก header บัง. Per-row Evidence details ใช้ native summary และยังคง scope/limitations ของตัว tool ไว้นอก disclosure.

Citation DOM identity ใช้ source.id และ fact position ภายในรายละเอียดฉบับที่แสดงได้ เพราะ facts ไม่มี authored key; เป็น local document anchor ไม่ใช่ stable bookmark หรือข้อมูลบันทึกถาวร. ถ้าเปลี่ยน record/reload ให้ล้าง origin citation ที่จำไว้. ไม่เพิ่ม facts key ใน canonical เพียงเพื่อจัด focus. `checkedOn` เป็น date-only: แสดงวันเดิม ไม่เลื่อนวันด้วย timezone และไม่เปลี่ยนเป็น “verified today”.

## หลักฐาน ขอบเขต และจุดพัก

อ่าน [docs index](../README.md), [next-session](2026-10-23-next-session.md), [สเปก](../design/2026-10-21-discovery-implementation-spec.md), [design index](../design/README.md), tasks/plan.md และ tasks/todo.md เฉพาะสถานะที่เกี่ยวข้อง; เทียบ [canonical content types](../../src/types/content.ts), [domain roles](../../src/types/domain.ts), [validator](../../src/data/content-validation.ts), [legacy queries](../../src/db/queries.ts), [sample sources](../../src/data/samples/sources.ts) และ [persistence contract](../contracts/content-persistence-v1.md). ไม่ browse/reverify ข้ออ้างของแหล่งข้อมูลภายนอก เพราะรอบนี้ตรวจ contract/readiness ไม่ได้วิจัยเนื้อหาเทคโนโลยีใหม่.

ตรวจลิงก์ local และ trailing whitespace ของไฟล์ส่งมอบ. ไม่มี app/build/browser/SQL tests; ตัวอย่างข้างบนคือเกณฑ์ตรวจในอนาคต ไม่ใช่ผลผ่าน. เปลี่ยนเฉพาะ `docs/handoffs/2026-10-25-discovery-readiness.md`; ไม่แก้สเปกเดิม ภาพ central records source dependencies env DB หรือ Git และไม่ส่งข้อความไปแชตอื่น.

**จุดรับต่อ:** REVIEW ตัดสินข้อเสนอ count/submit-draft/history/source failure scope แล้วให้ DEV รับ parser/order/DTO ใน S10 และ navigation/citation checks ใน S13. DESIGN ส่งเอกสารรอบนี้เสร็จและพักรอ REVIEW; ไม่มีการเปิดงาน UI หรือปิด S13/MVP จากผลตรวจนี้.
