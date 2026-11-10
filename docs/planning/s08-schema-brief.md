# S08 — Database contracts, schema และ stable identities

Reviewer preparation 2026-10-15. เอกสารประกอบtasks/plan.mdและtodo.md ไม่ใช่checklistกลางใหม่. **เริ่มหลังรับS07และได้รับdispatchเท่านั้น**. ยังไม่อนุญาตapplymigrationหรือseedจากการมีbriefนี้

## ปัญหาจากschemaปัจจุบัน

- technologies.published defaulttrue ทำให้draftเสี่ยงเผยแพร่ทันที; stacks/presets/pathsยังไม่มีpublicationboundary
- popularityบังคับnumber/default3 ทั้งที่ไม่มีmeasurement. Sampleมีunmeasuredและต้องรักษาความหมายนี้
- difficulty/role/status/relationkindไม่มีdatabaseconstraintsตามenumที่รับแล้ว; มีFKบางส่วนแต่ไม่ครอบคลุมsemanticrulesทั้งหมด
- learning_path_stepsใช้serialidและpositionโดยไม่มีauthoredstablekeyสำหรับprogressหลังreseeding
- capabilities, editorial provenance/score rationale และcompatibilitybasis/conditionsยังไม่มีpersistencecontractที่รักษาข้อมูลS06ได้

## ข้อตกลงสำหรับออกแบบschema

1. **Unknown popularity:** persistenceเป็นnullable numeric ไม่มีdefaultคะแนน. nullคือunmeasured ไม่ใช่0. ก่อนqueryintegrationต้องมีprovenance/measurementbasisเมื่อมีค่า; ไม่จัดอันดับunknownด้วยตัวเลขแทน. Sampleunmeasured mapเป็นnull. ตัวเลขเดิมในdraftไม่กลายเป็นmeasuredเมื่อimport; ห้ามนำไปpublishedเป็นสถิติ
2. **Publication:** defaultunpublishedสำหรับtech/stack/preset/path. Source-reviewedกับpublishedแยกกัน. เก็บreviewdate/scopeและrefs/rubric/rationalesที่จำเป็นเพื่อไม่ให้S06factsหายตอนDBround-trip. Parentที่เผยแพร่ต้องไม่พาไปdraftrefs; ระบุว่าเงื่อนไขข้ามrowตรวจที่seed/publish/querygateใด ไม่อ้างว่าCHECKธรรมดาตรวจcross-rowได้
3. **Stable keys:** pathslugและauthoredstepkeyเป็นidentityของprogress; positionใช้เรียงเท่านั้น. ห้ามสร้างkeyใหม่จากtitle/positionทุกseed. มีunique(path,key)และunique(path,position)ตามขอบเขตที่เลือก; nonnegativepositions. หากmigrationต้องรองรับexistingserialrowsให้มีbackfillครั้งเดียวที่ไม่เปลี่ยนidentityทุกrun และอธิบายก่อนapply
4. **Roles / capabilities:** persistedcanonicalrolesตามS03; frameworkเลือกครั้งเดียว, backendcoverageและlanguagefitmetadataไม่หาย. Template/databaseconstraintsไม่เปลี่ยนunknownเป็นcompatible. Comparisonrefsมีorderและไม่ซ้ำ
5. **Constraints:** difficulty/roles/compatstatus/relationkind/scorebounds/valididentitiesตามcontracts. FK/unique/indexesตรงlookupและrelationจริง; ไม่selfrelationและไม่มีduplicateunorderedcompatpair. Eighteditorialscoresต้องมีkeys/shapeและinteger1–5; แยกSQLguaranteeจากapplicationvalidation. ActualPostgresconstraintproofอยู่S11 ยังไม่อ้างจากmigrationtexttestอย่างเดียว
6. **Content mapping:** เลือกcanonicaldownstreamcontractที่รักษาS06ไว้ได้ ไม่สร้างduplicatecatalogmodelหลายชุดโดยไม่มีmigrationpath. Editorialblocksใช้JSONBได้ถ้าboundedและvalidateก่อนwrite; refsที่เก็บrelationalใช้FK. ไม่สร้างgenericCMS, auth, admin, revisionhistoryหรือpublicAPIเพิ่ม

## ลำดับส่งงาน

- **S08-A:** อ่านconsumersแล้วเสนอcontract/columnmappingและfileownershipก่อนแก้. ตัดสินnullablepopularity, publication/provenanceและstablekeysให้ชัด. เปลี่ยนsharedtypes/validatorsและpurehelperเล็กน้อยเฉพาะที่จำเป็นให้nullมีความหมาย; ไม่ทำUIfeature. Legacycompatibilityต้องexplicit ไม่เติม0หรือfactsปลอมเพื่อให้typecheckผ่าน
- **S08-B:** แก้schemaและเพิ่มmigrationจากhistoryเดิม พร้อมlocalstructural/constraint-contracttests. รักษา0000และjournalhistory; ไม่เขียนทับmigrationที่อาจเคยใช้ที่อื่น. ถ้าทำbackfill/drop/NOTNULLต้องอธิบายdataimpactและpreconditions. ไม่รันmigrate/seedหรือDDLบนNeonในS08ก่อนreview
- Security review พบ installed Neon HTTP migrator execute statements แยกก่อนบันทึก journal ไม่ได้ครอบ transaction ทั้งชุด. S08-B ต้องเสนอ atomic/recovery strategy ก่อน apply และวาง failure tests ของ schema/journal ไว้ S11; ดู docs/reviews/2026-10-15-security-checkpoint.md. ห้ามตีความ migration generated ผ่านว่า rollback พร้อมแล้ว
- แบ่งเป็นช่วงเล็กเมื่อเกินประมาณ5files; ขยายownershipได้เฉพาะtypecompatibilitydeltaที่มีเหตุจำเป็นและแจ้งก่อน. ถ้าschemaทำให้legacyseed/queriesไม่compile ให้แยกminimalcompatibilityออกจากS09/S10behavior ไม่แก้seedatomic/querycacheล่วงหน้า
- ตรวจlint/typecheck/focused/fullunits/buildตามผลกระทบ; migrationgenerationต้องอ่านSQLและsnapshotdiff ไม่รับจากจำนวนไฟล์ที่สร้าง. GeneratedSQLอาจสำเร็จโดยไม่มีNeonconnection ไม่ใช้เป็นconnectionproof
- Handoffระบุtable/column/identitymapping, changedfiles, constraintsที่DBรับผิดชอบ, cross-recordapplicationgates, migrationrisksและคำสั่งที่รันจริง. พักreviewก่อนS09

## Environment / ownership

Confirmeddevelopmentcontextอยู่S07handoffและlocalsetupcheckpoint. ไม่แตะprivateenvหรือprintsecrets. Productiontargetยังไม่ใช่เป้าหมายของรอบนี้. ไม่commit/push/deployและไม่ส่งข้อความหาแชตออกแบบ; rootเป็นเจ้าของcentralstatus

S09ต้องvalidateก่อนwriteและatomicตามinstalledNeonHTTPbatch ดูdocs/technical/neon-http-seed-notes.md. S10ต้องpreserverelations/publishedfilter/server-only/cache/failuresemantics. S11พิสูจน์freshmigrate/seedtwice/change/rollback/constraints/queryparityจริง; S08ไม่ปิดgateเหล่านั้นแทน
