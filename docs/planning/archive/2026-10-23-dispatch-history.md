# ประวัติการมอบหมายก่อนจัดเอกสาร — 23 ตุลาคม 2026

เอกสารนี้เก็บข้อความสถานะเก่าจากแผน/checklist/CLAUDE ก่อนจัดระเบียบ เป็นประวัติ ไม่ใช่คำสั่งปัจจุบัน. อ่าน [รายการงานปัจจุบัน](../../../tasks/todo.md) เพื่อรับงานต่อ.

## จาก tasks/todo.md

## ประวัติการมอบหมายและจุดตรวจเดิม

- ผลประสานออกแบบ 2026-10-19: Designerส่ง [behavior handoff](../../design/2026-10-19-behavior-handoff.md) แล้ว reviewerอ่านและรับข้อกำหนดตาม [alignment](../../handoffs/2026-10-19-design-system-alignment.md). ล็อกUI sliceแรก Home→Explore→Detail, `/technologies/[slug]`, A–Z, Aboutในfooter, input/contextpreservationและempty/error/notfoundแยก. Queryparser/filtershape/chooser/localstateรายละเอียดไปล็อกรายslice; ไม่ลดscopeS13/MVPเงียบ ๆ. DeveloperยังทำS08-B0proposal ไม่source/DBwritesจนreviewerรับและdispatchB1

- เริ่มงานตามคำอนุญาตใหม่ 2026-10-19 — Jirawat ให้เริ่มตามลำดับที่ reviewer ตัดสินใจและประสาน designer โดยตรง. รับ visual direction ชุด47ภาพเป็นฐาน ไม่ใช่ปิดทุกDหรือรับทุกpixel. **ยกจุดพักห้ามพัฒนาเดิมเฉพาะงานที่ dispatch ใหม่:** DESIGN ทำ behavior handoff ใน docs/design/2026-10-19-behavior-handoff.md โดยไม่รื้อภาพ/แก้แอป; DEV เริ่ม S08-B0 เสนอ schema/migration/recovery และ legacy transition ใน docs/planning/2026-10-19-s08b-implementation-proposal.md พร้อม handoff. B0 ยังไม่แก้sourceหรือapplyDB; reviewerรับproposalและกำหนดfilesก่อนB1. Rootดูแลcentralrecords. ไม่มีAuth/admin/cloudsync/AI API; ยังไม่อนุญาตcommit/push/deploy/production/DBwrites/grantsจากdispatchนี้. ข้อความห้ามพัฒนาด้านล่างเป็นประวัติที่ถูกคำอนุญาตใหม่นี้แทนตามขอบเขต

