# S08-B0 — Schema, migration และ legacy transition proposal

2026-10-19 · DEV เสนอให้ REVIEW ตรวจ · **ยังไม่ใช่ implementation dispatch หรือการอนุญาตใช้ฐานข้อมูล**

แก้ตาม reviewer วันที่ 2026-10-20: eligibleRoles ต้องยอมรับรายการที่แสดงได้แต่ยังเลือกใน Builder ไม่ได้ และ bounds ด้านล่างยึด canonical validators ไม่ยึดจำนวน/ลักษณะของ S06 samples.

อ้างอิง current dispatch ใน `tasks/todo.md`, [S08 brief](s08-schema-brief.md), [canonical persistence contract](../contracts/content-persistence-v1.md), [S08-A acceptance](../handoffs/2026-10-16-s08a-review.md), [developer closeout](../handoffs/2026-10-16-s08a-developer-closeout.md), [security checkpoint](../reviews/2026-10-15-security-checkpoint.md) และ [Neon HTTP seed notes](../technical/neon-http-seed-notes.md). Proposal นี้ไม่แก้ contract ที่รับแล้วหรือถือภาพออกแบบเป็น behavior approval.

## ข้อเสนอที่ขอให้ reviewer รับ

1. ทำ safety entrypoints ก่อน schema: B1ปิด legacy seed, migration entrypointเดิม และDB branchesของlegacyreadersก่อนสร้างclient. หลังschema/SQLผ่านreviewจึงทำB3runner. แนะนำ **Client ผ่าน WebSocket จาก @neondatabase/serverless ที่ติดตั้งอยู่แล้ว** สำหรับ migrations เท่านั้น; runtime catalog/แนวทาง HTTP batch ของ S09 ไม่เปลี่ยนโดยอัตโนมัติ.
2. เพิ่ม schema แบบแยก legacy version0 กับ reviewed version1; ไม่เติม facts/rationales/keys/measurement. ทุก parent เริ่ม unpublished. รักษา serial IDs/legacy rows และ migration0000; เพิ่ม0001แบบ forward-only หลังตรวจ SQL/data impact.
3. B1 ปิด DB branches ของ legacy readers อย่าง explicit จน S10มี canonical reader. ไม่ยัด rich reviewed rows เข้า return type เก่า หรือใช้ empty relations/default0/casts ให้ compile ผ่าน. ทำก่อนschemaได้เพราะเป็นadmissionchangeและไม่มีappconsumerของDBqueryfunctionsในsourceปัจจุบัน.
4. แบ่ง B1/B2/B3 ตาม file ownership ด้านล่างและส่งตรวจทีละช่วง. B0จบที่เอกสารนี้และ [planning handoff](../handoffs/2026-10-19-s08b-planning.md); ไม่เริ่ม B1อัตโนมัติ.

## ข้อเท็จจริงจาก installed source

ตรวจในเครื่องวันที่19: Drizzle ORM0.45.2, Kit0.31.10, Neon driver1.1.0, Node24.19.0 และ builtin WebSocket มีจริง. `getTableConfig` พบ10ตารางเดิม, FK11รายการ, explicit CHECK0, uniqueConstraints0 (ยังมี column/composite PKs และ indexes; ไม่ได้หมายความว่าไม่มี uniqueness เลย). มี migration1รายการ/24 nonempty statement chunks.

| Source ที่อ่าน | พฤติกรรมจริง / ผลต่อแผน |
| --- | --- |
| `src/db/schema.ts` | technologies.popularity=int NOT NULL default3; published defaulttrue; stack/path/preset ไม่มี publication; stepsมีserial id ไม่มีauthored key; rich review fieldsขาด |
| `src/db/seed.ts` | validate legacy catalog แล้วเขียนหลายawait/ลบchild tablesทั้งชุด; ไม่ atomic และไม่ใช่ canonical writer |
| `src/db/queries.ts` | legacy return types; technologiesเติมworksWith/alternatives=[]; stack/pathไม่มีpublished filter; no-env branchคืนdraft fixtures |
| `node_modules/drizzle-orm/neon-http/migrator.js:3–33` | create schema/tableแยก, อ่านjournalล่าสุดด้วยtimestamp, executeแต่ละDDLแยก, insertjournalหลังDDL; ไม่ครอบouter transactionและไม่ตรวจapplied hashครบprefix |
| `node_modules/drizzle-orm/neon-http/session.js:117–158` | batchเตรียมqueriesแล้วส่งclient.transaction; callback transactionโยน unsupported |
| `node_modules/drizzle-orm/migrator.js:3–29` | อ่าน `_journal.json`, splitเฉพาะstatement-breakpoint, SHA256จากSQL bytes/string, ใช้entry.whenเป็นfolderMillis |
| `node_modules/@neondatabase/serverless/README.md:108–158` และ CONFIG.md | HTTP transactionเป็นnon-interactive; Client/Poolรองรับinteractive/sessionผ่านWebSocket. ไม่ใช่APIเดียวกับDrizzle callback transaction |
| `node_modules/drizzle-orm/pg-core/columns/numeric.js` | defaultnumericอ่านเป็นstring; number modeใช้Number(value). ต้องไม่ปล่อยprecisionหายก่อนตรวจ |

