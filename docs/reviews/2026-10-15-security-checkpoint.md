# DEVSTACK — Security checkpoint

ตรวจวันที่ 15 ตุลาคม 2026 (Asia/Bangkok). ขอบเขตคือ source ปัจจุบัน, public assets ของ production build ที่มีอยู่, HTTP ในเครื่อง และ Neon development แบบอ่านอย่างเดียว. ยังไม่ใช่การรับรองความปลอดภัยของเว็บที่ Deploy แล้ว และไม่ใช่ penetration test ครบทุกเส้นทาง

**สถานะติดตามวันที่25:** ผลสแกน/HTTP/DB/audit ด้านล่างเป็นหลักฐานวันที่15 ไม่ได้รันใหม่จากการอัปเดตนี้. งาน local schema/SQL/runner รับถึง [S08-B3](../handoffs/2026-10-23-s08b3-review.md) และเปิดเฉพาะ [S09-B1 pure codec](../handoffs/2026-10-25-s09-review-dispatch.md). Actual DB atomicity/definitions, least privilege, published reader และ web hardening ยังต้องผ่าน gate ของตน; อย่าปิด security issues จาก mock/shape tests. การอ่าน DB ใน checkpoint เดิมไม่ใช่สิทธิ์เชื่อม DB ในรอบปัจจุบัน.

## ผลตรวจที่ทำจริง

- ตรวจ 141 ไฟล์ที่ Git จะเก็บ และ public build assets 18 ไฟล์: ไม่พบรหัสปัจจุบันหรือ connection string จาก private env ในไฟล์เหล่านี้ และไม่พบ Neon password token pattern ในไฟล์ repository ที่ตรวจ. ไม่พิมพ์ค่าลับ/บรรทัดที่ตรง และไม่ได้ตรวจประวัติ Git ทุก commit หรือ credential ทุกชนิด
- `.env.local` ถูก Git ignore. `.env.example` ไม่มีรหัส. S07 loader/target guard/readiness มี negative tests และ error output ไม่ echo URI/password. ผล reviewer ล่าสุดก่อน S08-A คือ 149 unit tests ผ่าน; S08-A ยังเปลี่ยน source อยู่ จึงไม่อ้าง149เป็นผล final ของ S08-A
- HTTP smoke ของ build เดิม: `/` status200 และ unknown route status404. ทั้งคู่ไม่มี CSP/CSP-Report-Only, X-Content-Type-Options, X-Frame-Options, Referrer-Policy หรือ Permissions-Policy และมี X-Powered-By: Next.js. เริ่ม server เฉพาะ127.0.0.1ชั่วคราวแล้วปิดหลังตรวจ. HTTPS/HSTSของhostingยังไม่ได้ทดสอบ; การไม่มีHSTSบนlocalHTTPไม่ใช่หลักฐานว่าproductionTLSผิด
- อ่าน source ไม่พบ dangerouslySetInnerHTML/eval/innerHTML/sql.raw ใน app code ที่ค้น และยังไม่มี public route handlers ที่รับ writes. นี่เป็น targeted search ไม่ใช่ข้อพิสูจน์ว่าไม่มี injection ทุกชนิด. ORM/query code และเส้นทางจริงต้องตรวจอีกเมื่อทำ S09/S10/features
- Read-only Neon transaction ตรวจ current role: neondb_owner, postgres_superuser=false, can_create_roles=true, can_create_databases=true, neon_admin_member=true. บัญชีนี้มีสิทธิ์ดูแลสูง ใช้เฉพาะ development ที่ยืนยันแล้วในตอนนี้
- Read-only query ตรวจ public base tables =0. ยังไม่ได้ migrate/seed/เปลี่ยนสิทธิ์หรือเชื่อม production เพื่อทดสอบ
- npm audit วันที่15: production0, full9 dev entries (5high/4moderate) จากสอง chains เดิม ดู M0/S07 reviews. ผล audit ไม่แทนการตรวจ authorization, XSS, SQL injection, secret handling หรือ DB recovery

## Findings / จุดตรวจที่ต้องปิด

