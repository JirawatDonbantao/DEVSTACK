# Reviewed content → persistence v1 — S08-A

วันที่ 2026-10-15. เสนอ contract/mapping ให้ reviewer รับก่อน S08-B. เอกสารนี้ **ยังไม่เปลี่ยน schema หรืออนุญาต migration/seed**. อ้างอิง [S08 brief](../planning/s08-schema-brief.md), [S06 rubric](reviewed-samples.md) และ [role/result contract](stack-decision-v1.md).

**สถานะติดตามวันที่25:** contract นี้รับแล้วตาม [S08-A review](../handoffs/2026-10-16-s08a-review.md); local schema/SQL/migration runner มีผลรับถึง [S08-B3](../handoffs/2026-10-23-s08b3-review.md). ข้อความ gate ด้านล่างบันทึกสิ่งที่ยังรอในวันที่15 ไม่ใช่สถานะล่าสุดของทุกชิ้น. ปัจจุบันเปิด [S09-B1 row codec](../handoffs/2026-10-25-s09-review-dispatch.md); actual SQL/DB proof ยังไม่ผ่านและไม่มีสิทธิ์ apply จาก contract นี้. Mapping/population/precision/publication constraints ยังคงเป็นข้อกำหนด.

## Canonical model และ legacy boundary

`src/types/content.ts` เป็น canonical ของ reviewed content โดยย้าย shapes จาก S06 มาใช้ร่วมกัน. Types ได้แก่ ReviewedTechnology, ContentSource, ContentCompatibility, ReviewedStack, ReviewedLearningPath, ReviewedComparisonPreset และ ReviewedContentBundle. `Sample*` ใน S06 เป็น aliases/subsets ของ types นี้: unpublished และ unmeasured; ไม่คัดลอก field definitions เป็นอีก model หนึ่ง. Static records และ claims ของ S06 คงเดิม.

`src/types/domain.ts` ยังเก็บ `Technology`, `StackTemplate`, `LearningPath` ตาม legacy consumers. Draft72รายการ, recommendation เก่า, seed/query/UI ยังใช้ API เดิมอย่างชัดเจน. ตัวเลข popularity ใน legacy draft ไม่ได้กลายเป็น measurement; legacy path steps ไม่มี authored key. **ไม่แปลง legacy records เป็น reviewed โดยเติม metadata หรือ keys ปลอม.** Canonical validator/projection ปฏิเสธ legacy input ที่ไม่มี rich contract.

ReviewedContentBundle ต้องระบุ rubricId, sources, technologies, compatibility, stacks, learningPaths, comparisonPresets และ relations. S06 tests ใส่ accepted rubric ID และ empty comparison/relation context อย่าง explicit เพราะชุดนั้นไม่มีสองกลุ่มนี้. ไม่มี production catalog adapter ถูกเชื่อมในรอบนี้.

## Publication และ measurement

`reviewStatus: source-reviewed` ไม่เท่ากับ published. Canonical publicationStatus เป็น unpublished/published; projection map ไป boolean และ sample ทุก record เป็น false. Future SQL default ต้องเป็น false สำหรับ technologies/stacks/presets/paths. Input ต้องมี status ถูกต้องก่อน projection; missing/invalid status ไม่ได้ถูกเติมเพื่อผ่าน validation. การระบุ published เป็น authored intent ยังต้องผ่าน editorial/license/release gate ไม่ใช่ automatic certification จาก helper.

Popularity v1 มีสองกรณี:

- unmeasured: เก็บ note; persisted value เป็น **null** และ popularityContext เก็บ status/note เดิม. ไม่ใช้0/default3 และไม่จัดอันดับ unknown ด้วยตัวเลขแทน.
- measured: **nonnegative safe integer count** 0 ถึง9,007,199,254,740,991 พร้อม basis ที่บอก metric/unit/window/method ใน scope ของ measurement, measuredOn และ evidenceRefs ที่ resolve ได้. Validator ตรวจ structural basis/date/refs ไม่พิสูจน์ว่าเลขตรงกับแหล่งจริง. Zero ที่มีหลักฐานครบแตกต่างจาก null.