[Neon official driver docs](https://neon.com/docs/serverless/serverless-driver) ยืนยันการแยก HTTP/non-interactive กับ WebSocket/interactive. หน้า [Drizzle batch API](https://orm.drizzle.team/docs/batch-api) ที่ดึงวันที่19ยังไม่คืนรายละเอียดtransaction จึงไม่ใช้หน้า shell เป็นหลักฐานแทน installed source. Offline fake-transport probe ของ B0ยืนยัน1request/2queriesและcallback rejectionเท่านั้น ไม่พิสูจน์server rollback.

## Schema convention ที่เสนอ

Canonical domain/DTO ยังคง `src/types/content.ts` และ `src/lib/content-persistence.ts`. SQL columnsใช้snake_case, Drizzle propertiesใช้camelCase; writer/readerต้องmapทุกfieldอย่าง explicit. ไม่เพิ่ม auth, user tables, favorites, progress, revision system หรือ public API. Favorites/progressยังอยู่browserตามแผน.

**Version/publication:** technologies, stack_templates, comparison_presets, learning_paths เพิ่ม `content_version integer NOT NULL DEFAULT 0 CHECK IN(0,1)`; `review_status`, `reviewed_on` nullableสำหรับlegacy; `published boolean NOT NULL DEFAULT false`. CHECK legacyต้องpublished=false และ v1ต้องsource-reviewed/date/required payloadครบ. version0คือunreviewed legacy ไม่ใช่source-reviewed=falseที่ถูกเติมให้ผ่าน. ทั้ง4parentเพิ่ม UNIQUE(slug,content_version) เพื่อให้child FKsตรวจversionได้.

เพิ่มcontent_version0/1ที่ stack_template_items, comparison_preset_items, learning_path_steps, compatibility_rules, technology_relations ด้วย. Child FK(parent_slug,content_version)→parent(slug,content_version) และ endpoint FK(technology_slug,content_version)→technologies(slug,content_version) ป้องกันv1โยงv0. รักษาdelete behaviorเดิม: owning-parent→child cascade; stack/comparison/step endpointไม่cascadeตามเดิม; compatibility/technology relation endpoints cascadeตามเดิม. เพิ่มindexบนreferencing endpointsที่ไม่ได้มีleading PK/indexรองรับ. Publicationของendpointยังเป็นcross-row gate ไม่ใช่ผลของversion FK.

**Conditional CHECK:** ข้อมูลใหม่requiredเฉพาะv1; nullablelegacyไม่ใช่whole-table NOT NULL guarantee. ใช้ `COALESCE(content_version <> 1 OR (complete_v1_predicate), false)` พร้อมCASEป้องกันcastผิดชนิด; missing JSON key/SQL NULLต้องไม่ผ่านเพราะCHECKได้null. ไม่พึ่งAND evaluation orderให้castปลอดภัย. PostgreSQLระบุว่า CHECKรับnullและไม่รับประกันcross-row conditions: [constraints](https://www.postgresql.org/docs/18/ddl-constraints.html).

**Dates:** เสนอเก็บreviewed_on/checked_onเป็นISO date **text** พร้อมSQLformat CHECK `YYYY-MM-DD`; full calendar validityตรวจโดยcanonical validatorก่อนwriteและหลังread. เหตุผลคือรักษาstringเดิม/ไม่ผ่านtimezone และไม่แอบแคบช่วงdomain: validatorปัจจุบันยอมyear0000 แต่PostgreSQL dateไม่มีyear0. นี่เป็นstorage detailที่ขอreview แทนการเปลี่ยนvalidatorเงียบๆ. ไม่อ้างSQLformat CHECKว่าพิสูจน์วันที่จริง. measuredOnในJSONBใช้กติกาเดียวกัน.

**Text/JSON:** v1slug/keyใช้canonicallowercase-hyphen/length≤64; authoredtextใช้nonblank/≤2000, URL≤2048. SQLตรวจJSONkind, required fields/enums และboundsที่ระบุด้านล่าง; applicationยังตรวจunknownfields, nestedtext/URLcredentials/calendar/duplicatearraymembersและrefsครบก่อนwrite. ไม่สร้างgenericSQLvalidationfunctionหรือtriggerเพื่อเลียนแบบvalidatorทั้งชุด. URLprefixCHECKhttp(s)เป็นเพียงพื้นฐาน ไม่แทนURLparserของapp.

## Delta ทุกตาราง

คอลัมน์เดิมที่ไม่กล่าวว่าเปลี่ยนให้คงไว้. Common review/version columnsและFK conventionด้านบนใช้กับทุกตารางที่ระบุ. ชื่อconstraints/indexesในimplementationให้สื่อtable+purposeและไม่เกินขีดจำกัดidentifier; B2bต้องตรวจSQLจริง.

| ตาราง / สภาพเดิม | Columns/mapping ที่เสนอ | DB guarantees / index |
| --- | --- | --- |
| `categories` | คงslug/name/sort_order; ไม่สร้างtaxonomyใหม่จากrole | PKเดิม; slugเป็น14category keysในdomain, nameไม่ว่าง; คงinteger sort_orderเดิม ไม่กำหนดmin0จากseedorder. ถ้าexistingtaxonomyผิดให้preflightหยุด ไม่renameเอง |
| **ใหม่** `content_sources` | id PK; title,url,publisher,checked_on,scope,supports TEXT NOT NULL; subjects JSONB NOT NULL | idslug; nonemptytext/URLformat/dateformat; subjectsarray1..32. subjectsเป็นJSONrefs จึงไม่มีSQLFKถึงtechnology |
| `technologies` | summary→short_description; category→category_slug; คงname,difficulty,website,documentation. เพิ่มscope,facts,eligible_roles,covers,language_slugs,score_rationales,rubric_id,popularity_contextและcommon review/version. editorial4arrays→best_for/not_ideal_for/strengths/weaknessesเดิม; scoresเดิมเก็บ8metrics | CategoryFKเดิม; difficulty3ค่าเฉพาะv1; eligible_rolesarray0..8 ไม่ซ้ำและเป็นcanonicalroles; []คือdisplayable/non-bindable. Optionalcovers0..1เฉพาะbackendและเมื่อระบุfieldต้องeligiblefrontend; language_slugs0..32. เก็บNULLเมื่อdomainละoptionalfield (ไม่เติม[]); factsarray1..16; editorialarrays1..32; scores/rationalesexact8keys; published/version guardห้ามบังคับeligible_rolesnonempty. คงcategory index; ปรับpublished lookupเป็น(content_version,published,name) |
| `technology_relations` | คงsource_slug,target_slug,kind +content_version; directedtupleไม่ถูกทำให้symmetric | PKเดิม(source,target,kind); v1kind=works_with/alternative, no-self; versionendpointFKทั้งสอง; target indexสำหรับreverse lookup |
| `stack_templates` | คงslug/name/description/rationale; เพิ่มrequired_roles,architecture,compatibility_refs,tradeoffs,related_path_slugs JSONB +common review/version. legacydifficulty/suitable_for/pros/consเป็นnullable ไม่มีfakev1values | v1required_roles1..8canonicalroles; architectureobject(kind integrated/separate-backend/api/partial, languageRole frontend/backend, explanation); tradeoffs1..32, compatibility_refs1..32, related_path_slugs0..32; publication index(version,published,name) |
| `stack_template_items` | คงstack_slug/technology_slug/role/position; เพิ่มcontent_version | PK(stack,role)เดิม; v1role8ค่า, position≥0; partial UNIQUE(stack,technology) และ UNIQUE(stack,position) WHERE version=1; versionparent/endpointFK. Selectioncount1..8/roleeligibility/implicitcoverageตรวจapp |
| `compatibility_rules` | คงpairPK(left_slug,right_slug), status; canonicalreason→noteเดิม. เพิ่มnullableid,critical,basis,checked_on,scope,conditions,evidence_refs +content_version | v1idrequired/unique; status4ค่า; basis documented/inferred/unresolved; (status=unknown) iff(basis=unresolved), criticalrequiredboolean; context/refsrequired. v1no-self; partialunique LEAST(left,right),GREATEST(left,right) WHERE version=1 กันreversedpair; versionendpointFKทั้งสอง. ไม่เปลี่ยนunknownเป็นcompatible |
| `comparison_presets` | คงslug/name; เพิ่มscope,rationale +common review/version | v1nonblankmetadata; published index(version,published,name) |
| `comparison_preset_items` | คงcomparison_slug/technology_slug/position +content_version | PK(parent,technology)เดิม; v1position≥0; partialUNIQUE(parent,position); versionparent/endpointFK. จำนวน2..3ตรวจapp; forwardwriterสร้างpositionsตามลำดับ ไม่อ้างCHECKนับchildrows |
| `learning_paths` | คงslug/title/description/difficulty. เพิ่มprerequisites,outcomes,estimated_hours_range,related_technology_slugs,related_stack_slugs JSONB +common review/version. legacyoutcomeและestimated_hoursเดิมnullable | v1difficulty3ค่า; prerequisites/outcomes1..32; estimated_hours_range objectminimum/maximum/basis editorial-estimate, finite minimum>0 และmaximum≥minimum (fractionได้ ไม่มีfixeduppercap); related_technology_slugs/related_stack_slugsอย่างละ1..32; publication index(version,published,title) |
| `learning_path_steps` | **คงid serial PKเดิม**; เพิ่มstep_key,objective,exercise,technology_slugs,evidence_refs +content_version. canonicalkey→step_key; title/path_slug/positionคงเดิม. legacydescription/technology_slugnullableและไม่ใช้แทนหลายtechnology | v1step_keyrequiredslug/pathprefix; partialUNIQUE(path_slug,step_key), UNIQUE(path_slug,position) WHERE version=1; v1position≥0; technology_slugsarray1..2/evidence_refs1..32; versionparentFK; legacy single-tech FKยังคงสำหรับoldcolumn. Path6..10steps/stepmembership/globalstepkeyuniquenessตรวจapp |

รายละเอียดtechnologies: description,languages,use_cases,tagsเป็นlegacy-onlyและต้องยอมNULL/ตัดdefaultที่สร้างcontent; optionalgithub/licenseคงเดิมแต่ไม่แต่งให้canonical. Existingeditorialarraydefaults[]ให้ถอดเพื่อบังคับv1writerระบุauthoredvalues; requiredpayloadCHECKป้องกันNULL/emptyในv1. Legacyค่าที่มีอยู่ไม่ลบ. ไม่เพิ่มresource/license/longdescriptionที่canonicalไม่ได้author.

Optionalcovers/languageSlugsต้องแยกomittedจาก[]ได้ผ่านSQLNULL↔omitted adapter; scalarNULLไม่ถูกแปลเป็นunknownemptyarray. Writerไม่ส่งDTOทั้งหมดเป็นrowด้วยspreadหรือassertcast เพราะfieldsเช่นsummary/key/checkedOnต้องเปลี่ยนชื่อจริง.

### Bounds trace จาก canonical validators — ทบทวน 2026-10-20

อ้างอิง `src/data/validation.ts` ฟังก์ชันvalidateStackTechnologyCatalog, `src/data/content-validation.ts` ฟังก์ชันvalidateReviewedTechnologies/validateReviewedContent และ `src/lib/validation.ts`. [S03 contract](../contracts/stack-decision-v1.md) ระบุชัดว่าeligibleRoles:[]อนุญาตให้แสดงรายการที่ยังไม่bindลงBuilder. ตรวจfield boundsจากsourceทั้งชุด ไม่ได้เปลี่ยนvalidatorsเพื่อให้ตรงproposal.

| Field / collection | Canonical bound และข้อควรระวัง |
| --- | --- |
| technologies | 1..1000ต่อbundle; ไม่จำกัด12ตามsample |
| sources, compatibility, stacks, learningPaths, comparisonPresets, relations | collection0..1000ต่อbundle; sourcefacts/knownrefsอาจทำให้emptycontextไม่เป็นvalidbundle แต่ไม่เพิ่มglobalSQLtablecountCHECK |
| eligibleRoles | requiredarray0..8, uniquecanonicalroles. SQLNULLไม่เท่ากับ[]; published/source-reviewedไม่ได้เพิ่มmin1 |
| covers / languageSlugs | optional; เมื่อมีเป็นarray0..1/0..32. coversมีได้เฉพาะbackendและการระบุfieldแม้[]ต้องมีfrontendeligibility; languageSlugsต้องunique/knowncategorylanguage |
| facts / editorial4lists | facts1..16; แต่ละeditoriallist1..32 ไม่ใช้default[] |
| evidenceRefs / source.subjects / conditions | แต่ละlist1..32. evidenceRefsต้องunique/resolveและครอบsubjectที่อ้าง; source.subjects/conditionsใช้textListซึ่งไม่ได้บังคับunique จึงไม่เพิ่มuniquenessจากsample |
| stack selections / requiredRoles | selections1..8, no duplicate role/technology; requiredRoles1..8โดยunique8roleenum แม้genericcheckReferencesรับได้ถึง32 |
| stack compatibilityRefs / relatedPathSlugs / tradeoffs | 1..32 / 0..32 / 1..32 ตามลำดับ; pathrefsเท่านั้นในกลุ่มนี้allowEmpty |
| path prerequisites / outcomes / relatedTechnologySlugs / relatedStackSlugs | ทุกlist1..32; ref listsunique/known/reciprocalตามกติกา ไม่เติมmin/maxจากpathsample |
| path steps / step technologySlugs | 6..10ต่อpath / 1..2ต่อstep; technologyต้องเป็นpathrelatedmember. step keyเป็นslug≤64/prefixpathและuniqueทั้งbundle |
| comparison items | 2..3knownuniqueitems ไม่บังคับเท่ากับ3 |
| estimatedHours | finite minimum>0, finite maximum≥minimum; fractionได้ ไม่มีvalidatoruppercap ไม่ใช้legacyintegerหรือsamplehoursจำกัดdomain |
| scores / popularity | 8exactmetrics integer1..5พร้อมrationales; measuredpopularity nonnegative safeinteger≤9007199254740991; unmeasuredไม่มีnumericvalue |
| text / slug / URL | nonblanktext≤2000 JSstringcodeunits; slug≤64ตามregex; http(s)URL≤2048/no credentials. SQLchar_length/prefixCHECKเป็นเพียงpartialguard ไม่แทนcanonicalparser |
| persisted child positions | restore/checkPositionsรับnonnegative safeintegerและuniquewithinparent ไม่บังคับcontiguousหรือupper0..7/2/9. SQLinteger≥0+uniqueเป็นstoragepolicy; forwardwriterสร้าง0..n-1จากarrayorder. จำนวนchildตรวจจากdomaincollections ไม่อนุมานmaxstoredpositionจากsample |

SQLintegerpositionsเป็นข้อเสนอstorageชนิดเดิม; maximumที่เกิดจากint32ไม่ใช่canonicaldomainbound. Canonicalforwardwriterมีไม่เกิน10itemsต่อparentจึงเขียนได้โดยไม่เสียข้อมูล แต่adapterต้องปฏิเสธunsupportedstoredpositionsอย่างชัดเจน ไม่coerce. B2testsต้องมีpositivecaseของreviewedtechnologyที่eligibleRoles:[]พร้อมmetadataครบ และpreserveoptionalemptyarrays/omittedแยกกัน; S11ต้องพิสูจน์SQLยอมรับemptyeligibilityเช่นเดียวกัน.

### Popularity และ scores

เปลี่ยนpopularityจากint32เป็น **unconstrained numeric nullable ไม่มีdefault**; เพิ่มlegacy_popularity integerเพื่อเก็บค่าดั้งเดิมครั้งเดียวก่อนclear canonicalvalue. v0ต้องpopularity=NULL/context=NULL; v1unmeasuredต้องNULLและcontextobject{status,note}; v1measuredต้องvalue≥0, value=trunc(value), value≤9007199254740991 พร้อมcontext{status,basis,measuredOn,evidenceRefs}. แยกJSONnullจากSQLNULL, missingstatus/unknownfieldsไม่ผ่านv1payloadvalidation. NaN/Infinity/negative/fraction/unsafeintegerต้องมีnegativeDBtests. Numeric(p,0)ไม่เหมาะเพราะroundก่อนCHECK: [PostgreSQL numeric](https://www.postgresql.org/docs/18/datatype-numeric.html).

เสนอDrizzle defaultnumeric **string mode** เพื่อรักษาค่าที่driverส่งจนกว่าจะdecode. S09writeจากvalidatednumber→String(value); S10readตรวจdecimaltextว่าเป็นnonnegativewhole (อนุญาตfractionalส่วนที่เป็นศูนย์ทั้งหมด), เทียบช่วงด้วยBigIntก่อนNumber แล้วคืนDTOnumber|null. ห้ามNumber(raw)ก่อนตรวจlexicalprecision. นี่เป็นDBadapterdetail ไม่เปลี่ยนPopularityv1หรือContentPersistenceSnapshot.

scoresและscore_rationalesต้องเป็นobjectมีครบ/มีเพียง8keys: beginnerFriendly,performance,scalability,seo,realtime,developmentSpeed,ecosystem,costEfficiency. แต่ละscoreJSONnumberเป็นinteger1..5; แต่ละrationaleJSONstringไม่ว่าง/≤2000; rubric_idไม่ว่าง. ใช้CASEตรวจJSONtypeก่อนnumericcastและCOALESCEfalseสำหรับmissingkeys; ไม่สร้างdefault3/defaultscores. Scope/rubric/evidenceไม่ใช่benchmarkcertification.

### JSONB และ cross-record responsibilities

SQLFKคุมcategory, relationalparent/technologyendpointsและversionalignment; **ไม่คุม** source.subjects, facts.evidenceRefs, popularityContext.evidenceRefs, languageSlugs, stack.compatibilityRefs/relatedPathSlugs, path.relatedTechnologySlugs/relatedStackSlugs, step.technologySlugs/evidenceRefs. แม้มีcolumn.$type<T>() ก็ไม่ใช่runtimecheck/FK.

S09ต้องvalidateทั้งbundleทันก่อนatomicwrite: known/source-subject refs, duplicatearrays, capabilities/coverage/language/architecture, criticalcompatibility, path↔stack reciprocalrefs, childcardinality/order และpublisheddependencies. S10ต้องdecodeเป็นtypedDTOแล้วrestore/validate; queryเฉพาะpublishedv1และตรวจclosureที่ต้องใช้ (รวมunpublishedreferenceddetailsสำหรับvalidationภายในหากจำเป็น) ก่อนคืนpublishedview. DB failure/invalid contentต้องerror; recordmissing/unpublishedต้องnot-foundตามreadercontract. ไม่assertว่าการSELECTเฉพาะpublishedrowsแล้วละrefsที่ขาดทำให้bundlevalid.

## Legacy migration/data impact

0000เดิมกับ `drizzle/meta/0000_snapshot.json` และjournalentry0 **ห้ามแก้/regen/rebaseline**. B0อ่านSHA256ของ0000ด้วยinstalledreaderได้ `01fb865977f5277634dc8b447e6e224590cfcbe1da9d5ca3b63d8185815fdd99`; bytes/lineendingsมีผลต่อhash. ไม่แก้journalเพื่อยอมรับhashที่ต่างโดยไม่ตรวจประวัติ.

0001ต้องaddcolumnsก่อน, copyoldpopularity→legacy_popularityครั้งเดียว, dropoldpopdefault/NOTNULL, altertonumericและsetcanonicalpopularity=NULLสำหรับv0, setall4parentsunpublished, เติมversion0ให้oldrows/children และเพิ่มconditionalconstraints/indexes. การsetpublished=falseเป็นvisibilitychangeที่จงใจ; reviewerต้องรับdataimpactก่อนapply. ไม่rename/delete/resequencelegacyrowsหรือแต่งreviewmetadata/stepkeys; legacykey=NULLยังมีserialidเดิม. v1writerต้องส่งauthoredkeyจริง. ไม่มีautomaticbackfillจากslug/title/index/scoreเก่า.

Conditionalv1uniqueindexesทำให้legacyduplicatepositions/reversedpairsยังเก็บอยู่ได้โดยไม่อ้างว่าตารางทั้งหมดสะอาด; version0ไม่อ่านเป็นpublished. ExistingFK/PKที่ต้องคงและnewversionFKต้องpreflight; หากdirtydatabaseไม่ตรงschema0000ให้หยุด ไม่ลบแถวให้migrationผ่าน. การupgradev0technologyเป็นv1อาจติดversionFKของlegacyedges: S09ต้องวางowned-graphreplacementหรือหยุดเมื่อมีreferencesนอกownership ไม่ลบedgesทั้งหมดเพื่อให้ผ่าน.

## Migration strategy: atomic schema + journal

ไม่แก้node_modules. เปลี่ยนCLIentrypointจากHTTPmigratorไปsmallrunnerที่รับinjectedClientinterface(query)และlocalmanifestจากreadMigrationFiles. ใช้Clientที่อยู่ในdependencyเดิม; ไม่เปลี่ยนgetDatabase()/runtimeadapter ไม่เพิ่มws/pgdependencyหรือเปลี่ยนprojectmodulemode. Node24builtinWebSocketมีในเครื่อง แต่WSS/proxy/targetcompatibilityต้องพิสูจน์ที่S11 ไม่ถือofflineprobeเป็นconnectionproof. คงsecureWebSocket default; ไม่ลดTLSเพื่อให้connectผ่าน.

ลำดับที่เสนอสำหรับ **future explicit --apply** เท่านั้น:

1. อ่าน/validate localjournal+SQLmanifestก่อนconnect: idx/whenเรียงและไม่ซ้ำ, filesครบ, SHA256, transaction-compatible statementsที่reviewแล้ว. RawSQLใช้เฉพาะtrustedreviewedmigrationfiles; journalhash/timestampsใช้parameters, identifiersเป็นfixedconstants. ไม่splitด้วยsemicolonหรือรับSQL/identifierจากuser/webinput. Reject transaction-control, CREATE INDEX CONCURRENTLY, database-level/nontransactionalcommands; localscannerไม่ใช่SQLsandboxแทนhumanreview.
2. `loadDatabaseEnvironment` และS07confirmeddevelopmenttargetguardก่อนสร้างClient; attachsanitizederrorhandler, boundedconnecttimeout. Default/--planทำlocalmanifestonlyไม่โหลดprivateenv/ไม่connect; unknownflagหรือไม่มีexplicit--applyไม่มีwrites. `--apply`เป็นoperatorintent ไม่แทนreview/targetauthorizationของขั้นนั้น.
3. DedicatedClientconnect; `BEGIN ISOLATION LEVEL READ COMMITTED`; SET LOCAL lock_timeout/statement_timeout/idle_in_transaction_session_timeout แบบboundedที่review (เสนอ5s/60s/60sเป็นค่าเริ่มทดสอบ ไม่อ้างproductionbudget). จับtransaction-leveladvisorylockด้วยfixedtwo-integerkeyของDEVSTACK migration; ไม่ใช้sessionlockที่ค้างกับpooler. ก่อนเขียนdataให้ตรวจcurrentdatabase/userกับconfirmedcontextอีกครั้ง; SQLidentityไม่ใช่Neonbranchproof.
4. ภายใต้lock ตรวจjournal/catalogstate, bootstrap `drizzle.__drizzle_migrations` ด้วยschemaเดิม **ในtransactionเดียวกัน** หากเป็นfreshจริง; ตรวจtabledefinitionก่อนเชื่อIF NOT EXISTS. อ่านappliedrowsทั้งหมดและเทียบเป็นexactorderedprefixของlocalmanifestด้วยhash+created_at ไม่เชื่อเฉพาะlatesttimestamp. Unknown/missing/duplicate/out-of-order/hashmismatchหรือexistingtablesที่ไม่มีmatchingjournal→หยุด/ROLLBACK ไม่adoptอัตโนมัติ. Advisorylockserializeได้เฉพาะrunnersที่ร่วมprotocol; ห้ามmanualDDL/oldrunnerคู่กัน.
5. อ่านผลjournalแล้วเลือกpendingในJSผ่านinteractiveClient; executeDDL/backfillตามbreakpointchunksและinsertjournalrowของแต่ละmigrationภายในtransactionเดียวกัน. **หนึ่งCOMMITครอบallpendingmigrationsรวมjournalbootstrap**. Failureใดๆต้องROLLBACK/ไม่printsuccess/ไม่continueคำสั่งถัดไป. ไม่ใช้HTTPdrizzlecallbacktransactionหรือPromise.allสำหรับDDLsequence.
6. COMMITresponseสำเร็จแล้วค่อยรายงานcounts/tagsที่ไม่ลับ; closeClientในfinallyทุกทาง. ถ้าdisconnect/timeoutระหว่างCOMMIT ผลอาจunknown: reportunknownoutcome, reconnectผ่านexplicitrecoverygateแล้วตรวจjournal+schemaภายใต้protocolก่อนretry; ไม่กล่าวว่าrollbackแล้วจากnetworkerror. Suppressrawdrivererror/connectiondetails/SQLparamsจากCLIlogs. ถ้าrollback/endเองล้มเหลวให้คงfailure/unknown ไม่กลบด้วยsuccess.

PostgreSQL[transaction blocks](https://www.postgresql.org/docs/18/tutorial-transactions.html)ให้atomicunit; [transaction advisory locks](https://www.postgresql.org/docs/18/explicit-locking.html#ADVISORY-LOCKS)ปล่อยเมื่อtransactionจบ. [CREATE INDEX CONCURRENTLY](https://www.postgresql.org/docs/18/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY)ใช้ในtransactionblockไม่ได้ จึงเลือกregularindexesในmigrationนี้และยอมรับDDLlockระหว่างmaintenancewindow. **แผนนี้ยังไม่ใช่หลักฐานว่าrunner/DDLชุดจริงrollbackผ่าน.**

HTTPtransactionก็เป็นทางเลือกได้หากเตรียมqueriesทั้งหมดล่วงหน้าและมีDB-sideguardของjournalที่ตรวจภายใต้lockในbatchเดียว. แต่เลือกpendingจากreadนอกbatchมีrace, การguardต้องraiseจริงเมื่อmismatch และcallbackสร้างqueriesไม่ใช่อ่านผลแบบinteractive. สำหรับCLIนี้Clientทำให้journaldecision/rollbackตรงไปตรงมากว่า. ไม่ย้ายS09seedไปClientจากเหตุผลนี้โดยอัตโนมัติ; S09ยังประเมินHTTPatomicbatchตามnotes.

### Fresh / legacy / failure recovery ที่ต้องแยก

| สถานะที่พบเมื่อได้รับDBgateในอนาคต | การทำงาน / recovery |
| --- | --- |
| ไม่มีcatalogobjectsและไม่มีjournal | validateinventory; ในtransactionเดียวbootstrapjournal→0000→0001→journalrows→COMMIT. Failหลัง0000ต้องไม่มีcatalog/journalใหม่เหลือ |
| 0000applied/journalตรงprefixและschemaตรงexpected | apply0001ในtransaction; preserveoldrows/serialids, quarantinev0/unpublish. Failต้องกลับschema+data+journal0000เดิม |
| ทุกmigrationappliedและhash/schemaตรง | no-op; ไม่seedหรือbackfillซ้ำ. ตรวจappliedschemaเพื่อไม่อ้างsuccessจากjournalอย่างเดียว |
| มีtablesแต่ไม่มีjournal, partialDDLจากoldHTTPmigrator, journal ahead/mismatch, unknownobjects | stopและรักษาหลักฐาน; ไม่มีautoDROP/reset/mark-applied. หลังreviewให้เลือกrestoreจากbackup/isolatedbranchหรือforwardrepairที่reviewเฉพาะstate; ไม่แก้0000หรือแอบinsertjournal |
| timeout/disconnectที่COMMITหรือoperatorไม่รู้สถานะ | ห้ามblindretry; ตรวจjournalครบprefix+schemafingerprintก่อนตัดสินpending. Consistentcommitted→no-op; consistentrolledback→retryหลังอนุญาต; mixed/drift→manualrecovery |

ไม่ใช้ข้อเท็จจริงว่าdevelopmentเคยemptyวันที่15ตัดสินวันนี้/targetอื่น. S11ใช้freshisolateddevelopmenttargetและlegacyfixturetargetที่ยืนยันก่อน; B0ไม่สร้างbranchหรือเปลี่ยนS07allowlist. ก่อนdestructive recoveryต้องมีbackup/restorepointและreviewเฉพาะเหตุการณ์. Serialsequenceอาจมีgapหลังrollback; [sequence docs](https://www.postgresql.org/docs/18/functions-sequence.html)ระบุnextvalไม่rollback จึงเทียบsemanticrows/schema/journal ไม่อ้างว่าทุกsequencecounterย้อนกลับหรือใช้serialแทนauthoredidentity.

## Minimal seed/read transition

**B1write entrypoints:** แทนlegacyseedDMLentrypointด้วยdeterministicfailureว่าcanonicalatomicseedยังไม่พร้อม ไม่importclient/getDatabaseหรือโหลดenvเพื่อไปถึงfirstwrite. ระงับmigrate.tsเดิมด้วยเช่นกันจนB3แทนด้วยrunnerที่รับแล้ว เพื่อไม่เหลือช่องเรียกoldHTTPmigratorระหว่างB1–B2. Testsต้องพิสูจน์0clientcalls/0writesและexitnonzeroทั้งสองentrypoints. เก็บcatalog72draftกับseed-datahelperไว้ตามเดิม; S09ทำcanonicalwriterในแพ็กเกจของตน ไม่เปิดoldloopผ่านflagลับ.

**B1readers:** คงlegacyfunctionsignaturesที่มีอยู่ แต่configured-DBbranchต้องthrowtyped/explicitReviewedCatalogReaderUnavailableก่อนgetDatabase. ลบoldDBprojectionsที่เติมrelations=[]และspreadnullablecolumnsเพื่อไม่หลอกtypecheck; ไม่return[]หรือdraftfallbackจากDBexception. Existingno-envpreviewbranchยังเป็นlegacyfixturebehaviorเดิมและต้องระบุว่าไม่ใช่publishedreader; S10รับผิดชอบenvironment/failurepolicyสุดท้าย. ปัจจุบันค้นsrc/app/src/componentsไม่พบimportของqueryfunctionsเหล่านี้ จึงไม่มีเหตุให้แก้UIเพื่อให้stubผ่าน. ทั้งread/writeadmissionทำก่อนschemaได้โดยไม่ต้องแตะcanonicaltypes.

**S10typedreaderที่ยังไม่ทำในB:** inferredDrizzlerows→explicitcolumndecoder→ContentPersistenceSnapshot→restoreContentFromPersistence→publishedview. Decoderต้องcheckversion/pub/rubric, numerictextprecision, ISOdates, JSONruntimefields, preserveoptionalnull/omission, stripDB-onlylegacy/id/timestampcolumns, mapshortDescription→summary/note→reason/stepKey→key/estimatedHoursRange→estimatedHours และloadallrequiredchild/source/relationrows. ห้าม `as ReviewedTechnology[]`/non-null assertionsเพื่อให้ผ่าน. server-only/cache1hour/error/not-found semanticsและtestsเป็นS10.

## Slices / files / acceptance / commands

ทุกsliceเป็น **proposal** รอREVIEWdispatchและประกาศownershipอีกครั้ง. DEVownเฉพาะรายชื่อที่รับ; REVIEWowncentralrecords, DESIGNownbehaviorhandoff. แต่ละsliceไม่เกิน5filesและส่งตรวจเมื่อจบ; ถ้าต้องเพิ่มไฟล์หยุดเสนอdeltaก่อน ไม่รวมS09/S10/S11เข้ามา.

| Slice / dependency | Exact proposed files | Acceptance และ verification |
| --- | --- | --- |
| **B1 fail-before-IO admission** หลังรับB0 | `src/db/seed.ts`; `src/db/migrate.ts`; `src/db/queries.ts`; `src/db/cli-admission.test.ts` NEW; `src/db/queries.test.ts` NEW (5sourcefiles) | Seedและoldmigrateไม่มีenv/client/drivercallsและexitnonzero. Configured-DBreadersทั้งtech/stack/pathrejectก่อนfactory; no-envcaseระบุlegacyfixture. MeaningfulmockadmissiontestsและexistingCLIcompiletests. `npm.cmd run test:run -- src/db/cli-admission.test.ts src/db/queries.test.ts src/db/cli-entrypoints.test.ts`; lint/typecheck. ไม่แตะschema/DB |
| **B2a reviewed schema** หลังB1review | `src/db/schema.ts`; `src/db/schema.test.ts` NEW (2sourcefiles) | InspectgetTableConfig/compiledchecksสำหรับทุกtable, versionFK/index/publishedfalse/numericnullable/nodefault/stablekeys; legacy/new typesไม่มีfakeconversion. `npm.cmd run test:run -- src/db/schema.test.ts src/db/queries.test.ts src/data/content-validation.test.ts src/lib/content-persistence.test.ts`; lint/typecheck. Localtestsไม่อ้างPostgreSQLenforcement |
| **B2b forward migration artifacts** หลังB2areview | `drizzle.offline.config.ts` NEW; `src/db/migration-contract.test.ts` NEW; `drizzle/0001_reviewed_content_v1.sql` NEW; `drizzle/meta/0001_snapshot.json` NEW; `drizzle/meta/_journal.json` APPEND (2source+3artifactfiles) | Offlineconfigไม่มีenv/client/dbCredentials imports; generateจากexisting0000snapshot, appendjournalentry1/ไม่เปลี่ยนentry0หรือ0000bytes. ReviewSQLรวมlegacyquarantine/copy-before-clear/conditionalconstraintsกับsnapshotตรงschema. `npm.cmd run db:generate -- --config=drizzle.offline.config.ts --name=reviewed_content_v1` เป็นproposedlocalcommand: ตรวจinstalledCLIhelp/oldloaderexposureก่อนรัน, ถ้าgeneratednameต่างให้แจ้งก่อนแก้artifact. `npm.cmd run test:run -- src/db/migration-contract.test.ts src/db/schema.test.ts`; lint/typecheck/gitdiffcheck. **ไม่รันdb:migrate/seed/check** |
| **B3 CLI transaction runner** หลังB2b review | `src/db/migration-runner.ts` NEW; `src/db/migration-runner.test.ts` NEW; `src/db/migrate.ts`; `src/db/cli-admission.test.ts` (4sourcefiles) | MockClienttests: lockก่อนjournaldecision, fullprefix/hashcheck, allDDL+journalก่อนoneCOMMIT, failure→rollback/nosuccess/finallyclose, commitunknown; CLIdefault/unknownflagsไม่connect, --applyต้องtargetguardก่อนconnect. `npm.cmd run test:run -- src/db/migration-runner.test.ts src/db/cli-admission.test.ts src/db/cli-entrypoints.test.ts src/db/migration-contract.test.ts`; lint/typecheck/fullunits/`npm.cmd run build`แบบsecret-safeและไม่มีDBreadในprerender. ไม่รันCLIapplyจนS11gate |

Offlineconfigใหม่ในB2bจำเป็นเพราะcurrentdrizzle.config.tsเรียกenvloader; ไม่แก้privateenvเพื่อหลบ. Templateใช้schema/out/dialect/strictที่เหมือนเดิมแต่ไม่มีdbCredentials. GeneratedSQLยังต้องมีreviewedone-timebackfill/preconditionsที่generatorเดาไม่ได้; manualSQLdeltaต้องสอดคล้องsnapshotและมีtests. ไม่แก้existing0000เพื่อทำให้freshpathสั้นลง. B2bต้องทบทวนSEC-M0-01/02ก่อนใช้Kitoldloaderกับtrustedlocalconfig; ไม่ใช้forcefix/override/untrustedconfig/serve mode.

## Verification ที่แบ่งตาม gate

**B1–B3 pure/local:** mockcontrolflow/callorder, no-connectadmission, source/metadata/SQLshape, historicalhash, JSONround-trip/precisioncodecdesign, type/lint/build. ไม่รันDBcommandsเพราะชื่อscriptมีอยู่. CompileCLItestที่มีอยู่เพียงtransformไม่execute. Futuretestfilesในตารางยังไม่มีณB0; เป็นงานที่เสนอเพิ่ม ไม่ใช่ผลผ่านแล้ว.

**S11 real DB gate หลังได้รับtarget+writeauthorization:** freshmigration0000+0001และlegacy0000fixture, allschemaFK/CHECK/unique, zero-measuredvsnull, maxsafe/oversafe/fraction/NaN/Infinity, missingrationale/JSONnull/scalar/invalidversion/publishedlegacy, reversedcompatpair/selfrelation, orphan/crossversionFK/duplicatepositions/stepkeys. ทดสอบdirtylegacyไม่ถูกลบหรือadopt, changedtitle/orderไม่เปลี่ยนauthoredkeyหรือserialexistingid.

InjectfailureหลังDDLแรก/ก่อนjournalinsert/หลังjournalinsertก่อนCOMMIT ทั้งfreshและlegacy; ตรวจschema/data/journalจากconnectionใหม่. Concurrentrunnersต้องserializeและอีกตัวno-op, locktimeoutไม่ทิ้งpartialstate. จำลองCOMMITresponseหายต้องverifyoutcomeก่อนretry. S09เพิ่มseedtwice/change/ownedcleanup/atomicfailure; S10เพิ่มpublishedreader/parity/cache/server-only/DBfailure; S11จึงรวมfresh→seedtwice→changed→failure→queryparityจริง. ไม่ใช้count-only `db:check` เดิมแทนacceptance.

## Reviewer decisions / risks ที่ยังเปิด

- รับหรือปรับCLI-onlyClientstrategy และB1filesก่อนimplementation; HTTPbatchalternativeยังไม่ถูกพิสูจน์สำหรับmigrationguard. WSS/pooledtargetอาจติดnetwork/runtimepolicyที่offlineตรวจไม่ได้; ใช้confirmeddevelopmentendpoint/database/roleเดิมแบบexact ห้ามstrip-pooler/เปลี่ยนendpointหรือroleเอง. ถ้าจำเป็นต้องtargetใหม่ให้กลับS07identitygate.
- รับversion0quarantine/partialv1uniques/versionFK, legacy_popularityarchiveและvisibilitychange; หากต้องdataretention/recoverypolicyต่างให้กำหนดก่อนapply. ไม่อ้างmigrationdownที่จะกู้ข้อมูลที่quarantineกลับมาเผยแพร่ได้อัตโนมัติ.
- รับISOtextdatesและnumericstringDBcodecตามเหตุผลข้างต้น หรือขอเปลี่ยนstorageโดยรักษาdomainrange/precision. ไม่ต้องรอภาพเพื่อเพิ่มauth/progressDB; ไม่มีrequirementนั้น.
- Reviewerแจ้งbehaviorhandoffส่งแล้วและไม่มีdesignblockerสำหรับschema; UIcatalogเริ่มA–Zและแยกpublicempty/error/not-found, logosใช้frontendregistryจึงไม่เพิ่มDBcolumns. ถ้าพบข้อมูลที่canonicalยังไม่มีให้reviewerตัดสินcontractdeltaก่อนfeature ไม่ใช้mockupแต่งpersistedfacts. B0ไม่เปลี่ยนหรือรับUIimplementationแทนDESIGN/REVIEW.
- SEC-DB-02ยังไม่ปิดจนS11failureproof; SEC-DB-01leastprivilege, SEC-WEB-01headers/CSP, SEC-SERVER-01และM0advisoriesยังตามทะเบียนเดิม. B0ไม่รันauditใหม่และไม่อ้างผลวันที่15ว่าเป็นผลวันที่19.

## B0 actual validation

อ่านsource/installeddocsและofficialreferencesข้างต้น; รันlocalinspection+fake-transportprobeด้วย `node --import tsx` ผ่านexit0: 10tables/CHECK0/FK11, 0000hash/24chunks, HTTPfakefetch1ครั้งสำหรับ2queries, unsupportedcallbackreject, realfetch0/DBconnections0. ไม่โหลดprivateenv/config/clientของapp. คำสั่งและขอบเขตทำซ้ำอยู่ใน [handoff](../handoffs/2026-10-19-s08b-planning.md). ไม่รัน179tests/typecheck/lint/buildซ้ำในรอบเอกสารหรืออ้างผลเก่าเป็นใหม่. ตรวจlocaldoclinks/whitespace/ownershipเมื่อปิดB0.