- จุดพักปัจจุบัน 2026-10-19 — **ส่งภาพออกแบบครบหน้าหลัก รอ Jirawat ตรวจ**: [reviewer handoff](../../handoffs/2026-10-19-design-preview-review.md), [เปิดภาพรายหน้า](../../design/mockups-v2/README.md), [PDF48หน้า](../../design/mockups-v2/DEVSTACK-design-preview.pdf). ชุดหลัก PNG/SVG47ภาพ=14กลุ่มหน้าdesktop/mobile28ภาพ + supporting19; โลโก้จริง12เครื่องมือ, Questions4กลุ่ม/Compare2–3/Menu/states และ lightHome/Explore. ไม่ใช่completeFigma/prototypeหรือปิดD01–D17. Designerส่งแล้วพัก; source/assets/deps105ไฟล์คงเดิมตามbaseline. **ห้ามพัฒนา**: developerยังพัก S08-Aก่อนS08-B, ไม่เริ่มapp/DB/Git/deployจากภาพ. Figmaquotaทำให้ใช้ภาพstaticตามคำอนุญาต; independentfinishreviewไม่มีverdictเพราะusage. Draftสำรองreviewerแยกไม่ใช่ชุดส่งมอบ
- คำสั่งใหม่ 2026-10-18 — **ออกแบบครบทุกหน้าก่อน ห้ามพัฒนา**: Jirawat ให้ประสาน designer และลงมือ Figma หรือภาพตัวอย่างครบชุด. ส่งงานแล้วไปแชตออกแบบเดิม; ownership เฉพาะ docs/design/mockups-v2/ และ docs/handoffs/2026-10-18-complete-design-mockups.md. ใช้ [บัญชี 14 หน้า](../../design/2026-10-18-screen-coverage.md), desktop/mobileรวม28ภาพหลัก+menu/state boards; Home/Results เป็นจุดเริ่มตรวจระหว่างทำ ไม่ใช่จุดหยุดรออนุมัติ. พัก A/B เดิม ใช้ reset brief เป็นข้อเสนอภาพที่ยังรอผู้ใช้ตรวจ. ห้าม app/DB/env/deps/runtime-token changes, HTML/JS web development, commit/push/deploy. Developer ยังพัก S08-A ก่อน S08-B. ข้อความส่งแผนก่อนลงมือด้านล่างถูกคำสั่งนี้แทน
- ปัจจุบัน 2026-10-18 — **ปรับแผนออกแบบหลัง Jirawat ไม่รับความรกของร่างแรก**: ผู้ตรวจตรวจภาพ/source และปรึกษา designer แล้ว ให้ใช้ [แผนรีเซ็ต](../2026-10-18-design-reset-plan.md), [คำวิจารณ์ reviewer](../../handoffs/2026-10-18-design-reset-review.md) และ [designer consultation](../../design/2026-10-17-visual-reset.md). รอบนี้ตรวจและวางแผนเท่านั้น; พักการขยายสิบหน้า/A-B เดิม ไม่ใช้จุดรับภาพวันที่17เป็น UX approval. ร่างถัดไปเสนอ Home/Results375/1280 + tool card, โลโก้+ชื่อ+บทบาท, หนึ่งปุ่มหลัก, critical conditions อยู่กับ action และแยกทีม notes. ส่งแผนให้ Jirawat อ่านก่อนแก้ artifact; ยังไม่ dispatch การเขียน UI ใหม่. Developer ยังพัก S08-A ก่อน S08-B; ไม่เปลี่ยน engineering gates/DB/Git/deploy
- รายการวันที่16–17ด้านล่างเป็นประวัติที่ถูกแผนรีเซ็ตแทนในส่วนลำดับออกแบบ; ผล bounds/navigation เดิมยังเป็นประวัติทางเทคนิค ไม่ใช่หลักฐานความเข้าใจของผู้ใช้
- จุดตรวจล่าสุด2026-10-17: designerส่งภาพร่าง10ส่วนและHTMLfallbackแล้ว; reviewerเปิดภาพครบและอ่านactualnavigationchecks. รับเฉพาะinitialstructurepreviewในdocs/handoffs/2026-10-17-design-wireframes-review.md. FigmaหลังfixยังunverifiedเพราะStarterquota(WF-01); D04–08ยังไม่ปิด. ยังไม่dispatchรอบใหม่/A/B/highfidelity; developerยังพักS08-A
- รอบปัจจุบัน2026-10-16: Jirawatชอบและรับแผนออกแบบภาพรวมแล้ว; dispatchแชตออกแบบเริ่มรอบ1 corewireflowsและlow-fidelityHome/Results/Builderพร้อมartifactที่เปิดดูได้ แล้วพักreviewก่อนA/Bconcept. ยังไม่เลือกA/Bหรือทำhighfidelity/designsystem. Designerown docs/design/wireframes/, designchecklistและhandoffของรอบ; rootowncentralrecords. อ่านdocs/planning/2026-10-16-design-proposal.mdและconsultation. DeveloperยังพักS08-A ไม่เริ่มS08-Bหรือแก้appUI/DB. ไม่ปิดD01–D17จากการdispatchหรือจากภาพร่างบางหน้า
- S01 — สถานะ/ownership/adoption: reviewer รับแล้ว 2026-10-14
- S02 — Dependencies: reviewer รับแล้ว 2026-10-14; production audit0, tracked dev entries9; ดู docs/handoffs/2026-10-14-m0-review.md
- S03–S05 — Contracts/validators/expected fixtures: reviewer รับแล้ว 2026-10-15; unit101ผ่านซ้ำ, developer build/E2E50ผ่าน; ดู docs/handoffs/2026-10-15-m1-review.md
- S06 — Sample content: reviewerรับแล้ว2026-10-15; 12technologies/3stacks/1path8steps ยังunpublished; unit123ผ่านซ้ำ ดู docs/handoffs/2026-10-15-s06-review.md
- M0–M1ผ่านตามขอบเขต; S07/M2 reviewerรับ2026-10-15. S08-A reviewerรับ2026-10-16แล้วและพักตามคำสั่งJirawat; ยังไม่dispatch S08-B. S08/M2ยังไม่ปิด และM3–M9ยังไม่ผ่าน
- UI Foundation: reviewer รับหลักฐานพฤติกรรมแล้ว; ไม่ใช่ complete product proof
- งานเดิม 1–7 ผ่านตามหลักฐาน; ไม่มีการติ๊กงาน 8–52 หรือ design D01–D17 เพิ่มจากการอนุมัติแผน
- S07รับแล้ว: loader/confirmedtarget/CLIstartup/read-onlyNeon/config/buildผ่าน; reviewerunits149ผ่านซ้ำและproductionaudit0/dev9tracked. ดูdocs/handoffs/2026-10-15-s07-review.md. ยังไม่migrate/seed/commit/push/deploy
- S08-Aรับแล้ว: canonical reviewed contracts/validators/pure projection, unknown→null, provenance/publication/stable keys และ mutation isolation ผ่าน. Reviewerรัน179units/22filesเองวันที่15; developerlint/type/buildผ่าน. ดูdocs/handoffs/2026-10-16-s08a-review.md. วันที่16developerกลับมาปิดcloseout/turnสำเร็จและreviewerตรวจเอกสาร/ขอบเขตแล้ว ไม่มีsourcechangeหรือผลtestsใหม่จากรอบเอกสาร. พักก่อนschema/migration ไม่ติ๊กงานDB8–12จากpuretests
- Security2026-10-15: currentcredentialไม่พบในrepo/publicassetsที่ตรวจ; devroleมีadminprivilegesและlocalbuildยังขาดhardeningheaders. อ่านdocs/reviews/2026-10-15-security-checkpoint.md; migrationatomic/recoveryก่อนapply, leastprivilegeก่อนprod, securityheadersก่อนpublicreleaseยังเปิดอยู่