คะแนน ordinal1–5, เปอร์เซ็นต์/เศษส่วน, จำนวนเกิน safe integer หรือ decimal measurements ไม่อยู่ใน popularity v1. ต้องออก contract ใหม่ที่รักษา precision เช่น decimal/string + unit ก่อนรองรับ ไม่ round/coerce หรือเอา legacy1–5มาอ้างเป็น count. Synthetic zero ใน tests มี source example.test และระบุ TEST ONLY; ไม่ใช่สถิติที่เผยแพร่.

**Storage recommendation สำหรับ S08-B:** SQL `numeric` แบบไม่บังคับ scale, nullable, ไม่มี default; CHECK nonnegative, integer-valued และ <=9,007,199,254,740,991 เมื่อไม่ null. เลี่ยง numeric(p,0) ที่อาจ round ก่อนตรวจ; ไม่ใช้ integer32ซึ่งครอบคลุมช่วงนี้ไม่ได้. Installed Drizzle0.45.2 numeric column declarations รองรับ number mode; ใช้ได้เมื่อ DB range/integrality CHECK อยู่จริงและ S11พิสูจน์ boundary/round-trip. หากเลือก bigint ต้องรักษาช่วง/driver conversion เดียวกันและระบุการเปลี่ยน storage mappingก่อนรับ. NaN/Infinity/fraction/unsafe integer ต้องถูกปฏิเสธทั้ง app และ DB ไม่ใช่เชื่อเฉพาะ TS number.

