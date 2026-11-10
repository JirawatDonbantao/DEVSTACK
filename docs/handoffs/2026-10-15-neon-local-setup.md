# Neon development — local environment checkpoint

วันที่2026-10-15 Asia/Bangkok. Jirawatสร้างNeon projectและdevelopment branchผ่านConsoleแล้ว จากนั้นอนุญาตให้reviewerย้ายcredentialsที่รีเซ็ตใหม่จาก.env.exampleไปไฟล์ลับและจัดการเชื่อมต่อเอง. ไม่มีsecretหรือconnectionstringในเอกสารนี้

## Target ที่ยืนยันแล้ว

- Project: devstack / wispy-brook-26200334; organization org-cool-flower-36041859
- Console screenshot: development, parent production, Expires Never, Singapore, Free plan
- Development endpoint: ep-odd-flower-aopnvxdw-pooler.c-2.ap-southeast-1.aws.neon.tech; database neondb / role neondb_owner
- Endpoint mappingอิงConsole development connection modalที่ผู้ใช้ส่ง. SQLตรวจdatabase/userได้ แต่ไม่ได้พิสูจน์branchnameจากSQLเพียงอย่างเดียว

## สิ่งที่ทำจริง

1. ตรวจ.env.exampleแบบไม่แสดงvalues: DATABASE_URLว่าง, PGUSER/PGPASSWORDมีค่า. ประกอบURIจากcredentialsในไฟล์กับdevelopment endpointที่ยืนยันแล้ว; ไม่ใช้รหัสเก่าที่เคยส่งในแชต
2. สร้าง.env.localที่project rootด้วยDATABASE_URL. คืน.env.exampleเป็นตัวอย่างDATABASE_URLว่างพร้อมคำอธิบาย. ไม่พิมพ์credentials, ไม่บันทึกสำเนาในtmp/logs
3. git check-ignoreยืนยัน.env.localถูกignore. ตรวจcurrentHEADและindexของ.env.exampleในmemory: ไม่พบรหัสใหม่ในทั้งสองที่. ไม่ได้ตรวจประวัติGitทุกcommit; ไม่มีcommit/push
4. ใช้installed @next/env.loadEnvConfigโหลด.env.localและinstalled @neondatabase/serverlessทดสอบผ่านHTTP ด้วยread-only SELECT 1 AS connection_test, current_database() AS database_name, current_user AS role_name
5. คำสั่งexit0: connection passed, connection_test1, database_name neondb, role_name neondb_owner, loadedEnvFiles[.env.local]. ไม่มีDDL/DML/migrate/seed

Next.js appโหลด.env.localได้ตามinstalledguide; DB CLI/configปัจจุบันยังไม่โหลดเองอย่างชัดเจน ต้องปิดS07ด้วยtests/guardsและคำสั่งตรวจซ้ำได้ ไม่อ้างว่าDBschemaหรือqueriesพร้อมเพราะSELECT1ผ่าน. ไม่ติดตั้งNeonCLI/plugin/config/neon.tsหรือdependenciesใหม่ ไม่เปิดบริการอื่น

## ส่งต่อ S07

DeveloperรับเฉพาะDBenvloading/readinessและsafe target validation. อ่านexistingCLI/config/Nextinstalledenvguide; ใช้@next/envที่มีอยู่. รักษาexistingenv precedence ไม่โหลด.env.exampleเป็นruntimeenv. Error/outputต้องไม่แสดงURI/password. กำหนดdevelopment identityจากnonsecret context ไม่ใช้ชื่อdatabaseหรือNODE_ENVอย่างเดียวรับรองว่าเป็นdev

ระบุไฟล์ที่จะแก้ก่อนทำ แบ่งแพ็กเกจย่อยเมื่อเกิน~5files. ปิดpuretestsของmissing/invalid/envprecedence/targetmismatchตามความจำเป็น และread-onlyqueryจริง; ตรวจbuildกับenvironmentปัจจุบันโดยไม่อ้างfallbackcatalogว่าเป็นDBproof. ไม่เปิดmigrate/seedเพื่อทดสอบemptyDB

ห้ามแก้privateenvvaluesหรือแสดง.env.localในtooloutput, ไม่แตะapp/UI/design/engine/schema/seed/query/dependenciesหรือcentralstatusโดยไม่มีเหตุจำเป็นที่ส่งreviewก่อน. ส่งhandoffแล้วพักก่อนS08. Reviewerเป็นเจ้าของcentralplan;Jirawatส่งdesignbriefเอง

หมายเหตุ: ผู้ใช้ยืนยันว่าใช้รหัสที่รีเซ็ตแล้ว. ยังไม่ได้ตรวจว่าproductioncredentialเก่าถูกรีเซ็ตด้วยหรือไม่; ห้ามเรียกproductionเพื่อลองรหัสเก่า. การเชื่อมต่อที่ทดสอบครั้งนี้ใช้developmentเท่านั้น