## จาก tasks/plan.md ส่วนแพ็กเกจปัจจุบันเดิม

## 9. แพ็กเกจปัจจุบัน

คำอนุญาตเริ่มงานใหม่ 2026-10-19: Jirawat ให้เริ่มตามที่ reviewer ตัดสินใจหลังดูภาพและคุยลำดับ design→database→feature. ใช้47ภาพเป็น visual basis ไม่ใช่completeUX/runtimeproof. Designerทำ behavior handoff ของ actions/state/preservation และ Home→Explore→Detail slice แรก; developerเริ่ม S08-B0 proposal จาก installed schema/driver/migratorเรื่อง canonical mapping, legacyseed/query transition, atomic migration/recovery และ test strategy. B0 เขียนเฉพาะproposal/handoff ยังไม่แก้source/app/DB; reviewerกำหนดboundedB1และรับfilesก่อนcodeต่อ. ยกจุดพักเดิมเฉพาะdispatchใหม่ ไม่อนุญาตDBwrites/production/grants/commit/push/deploy. ฟีเจอร์ไม่มีAuth/admin/AI/cloudsyncตามเดิม. Designละเอียดที่ไม่บล็อกschemaไปเก็บรายsliceได้ ไม่ต้องรอFigmaครบทุกstateก่อนเริ่มbackendpreparation. รายการจุดพักถัดไปเป็นประวัติ

จุดพัก 2026-10-19: ชุดออกแบบหน้าหลักส่งให้ Jirawat ตรวจแล้ว — [ผลตรวจ](../../handoffs/2026-10-19-design-preview-review.md), [index](../../design/mockups-v2/README.md), [PDF](../../design/mockups-v2/DEVSTACK-design-preview.pdf). PNG/SVG47ภาพครอบคลุม14กลุ่มหน้า desktop/mobile + supportingstates/menu/questions/light specimens; โลโก้จริง12เครื่องมือ. เป็นstaticproposalsไม่ใช่workingappหรือcompleteFigma/D01–D17. Reviewerตรวจภาพ/ไฟล์/จัดเล่มและsourcebaseline105ไฟล์คงเดิม. Figmaquotaยังจำกัด; independentfinishreviewไม่มีverdictเพราะusage. **คงคำสั่งห้ามพัฒนา รอผู้ใช้ตรวจแบบ**; designerส่งแล้วพัก, developerพักS08-Aก่อนS08-B, ไม่มีDB/Git/deployauthorization. Dispatchวันที่18ด้านล่างเป็นประวัติการทำชุดนี้