| ID / ระดับ | ประเด็น | เจ้าของและเกณฑ์ปิด |
| --- | --- | --- |
| SEC-WEB-01 / P2 hardening ก่อนเผยแพร่ | HTTP build ปัจจุบันยังไม่มี headers ที่ตรวจข้างต้น | DEV + REVIEW ในแพ็กเกจ hardening แยกก่อน public preview/release: เลือก CSP/frame policy ให้ตรง resources และ Next runtime จริง, nosniff/referrer/permissions policy, ลด fingerprint ที่ไม่จำเป็น; ตรวจ browser/HTTP ทั้ง200/404/error, assets/theme/keyboardไม่เสีย. CSPต้องทดสอบว่าใช้งานจริง ไม่ใส่ unsafe blanket policy เพื่อให้ test ผ่าน |
| SEC-DB-01 / P1 release gate | runtime ใช้ owner/admin role หากนำค่าdevไปใช้productionจะมีสิทธิ์เกินงานอ่านcatalog | S10/S33 แยก runtime read-only role กับ migration/seed owner. ตรวจจริงว่า runtime SELECT ได้ แต่ INSERT/UPDATE/DELETE/DDL ที่ห้ามทำถูกปฏิเสธ. ไม่มี public write API/Auth/Adminอยู่ในscopeจึงไม่เพิ่มระบบสมาชิกเพื่อแก้ปัญหานี้ |
| SEC-DB-02 / P1 ก่อน apply migration | installed drizzle-orm/neon-http/migrator.js execute statementsทีละคำสั่ง แล้วเขียน migration journalภายหลัง ไม่มีtransactionครอบชุดในimplementationนี้ | S08-B เสนอ atomic/recovery strategy ก่อนเรียก db:migrate; S11 inject failureกลางmigrationและตรวจschema/journalไม่อยู่ในสถานะที่รายงานสำเร็จผิด. ห้ามอ้างว่าทุกmigrationrollbackเองเพราะใช้Drizzle. ไม่แก้driver/migrationrunnerในS08-Aโดยพลการ |
| SEC-DATA-01 / S08–S11 gate | malformed/untrusted data, unsafe links, missing/duplicate refs, draft publication และผิดboundsต้องไม่ถึงwrite | DEV ทำ meaningful negative tests ก่อน persistence, DB constraints/FKs/uniques, atomic seed rollbackและpublished-query filtering. ทดสอบJSON nested hostile shapesและoversized inputs. ผ่านshapeไม่รับรองfactหรือlicense |
| SEC-DATA-02 / P2 resolved2026-10-16 | เดิม prepareContentForPersistence คืน nested references ร่วมกับ input ทำให้แก้ต้นทางหลัง validate แล้ว snapshot เปลี่ยนตาม; reviewer pure probe ยืนยันจริง | Developerเพิ่มregressionเห็น2failuresก่อนแก้ แล้วstructuredCloneที่prepare/restore boundary. Reviewerอ่านsourceและรัน179units/22filesวันที่15ผ่าน รวมmutation isolationทั้งสองทิศทางของprepareและrestore. รับS08-Aวันที่16; ดูdocs/handoffs/2026-10-16-s08a-review.md. ปิดเฉพาะreference-isolationbug; S09ยังต้องvalidateก่อนatomicwrite เพราะcallerแก้detachedsnapshotได้ |
| SEC-SERVER-01 / S10 gate | DB modulesยังไม่มีserver-only boundaryครบ; query fallback/failure semanticsยังเป็นlegacy | แยกserver-onlyqueryกับCLIส่วนร่วมอย่างชัด, ไม่มีcredentialในclientbundle, productionDBerrorไม่เงียบกลับdraftfixture, parameterizedqueries; ไม่ใช้rawSQLจากuserinput. ตรวจerror pathsและclient import boundaryจริง |
| SEC-M0-01/02 / tracked dev risk | braces/lint และ old esbuild/Drizzle loader chainsยังค้าง | ใช้ทะเบียนM0เดิม: trusted local configsเท่านั้น, ไม่เปิดoldesbuildserve/untrustedCI, ตรวจupstreamก่อนCI/releaseและวันที่21ตุลาคมหรือจุดตรวจที่ถึงก่อน. ไม่force downgradeเพื่อให้จำนวนauditหาย |

P1ในตารางเป็นเงื่อนไขห้ามนำเส้นทางนั้นไปใช้จริงก่อนแก้/ตรวจ ไม่ได้อ้างว่ามีผู้บุกรุกหรือมีproductionที่ถูกเปิดอยู่แล้ว. ปัจจุบันไม่มีเว็บDEVSTACKpublicและยังไม่มีตารางในdevelopment

## หลักฐาน installed migration behavior

`node_modules/drizzle-orm/neon-http/migrator.js`: สร้างschema/journalด้วยsession.execute, อ่านjournalล่าสุด, วนexecuteแต่ละstmt และinsertjournalภายหลัง. `session.js` รองรับbatchผ่านNeon non-interactive transaction แต่ callback transactionโยนunsupported. ต้องเลือกกลไกและพิสูจน์กับversionที่ใช้จริงก่อนwrites; ดู `docs/technical/neon-http-seed-notes.md` ด้วย

## การประสานงาน

ส่งคำกำชับเรื่อง security tests ให้แชตพัฒนาแล้ว โดยคงขอบเขต S08-A. ยังไม่สั่งแก้shared UI/configหรือgrant/revoke rolesระหว่างงานcontracts. Reviewerบันทึกfindingsนี้ในแผนกลางและจะตรวจตามจุดที่เกี่ยวข้องก่อนอนุญาตเผยแพร่. Jirawatยังเป็นผู้ส่งbriefให้แชตออกแบบ