เหตุผลเรื่อง scale อ้างอิง [PostgreSQL 18 — Numeric Types](https://www.postgresql.org/docs/18/datatype-numeric.html) ที่อ่านวันที่ 2026-10-15: declared scale อาจปัดค่าก่อนเก็บ ส่วน unconstrained numeric ไม่บังคับ scale. ข้อเสนอนี้ยังต้องมี range/integrality constraints และหลักฐานจาก SQL จริงใน S11.

## Row/column mapping ที่เสนอ

`ContentPersistenceSnapshot` และ pure helpers อยู่ใน `src/lib/content-persistence.ts`. เป็น normalized application write-plan DTO ก่อน DB adapter ไม่ใช่ Drizzle `$inferSelect` และไม่ใช่ SQL migration. Snapshot version=1; parent rows contentVersion=1. ข้อมูลที่ต้องรักษามีดังนี้:

| Canonical / write-plan | Persistence ที่เสนอ | หมายเหตุ |
| --- | --- | --- |
| sources[].id + URL/publisher/date/scope/supports/subjects | `content_sources` natural ID; text/date + bounded subjects JSONB | Dates เป็น ISO date strings; เก็บ claim scope ไม่ใช่ URL สำเร็จอย่างเดียว |
| technology.slug/name/category | existing technologies PK/name/category FK; DTOใช้ categorySlug | หมวดไม่กลายเป็น role eligibility |
| summary/scope/facts/editorial/resources | authored columns + bounded JSONB blocks | summary ใช้แทน short_description ได้โดยตรง; ไม่มีการสร้าง long description/license/useCases ที่ S06 ไม่ได้ author |
| eligibleRoles/covers/languageSlugs | bounded JSONB capability fields | canonical8roles; expliciteligibility, implicitbackend และ language fit รักษาครบ |
| ratings[metric].score | scores JSONB ครบ8keys | integer1–5 ไม่มี default scores |
| ratings[metric].rationale + bundle.rubricId | score_rationales JSONB + rubric_id ต่อ technology row | Inverse ตรวจ key set และ rubric ID สอดคล้อง snapshot |
| popularity union | nullable numeric + popularity_context JSONB | Context เก็บ unmeasured note หรือ measured basis/date/evidence; scalarกับstatusต้องสอดคล้อง |
| reviewStatus/checkedOn/publicationStatus | review_status/reviewed_on/published + content_version | Reviewedแยกpublished; SQLdate mappingต้องรักษา YYYY-MM-DD ไม่เปลี่ยนวันจากtimezone |
| stack metadata/architecture/requiredRoles/tradeoffs/refs | stack_templates authored columns/JSONB | ไม่เติม difficulty/suitableFor/pros ปลอมเพื่อผ่าน legacy NOT NULL |
| stack.selections | stack_template_items: stackSlug/role/technologySlug/position | FK parent/technology, canonicalrole, one technology once, unique parent/role และ parent/position |
| compatibility | compatibility_rules scoped record พร้อม id/status/critical/basis/date/reason/conditions/evidenceRefs | Unknownยังเป็นunknown; endpointsFK, no self/duplicate unordered pair. Inferredไม่กลายเป็นdocumented |
| comparison metadata/items | comparison_presets + comparison_preset_items | 2–3knownuniqueitems, positionเก็บลำดับ, FK/unique parent+item/position |
| learning path metadata | learning_paths + bounded authored JSONB | prerequisites/outcomes/estimatedrange+basis/relatedrefs ไม่ยุบเป็น duration/outcome ที่แต่งใหม่ |
| path.steps[].key | learning_path_steps authored step_key + pathSlug | Identityคือ(pathSlug,key); positionไม่ใช่identity, titleเปลี่ยนแล้วkeyเดิม |
| step objective/exercise/technologySlugs/evidenceRefs | authored step columns + bounded JSONB | ไม่ยุบหลายtechnologyเหลือsingle slugโดยทำข้อมูลหาย |
| directed technology relations | technology_relations source/target/kind | works_with/alternative; no self/duplicate directedtuple; FK endpoints |

JSONB references เช่น source evidence IDs, languageSlugs, path/stack related refs และ step technologySlugs ยังต้องตรวจ known/publication gates ที่ application ถ้า schema ไม่ normalize เป็น join tables. อย่าอ้างว่า SQL FK ตรวจ JSONB refs เหล่านี้. References ที่เก็บ relational ต้องใช้ FK จริง. ตาราง/column naming สุดท้ายและ SQL diff เป็นงาน S08-B; semantic fields ข้างบนต้องไม่หายจากการเปลี่ยนชื่อ.

## Validation และ publication gates

`src/data/content-validation.ts` เป็น implementation ร่วมของ reviewed boundary; S06 `samples/validation.ts` เหลือ policy wrapper จำกัด12technologies/3stacks/1path/unpublished/unmeasured. Canonical ไม่ hard-code จำนวน S06 และยังมี collection/text/ref bounds. ปฏิเสธ unknown fields แทนการส่ง hidden payload ลง JSONB; ตรวจ malformed nested JSON, unsafe/credential URLs, duplicate/missing refs, score/rationale keys, role coverage, architecture/language, compatibility และ metadata.

Critical pairs ไม่ยอมให้หลบด้วยการละ assessment หรือ critical=false; unknown critical หรือ incompatible ไม่เข้า coherent reviewed stack. Compatibility unknown ที่อยู่นอก stackเก็บเป็นความรู้ที่ยังไม่ resolve ได้ตาม S06. เทคโนโลยี/stack/path/preset ที่ published ต้องไม่อ้าง draft/unpublished endpoints; related path/stack links ตรวจ reciprocal ด้วย. Generic source-reviewed status ไม่ได้พิสูจน์ facts/license/ranking หรือความเข้ากันของ installed tuples.

Pure preparation validate ทั้ง bundle ก่อนคืน write plan; ไม่มี driver/IO. คืนข้อมูลที่ copy แยกจาก authored input. Inverse copy จาก typed stored DTO, ตรวจ version/publication/rubric/popularity consistency, orphan rows, safe nonnegative positions และ duplicate parent-position ก่อนประกอบ canonical แล้ว validateอีกครั้ง. ไม่ใช้ parserนี้รับ arbitrary HTTP body/Drizzle raw rows โดยตรง; S10ต้องมี explicit typed DB-column adapter และ network/body limits เป็นอีก boundary.

Prepared/restored objects เป็น detached copies ไม่ใช่ frozen/authorized transaction. Callerยังแก้ snapshotได้. **S09ต้อง validate payload ที่จะ write ทันก่อนเริ่ม atomic write**; copyไม่ใช้แทนvalidationหรือtransaction. Regression ของ SEC-DATA-02 ตรวจ input→snapshot, snapshot→input, stored→restored และ restored→stored mutation isolation.

## Stable identity และ legacy schema transition

1. New reviewed paths ใช้ authored keys ที่ติด path prefix และไม่ซ้ำ; helperไม่ generate keysจากtitle/position. เมื่อสลับลำดับจะเปลี่ยนpositionเท่านั้น. Restoreเรียงตามpositionแม้ DBคืนchildrowsสลับกัน และปฏิเสธorphan/duplicate/negativeposition.
2. เสนอเก็บ existingserial IDs ไว้สำหรับ legacy rows; ไม่เอาserial/title/indexมาแสร้งเป็นauthoredkey. หากมีlegacyrowsเมื่อapply ให้คง step_key เป็น unmapped/nullพร้อม legacy contentVersion และ unpublished จนได้รับ authored mapping. Canonical rows ต้องมี keyจริงก่อนwrite/publication.
3. S08-Bต้องออกแบบ conditional new-row constraints หรือ one-time reviewed backfill ที่อธิบาย data impactก่อนapply. หากใช้nullable legacytransition ต้องแยกlegacy/v1ชัดและไม่อ้างwhole-table NOT NULL guarantee. ไม่ backfillใหม่ทุกseed และไม่ลบserialhistoryโดยเดา. Devปัจจุบันไม่มีpublictablesตาม [reviewer checkpoint](../reviews/2026-10-15-security-checkpoint.md) แต่ห้ามใช้ข้อเท็จจริงนั้นสรุปว่า migration history ไม่เคยใช้ที่อื่น.
4. Proposed DB guarantees: PK/FK, enum/CHECK, no-self, uniqueunorderedcompatpair, unique(path,key), unique(parent,position), nonnegativepositions, all8scores/integerbounds และ numericmeasurementrange/contextconsistency. Cross-rowpublication/evidence/capabilitysemanticsอยู่ preflight/atomicseed/publish/querygates ไม่ใช่ CHECK ที่แอบqueryข้ามrow.

Legacyconsumer transitionต้องรับก่อน S08-B ถ้า schema types เปลี่ยน: เก็บ oldrowsเป็นlegacy/unpublished, nullable metadataสำหรับข้อมูลที่ยังไม่review; **ห้าม default facts/rationale/key/popularity**. Disable legacyseedที่ preflightก่อน write แรกจน S09รับcanonical atomic writer ไม่ปล่อยให้loopเก่าเขียนบางส่วน. ถ้าnullable/newcolumnsทำให้oldqueriesไม่compile ให้เพิ่ม minimal explicit legacy-read guard/adapterที่failclosedเมื่อเจอcanonical/unknown/nullข้อมูลที่oldAPIแทนไม่ได้ ไม่เติม0/[]เพื่อซ่อนการสูญเสียfactsหรือกลับdraftfallback. New reviewed readerเป็นS10และต้องใช้canonicalcontractนี้.

ไฟล์ consumerที่อาจต้องขยายในBคือ `src/db/seed.ts` (fail-before-write admission) และ `src/db/queries.ts` (explicit type transition เท่านั้น). ต้องแจ้งdelta/ownershipก่อนแก้และแยกจาก S09atomicseed/S10queryfeature. **ยังไม่แตะสองไฟล์นี้ใน S08-A** และไม่เปลี่ยน global module mode/domain legacy APIเพื่อเลี่ยงtypeerrors.

## Gate ที่ยังไม่ผ่าน

ยังไม่มี generated schema/SQL/DB constraints proof, migration backfill/recovery, actual SQL round-trip หรือ atomic seed. Installed Neon HTTP migratorไม่มีtransactionครอบstatementsตาม SEC-DB-02; S08-Bต้องเสนอ atomic/recovery strategyก่อน apply และ S11ต้องinject migration failureตรวจschema/journal. อ่าน [security checkpoint](../reviews/2026-10-15-security-checkpoint.md) กับ [Neon HTTP notes](../technical/neon-http-seed-notes.md).

CSP/HTTP hardening (SEC-WEB-01), least-privilege runtime (SEC-DB-01), server-only/query/failure semantics (SEC-SERVER-01), full editorial/license และ release gates ไม่ได้ปิดจาก unit/shape tests เหล่านี้. ไม่ทำ grants, DB writes, UI/config changes หรือ production ใน S08-A.