Dispatch ใหม่ 2026-10-18: Jirawat สั่งให้ทำ Figma หรือภาพตัวอย่างครบทุกหน้าก่อนและห้ามพัฒนา. Designer รับงาน design-only ตาม [บัญชีหน้าหลัก/สถานะ](../../design/2026-10-18-screen-coverage.md): 14หน้า desktop/mobile, menu และ state boards พร้อม manifest/ภาพรวม/source. ทำ Home/Results ก่อนเพื่อตรวจระหว่างทำแล้วขยายครบโดยไม่หยุดขออนุมัติสองหน้า. แทนจุดพักส่งแผนเฉย ๆ ในย่อหน้าถัดไป; visual reset/ความจริงข้อมูลและ engineering gates เดิมยังอยู่. ยังไม่เลือก final direction แทนผู้ใช้และไม่แก้ app/DB/env/deps หรือเริ่ม S08-B. Artwork source แบบ static อนุญาตเพื่อสร้างภาพเท่านั้น ไม่พัฒนาเว็บ

ปัจจุบัน 2026-10-18: Jirawat ไม่รับความรก/ข้อความมาก/ขาดภาพและลำดับสายตาของร่างแรก. ผู้ตรวจกับ designer ตรวจสาเหตุแล้ว; [แผนรีเซ็ต](../2026-10-18-design-reset-plan.md) แทนลำดับขยายภาพเดิม. อ่าน [review](../../handoffs/2026-10-18-design-reset-review.md) และ [designer consultation](../../design/2026-10-17-visual-reset.md). รอบนี้ส่งคำวิจารณ์และแผนให้ผู้ใช้ตรวจ ไม่แก้ UI. งานถัดไปที่เสนอคือ Home/Results375/1280 + tool card ก่อนขยายทุกหน้า/เลือก visual direction; A/B เดิมพักไว้. Technical checks วันที่17ไม่ใช่ UX acceptance. Developer ยังพัก S08-A ก่อน S08-B และ engineering scope/gates เดิมไม่เปลี่ยน. ข้อความวันที่16–17ถัดไปเป็นประวัติ

Checkpointภาพร่าง2026-10-17: [reviewerตรวจรอบ1](../../handoffs/2026-10-17-design-wireframes-review.md). HTMLpreview10ส่วนพร้อมให้ผู้ใช้ดูโครง; FigmaafterfixยังรอvisualconfirmationเพราะStarterquota. ยังไม่ปิดD04–08หรือengineeringgate. งานแก้คำตอบ/rolechooser/compare/interactionstatesยังค้างก่อนconceptcomparison; ยังไม่dispatchรอบใหม่จากcheckpointนี้. DeveloperยังพักS08-Aก่อนS08-B

Dispatchล่าสุดหลังJirawatรับข้อเสนอภาพรวม2026-10-16: เริ่มdesignround1 corewireflowsและlow-fidelityHome/Results/Builderกับartifactเปิดดูได้; designerใช้docs/design/wireframes/และhandoffของรอบ ไม่แก้appUI/DB. พักให้reviewerตรวจภาพร่างก่อนA/Bconceptcomparison; ยังไม่เลือกvisualdirection/highfidelity. Developerยังพักก่อนS08-B. รายละเอียดปัจจุบันอยู่currentdispatchในtodo

สถานะรอบออกแบบ2026-10-16: Jirawatขอให้ฝั่งพัฒนาพักและให้ผู้ตรวจถามตอบกับแชตออกแบบโดยตรงก่อนนำเสนอแผน. ข้อเสนอที่อ่านง่ายอยู่ [แผนออกแบบสำหรับJirawat](../2026-10-16-design-proposal.md); reasoning/contractresolutionsอยู่ [consultation](../../design/2026-10-16-design-consultation.md). สีที่ชอบคือดำ/น้ำเงิน/ม่วง/เขียว/ฟ้า/ขาว. เสนอAคู่มือช่วยเลือก ink-blue-cyan และBพื้นที่จัดชุด ink-violet; ทั้งคู่light/darkและcontent/scenarioเดียวกัน. แนะนำAแต่ผู้ใช้ยังไม่ได้เลือกconcept. Corewireframesก่อนเลือกvisualdirectionและhighfidelity; Homeยังอยู่discoverydelivery. ยังไม่มีFigma/appUIchangesหรือการปิดdesignchecklistจากข้อเสนอ. S08-Bและdeveloperยังพักจนมีdispatchใหม่

Security checkpoint วันที่2026-10-15: อ่าน [findings และเกณฑ์ปิด](../../reviews/2026-10-15-security-checkpoint.md). เพิ่ม gate ก่อน apply migration จาก installed Neon HTTP migrator ที่ไม่มี transaction ครอบชุด; ต้องเสนอ atomic/recovery strategy ใน S08-B และพิสูจน์ failure/schema/journal ใน S11. S10/S33 แยก read-only runtime role จาก migration owner; web hardening/HTTP+CSP/browser proof ต้องปิดก่อน public preview/release. ผล units/audit ไม่แทน gates เหล่านี้

S01–S02/M0 reviewerรับแล้ววันที่2026-10-14. ดู [acceptance](../../handoffs/2026-10-14-m0-review.md): production audit0, tracked dev entries9, all patch checksผ่าน; clean install/CI/Linuxยังไม่อ้างผ่าน

S03–S05 reviewer รับแล้ว2026-10-15: roles/capabilities/result/URL contracts, validators และ expected fixtures พร้อม; unit101ผ่านซ้ำโดยreviewer และdeveloper build/E2E50ผ่าน. ดู [acceptance](../../handoffs/2026-10-15-m1-review.md). ยังไม่ใช่ actual-engine หรือ editorial acceptance

S06/M1 reviewerรับ2026-10-15 ตาม [acceptance](../../handoffs/2026-10-15-s06-review.md): 12technologies/3stacks/1path8steps, unit123ผ่านซ้ำ, developerbuild/E2E50ผ่าน. M1ปิดเฉพาะcontracts/source-reviewed unpublished samples ไม่ใช่actualengineหรือpublishedcatalog

S07/M2 reviewerรับ2026-10-15: CLIenvloading/confirmedtarget/read-onlyNeon/config/buildผ่าน; reviewerunits149ผ่านซ้ำ, currentproductionaudit0และdev9tracked. ดู [acceptance](../../handoffs/2026-10-15-s07-review.md). M2ยังไม่ปิด

จุดพัก2026-10-16: **S08-A reviewerรับแล้ว; ยังไม่dispatch S08-Bตามคำสั่งJirawat.** อ่าน [acceptance/handoff](../../handoffs/2026-10-16-s08a-review.md) และ [contract/mapping](../../contracts/content-persistence-v1.md). Canonical validators/pureprojectionรักษาunknown popularityเป็นnull, publication, provenance/rationalesและauthoredstablekeys; แก้nestedreference mutationด้วยregressionแล้ว. Reviewer179unitsผ่านเองวันที่15; developerlint/type/buildผ่าน. S08ทั้งแพ็กเกจ/M2ยังไม่ปิด; ไม่มีSQLconstraint/round-trip/atomicseedproof. ขั้นถัดไปเมื่อกลับมาทำคือเสนอS08-Bschema/migration/recoveryก่อนapply ไม่ใช่รันwritesจากการรับcontractนี้. ไม่commit/push/deployเอง

ประวัติsetup2026-10-15: Jirawatสร้างNeon devstack/developmentแล้วและอนุญาตจัดการlocalcredentials. Reviewerย้ายรหัสใหม่จาก.env.exampleไปignored.env.localและread-onlySELECT1ผ่านบนdevelopmentendpointที่ยืนยันจากConsole. ข้อค้างCLIenvloading/targetguardsใน [setup checkpoint](../../handoffs/2026-10-15-neon-local-setup.md) ถูกปิดโดยS07acceptanceข้างต้นแล้ว; ยังไม่migrate/seed











## จาก CLAUDE.md ฉบับเดิม

@AGENTS.md

## รับงานต่อ / Handoff

ตำแหน่งปัจจุบัน: `D:\Jirawat\Project\L\DEVSTACK` (2026-10-14)

เมื่อรับงานต่อ อ่าน `docs/handoffs/README.md` และฉบับล่าสุด จากนั้นอ่าน `tasks/todo.md`, `tasks/plan.md` และตรวจ Git ก่อนแก้โค้ด. เมื่อข้อกำหนดผลิตภัณฑ์ไม่ชัดอ่าน `DEVSTACK_CODEX_PROJECT_PLAN.md`; current approved plan มีลำดับสูงกว่า brief เก่าเรื่อง database/ภาษา implementation. สื่อสารภาษาไทย; product copy ภาษาอังกฤษ

จุดปัจจุบัน2026-10-16: Reviewer รับ UI Foundation/M0, S03–S06/M1, S07 และ S08-A contracts/pureprojectionแล้ว. **พักก่อนS08-B; ยังไม่dispatchงานถัดไป.** เมื่อรับงานต่ออ่าน `docs/handoffs/2026-10-16-s08a-review.md`, `docs/contracts/content-persistence-v1.md` และ security checkpoint ที่อ้างถึง. S08ทั้งแพ็กเกจ/M2ยังไม่ปิด; schema/seed/query/engine/UIยังไม่ผ่านจากpuretests. Developerกลับมาปิดturn/closeoutสำเร็จและreviewerตรวจแล้ว; อ่าน `docs/handoffs/2026-10-16-s08a-developer-closeout.md` เมื่อดูsourceownership/หลักฐานฝั่งพัฒนา. แผน/checklistกลางคือ `tasks/plan.md` และ `tasks/todo.md`; หน้าpreviewไม่ใช่MVPที่เสร็จแล้ว

ผู้ตรวจเป็นเจ้าของแผน/checklistกลาง; developerส่งหลักฐานในhandoff ไม่แก้สถานะกลางเอง. วันที่2026-10-16 Jirawatให้developerพักและอนุญาตผู้ตรวจคุยแชตออกแบบโดยตรงเพื่อเตรียมแผน จึงแทนข้อกำหนดเก่าที่ต้องให้เขาส่งทุกข้อความเอง. อ่าน `docs/planning/2026-10-16-design-proposal.md` และ consultationที่อ้างถึงเมื่อรับงานออกแบบต่อ; ยังไม่เลือกconcept/สร้างFigmaหรือแก้appUIจากการมีข้อเสนอ. ตรวจfileownershipก่อนแก้sharedUI. งานS08-B/schema/migrations/seed/query/DDL/DMLยังไม่dispatch. ไม่commit/push/deploy. ใช้developmenttargetที่รับแล้วตามsetup/S07handoffs; ห้ามแสดงcredentialsหรือใช้.env.exampleเป็นruntimeenv

Dispatchออกแบบล่าสุด: Jirawatรับข้อเสนอภาพรวมแล้ว ให้แชตออกแบบเริ่มcorewireflowsและlow-fidelityHome/Results/Builderพร้อมartifactเปิดดูได้ในรอบ1 จากนั้นพักreviewก่อนA/Bconcept. ใช้Figmaได้เมื่อcapabilityพร้อมตามskills หรือisolatedartifactในdocs/design/wireframes/ ไม่อ้างว่าเป็นFigmaเมื่อยังไม่มี. ยังไม่เลือกA/B/ทำhighfidelity/แก้appUIหรือDB; อ่านcurrentdispatchในtasks/todo.mdก่อนรับงาน

จุดรับร่าง2026-10-17: อ่าน `docs/handoffs/2026-10-17-design-wireframes-review.md` ก่อนรับงานออกแบบต่อ. HTMLpreview10ส่วนตรวจภาพแล้ว แต่Figmaafterfixยังไม่ยืนยันเพราะStarterquota; ภาพเก่าในfigma-before-fixมีoverlap ห้ามใช้เป็นfinal. ฟอร์ม/rolechooser/compare/copy/focusยังไม่ครบ ไม่ปิดD04–08หรือเริ่มA/B/highfidelityจากpartialpreview. Designerพักหลังส่งรอบ1; developerยังพักก่อนS08-B

อ่านคู่มือ Next.js ที่ติดตั้งตาม AGENTS.md ก่อนเขียนโค้ด ตรวจหลักฐานและข้อจำกัด environment ใน handoff ล่าสุด เอกสาร 2026-10-03 เป็นประวัติที่มีพาธเก่า ให้ใช้พาธปัจจุบันข้างต้น

ไฟล์นี้, AGENTS.md, tasks/ และ brief ถูก Git-ignore ตามเดิม ต้องเก็บไว้พร้อม workspace เมื่อย้ายเครื่อง
