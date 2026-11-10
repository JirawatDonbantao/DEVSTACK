"""Validate static exports and generate the local design review index."""
from pathlib import Path
import hashlib
import json
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = Path(__file__).parent.resolve()
manifest_path = ROOT / 'manifest.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
screens = manifest['screens']
errors = []
for screen in screens:
    png, svg = ROOT / screen['png'], ROOT / screen['svg']
    with Image.open(png) as picture:
        picture.load()
        if picture.size != (screen['width'], screen['height']):
            errors.append(f"{screen['id']}: dimensions differ")
        if len(picture.convert('RGB').getcolors(picture.width * picture.height)) < 8:
            errors.append(f"{screen['id']}: suspiciously few colors")
    ET.parse(svg)
    if screen['textBoundsOverflow']:
        errors.append(f"{screen['id']}: text outside canvas")
    screen['status'] = 'Export verified; initial visual review complete; grouped corrections applied'
    screen['pngSha256'] = hashlib.sha256(png.read_bytes()).hexdigest()

families = ['home', 'explore', 'technology-detail', 'stack-examples', 'stack-detail',
            'compare', 'questions', 'results', 'builder', 'learning-paths',
            'path-detail', 'saved', 'about', 'not-found']
for family in families:
    for device in ['desktop', 'mobile']:
        if not any(s['id'] == f'{family}-{device}-dark' for s in screens):
            errors.append(f'Missing family: {family} {device}')
assert len(screens) == 47 and not errors, errors
manifest['deliveryStatus'] = 'Complete static page-family coverage; ready for design review, not approved for implementation'
manifest['updatedOn'] = '2026-10-19'
manifest['visualReview'] = {
    'initialBatch': 'All 47 exports inspected through 12 full-page contact sheets; core Home, Results and tool-row exports also inspected individually.',
    'groupedCorrections': [
        'Results leads with stack name, reason, answer summary, then compact tool rows.',
        'Header action changed to secondary styling.',
        'Vercel mark rendered white on its dark tile.',
        'Compare headers aligned with content columns; change/remove action added on desktop.',
        'Single-select questions use radio indicators; final answer summary precedes See starting stack.'
    ],
    'confirmationBatch': ['results-mobile-dark', 'results-desktop-dark', 'questions-step-4-mobile-dark',
                          'compare-desktop-dark', 'review-desktop-03', 'review-desktop-06'],
    'limits': 'Static visual review only. Contact sheets reduce desktop text to 50%. No browser interaction, accessibility conformance, runtime integration or user acceptance was tested.'
}
sources = json.loads((ROOT / 'assets' / 'sources.json').read_text(encoding='utf-8-sig'))
manifest['assets']['provenance'] = []
for source in sources:
    asset = ROOT / 'assets' / f'{source["slug"]}.svg'
    digest = hashlib.sha256(asset.read_bytes()).hexdigest()
    assert digest.lower() == source['sha256'].lower(), f'Asset hash differs: {asset.name}'
    tree = ET.parse(asset)
    assert tree.getroot().attrib['viewBox'] == '0 0 24 24', asset.name
    manifest['assets']['provenance'].append({
        'toolSlug': 'nextjs' if source['slug'] == 'nextdotjs' else source['slug'],
        'asset': f'assets/{asset.name}', 'sourceUrl': source['source'], 'sha256': digest,
        'suppliedBy': 'Coordinator; existing local asset consumed by this design pass'
    })
assert len(sources) == 12
manifest['assets']['limitation'] = 'All 12 tools use sourced Simple Icons marks. Next.js uses nextdotjs.svg. Monochrome theme colors are design treatments; brand/trademark and asset-specific license requirements need release review. No blanket CC0 claim.'
manifest['visualReview']['coordinatorFeedback'] = {
    'review': 'Coordinator reported direct visual inspection and requested real logos plus desktop Tools menu annotation.',
    'independentFinishReview': 'Separate finish-review agent hit a usage limit; no passed result is claimed.',
    'materialFix': 'One batch replaces all tool-role pictograms with 12 sourced logos and documents Tools dropdown in the review index.',
    'confirmation': 'Representative Home, Results, Compare, tool rows and all 12 Explore logos inspected after replacement in dark/light exports.',
    'confirmationFiles': ['review-mobile-01.png', 'review-desktop-06.png', 'compare-three-desktop-dark.png'],
    'confirmedOn': '2026-10-19'
}
manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
qa = {'date': '2026-10-19', 'screens': len(screens), 'pageFamilies': len(families),
      'dimensions': {'desktopWidth': 1280, 'mobileWidth': 375}, 'errors': errors,
      'checks': ['Every PNG decoded and dimensions matched manifest', 'Every SVG parsed',
                 'Every page family has desktop and mobile', 'No recorded text bounds outside canvas',
                 'All images contain varied rendered content'],
      'visualReview': manifest['visualReview']}
(ROOT / 'qa-report.json').write_text(json.dumps(qa, ensure_ascii=False, indent=2), encoding='utf-8')

def link(label, filename):
    assert (ROOT / filename).exists(), filename
    return f'[{label}]({(ROOT / filename).as_posix()})'

lines = ['# DEVSTACK — ชุดภาพออกแบบ v2', '',
         'เริ่มชุดวันที่ 18 ตุลาคม 2026 · ปรับโลโก้และส่งมอบล่าสุด 19 ตุลาคม 2026 · พร้อมตรวจงานออกแบบ · ยังไม่ใช่เว็บไซต์ที่ใช้งานได้', '',
         'ชุดนี้มี 47 ภาพ PNG และ 47 ไฟล์ SVG ครบ 14 กลุ่มหน้า ทั้ง desktop กว้าง 1280 px และ mobile กว้าง 375 px ความสูงปรับตามเนื้อหา รวมคำถามครบ 4 ขั้น เปรียบเทียบ 2–3 เครื่องมือ เมนูมือถือ และสถานะกู้คืน มี Home และ Explore แบบ light เพิ่มด้วย', '',
         '## เปิดดูภาพรวม', '',
         '- ' + link('ภาพรวม desktop (ตัดเฉพาะ viewport แรก)', 'overview-desktop-viewport-crops.png'),
         '- ' + link('ภาพรวม mobile (ตัดเฉพาะ viewport แรก)', 'overview-mobile-viewport-crops.png'),
         '- ' + link('Results ที่ปรับลำดับข้อมูลแล้ว — mobile', 'results-mobile-dark.png'),
         '- ' + link('Home — desktop', 'home-desktop-dark.png'), '',
         'ภาพรวมใช้ดูทิศทางภาพเท่านั้น ภาพเต็มทุกหน้ารวมถึงส่วนล่างอยู่ในตารางต่อไปนี้', '',
         '## ครบ 14 กลุ่มหน้า', '',
         '| กลุ่มหน้า | Desktop PNG | Mobile PNG |', '|---|---|---|']
labels = ['Home', 'Explore', 'Technology detail', 'Stack examples', 'Stack detail', 'Compare',
          'Questions', 'Results', 'Builder', 'Learning paths', 'Path detail', 'Saved', 'About', 'Not found']
for family, label in zip(families, labels):
    lines.append(f'| {label} | {link("เปิดภาพ", family+"-desktop-dark.png")} | {link("เปิดภาพ", family+"-mobile-dark.png")} |')
lines += ['', '## ทุกภาพและต้นฉบับที่แก้ไขได้', '',
          'SVG เก็บข้อความและรูปทรงเวกเตอร์แยกกัน แก้ในแหล่งวาดหรือโปรแกรมที่รองรับ SVG ได้ แต่ยังไม่ได้จัดเป็น Figma components หรือ Auto Layout และยังไม่ได้ยืนยันผลนำเข้า Figma', '',
          '| ภาพ | ขนาด px | PNG | SVG |', '|---|---:|---|---|']
for screen in screens:
    lines.append(f'| {screen["id"]} | {screen["width"]} × {screen["height"]} | {link("ภาพ", screen["png"])} | {link("ต้นฉบับ", screen["svg"])} |')
lines += ['', '## แผ่นตรวจภาพเต็ม', '',
          'แผ่นด้านล่างไม่มีการตัดท้ายหน้า ภาพ desktop ลดเหลือกว้าง 640 px เพื่อจัดวาง ส่วน mobile ใช้ความกว้างจริง 375 px เปิด PNG รายหน้าเมื่อต้องการอ่านรายละเอียด', '']
for device in ['desktop', 'mobile']:
    lines.append('- ' + device + ': ' + ' · '.join(link(str(i), f'review-{device}-{i:02}.png') for i in range(1, 7)))
lines += ['', '## เหตุผลของการออกแบบ', '',
          '- Home มีข้อความหลักและปุ่ม Help me choose จุดเดียวที่เด่น ใช้ตัวอย่าง React → HTTP → FastAPI อธิบายความสัมพันธ์แทนการ์ดตกแต่ง',
          '- Results เริ่มด้วยชื่อชุดและเหตุผลสั้น ๆ แสดงเครื่องมือ 5 แถวตามข้อมูลตัวอย่าง Next.js ครอบคลุม web และ server ในการเลือกเดียว เงื่อนไขการตั้งค่าอยู่ติด Customize stack',
          '- Explore จัดตามชื่อและหน้าที่ Desktop ใช้สามคอลัมน์ Mobile ใช้แถวที่อ่านชื่อได้เต็ม',
          '- Compare บน mobile จัดทีละเกณฑ์แล้วอ่านเครื่องมือครบภายในเกณฑ์นั้น ส่วน 3 เครื่องมือระบุว่า Tailwind CSS มีหน้าที่เสริม ไม่จัดอันดับผู้ชนะ',
          '- คำถามแบ่ง 4 กลุ่ม: โปรเจค ประสบการณ์ สิ่งสำคัญ และภาษา ตัวเลือกข้อเดียวใช้ radio หลายข้อใช้ checkbox มีค่าเมื่อข้ามและสรุปก่อนดูผล',
          '- เมนูหลักคือ Explore, Stack examples, Learn และ Tools ซึ่งรวม Compare กับ Builder ส่วน Saved และ Theme เข้าถึงได้จาก header/เมนูมือถือ',
          '- Annotation: Tools บน desktop เป็นปุ่มเปิด dropdown ใต้ชื่อเมนู กว้าง 240 px มีสองแถวสูงอย่างน้อย 44 px: Compare tools → หน้า Compare และ Build a stack → หน้า Builder ใช้ surface/เส้นขอบของธีม คลิก Tools ซ้ำ คลิกภายนอก หรือ Escape เพื่อปิด คืน focus ให้ Tools เมื่อปิดด้วย Escape แถวเมนูต้องเข้าถึงด้วยคีย์บอร์ด ภาพ header แสดงสถานะปิด; คำอธิบายนี้กำหนดสถานะเปิดสำหรับพัฒนาภายหลัง ยังไม่ได้ทำ interaction จริง',
          '- สีหลัก dark ink / blue / cyan / white สีม่วงเป็นป้ายรอง สีเหลืองสำหรับเงื่อนไข สีแดงสำหรับข้อผิดพลาด ไม่มีสีเขียวที่ทำให้ชุดตัวอย่างดูเหมือนผ่านการทดสอบแล้ว', '',
          '## ขอบเขตเนื้อหาและสถานะ', '',
          'ข้อมูลภาพอ้างอิงชุดตัวอย่างในโปรเจค: 12 เครื่องมือ 3 stacks และ 1 learning path ทุกหน้ามีป้าย EXAMPLE / UNPUBLISHED ไม่ใช่ผลจาก recommendation engine ไม่มีคะแนนที่สร้างขึ้น ไม่มีคำรับรอง compatibility ทั้งชุด และไม่สื่อว่าเป็นแค็ตตาล็อกเต็ม', '',
          'states-1 เป็นแผ่นแสดง Loading, Query error, ข้อมูลไม่พอแนะนำ และไม่พบผลค้นหา ส่วน states-2 แสดง Unknown, Incompatible, กู้คืนลิงก์บางส่วน, Copy failure และ Storage failure แต่ละบล็อกเป็นคนละสถานการณ์ ไม่ได้เกิดพร้อมกันในหน้าจริง ตัวอย่าง Drizzle/Python ใช้สาธิตการเลือกผิดบทบาท ไม่ได้เพิ่ม assessment record ใหม่ในข้อมูลโปรเจค', '',
          'ภาพ Saved และ Path detail แสดงตัวอย่างข้อมูลในเบราว์เซอร์ ไม่มีการบันทึกจริง ปุ่ม ลิงก์ ตัวเลือก และเมนูในภาพยังไม่โต้ตอบ การแสดงแหล่งอ้างอิงแบบขยาย ตัวเลือกเปลี่ยนเครื่องมือ และความคืบหน้าระหว่างบทเรียนยังเป็นรายละเอียดที่ต้องกำหนดเมื่อทบทวนพฤติกรรมก่อนพัฒนา', '',
          '## โลโก้และข้อจำกัด Figma', '',
          'ใช้โลโก้จริงครบ 12 เครื่องมือจากไฟล์ Simple Icons ที่ coordinator เพิ่มไว้ใน assets/ โดยตรวจ hash เทียบ assets/sources.json แล้ว ทุกไฟล์ใช้ viewBox 0 0 24 24 และสี monochrome ที่อ่านได้ในแต่ละธีม Next.js ใช้ nextdotjs.svg แบบสัญลักษณ์วงกลมแทน wordmark ขนาดเล็ก แหล่งไฟล์และ hash อยู่ใน manifest; ไอคอนสถานะและการกระทำไม่เปลี่ยน', '',
          'Figma อ่านไฟล์เดิมได้ แต่คำขอเตรียมฟอนต์ถัดไปติด Starter MCP quota จึงไม่ได้สร้างหรือแก้หน้า v2 ใน Figma ชุดนี้ส่งเป็น PNG/SVG ตามทางเลือกที่อนุญาต ไม่มีการเรียกต่อเพื่อเลี่ยง quota', '',
          'คำขอดาวน์โหลดก่อนหน้านี้ของแชตออกแบบไม่ได้ทำงาน เพราะระบบตรวจอนุมัติอัตโนมัติถึงขีดจำกัดบัญชี รอบแก้ล่าสุดใช้ไฟล์ใน workspace ที่ coordinator จัดเตรียมและระบุแหล่งที่มาแล้ว ไม่มีคำขอดาวน์โหลดใหม่จากแชตนี้ ก่อน release ต้องตรวจสิทธิ์ราย asset และข้อกำหนดเครื่องหมายการค้า ไม่ได้อ้างว่าโลโก้ทั้งหมดเป็น CC0', '',
          '## การตรวจงาน', '',
          'ตรวจภาพแรกครบทุกหน้าผ่านแผ่นเต็ม 12 แผ่น และตรวจ Home/Results/tool row รายภาพ จากนั้นแก้รวมหนึ่งรอบ: ลำดับ Results, น้ำหนัก header, สีโลโก้ Vercel, แนวคอลัมน์ Compare และเส้นทางจบคำถาม ตรวจยืนยันอีกหนึ่งชุดเฉพาะภาพตัวแทนที่ได้รับผลกระทบ ไม่พบข้อความล้นขอบภาพจากการวัด แต่การวัดขอบไม่ใช่หลักฐานว่าองค์ประกอบทุกคู่ไม่ทับกัน', '',
          'รอบ material feedback เพิ่มเติม: coordinator เปิดตรวจภาพเองและให้แก้โลโก้กับคำอธิบาย Tools dropdown แก้รวมหนึ่ง batch แล้วตรวจภาพตัวแทน Home, Results, Compare, tool row และโลโก้ครบ 12 ใน Explore dark/light; independent finish-review agent ติด usage limit จึงไม่มีผล passed จาก agent นั้น', '',
          'การตรวจนี้เป็น visual review ของภาพนิ่ง ไม่ได้ทดสอบ browser, keyboard, screen reader, engine, clipboard หรือ storage และยังไม่ใช่การอนุมัติงานโดยผู้ใช้', '',
          '- ' + link('แหล่งโลโก้ทั้ง 12 และ hash ที่ coordinator จัดเตรียม', 'assets/sources.json'),
          '- ' + link('Manifest พร้อมขนาด สถานะ และ hash ของทุกภาพ', 'manifest.json'),
          '- ' + link('รายงานตรวจ export และ visual review', 'qa-report.json'),
          '- ' + link('ต้นฉบับวาด SVG', 'draw_mockups.py'),
          '- ' + link('ตัวแปลง SVG เป็น PNG', 'render.cjs'),
          '- ' + link('ตัวสร้าง contact sheets', 'contact_sheets.py'),
          '- ' + link('ตัวตรวจและจัดทำดัชนีนี้', 'package_review.py'), '',
          'ใช้ Python/Pillow สำหรับจัดข้อความและวาด SVG แล้วใช้ sharp แปลง PNG ไม่มีการสร้าง HTML/JS เว็บไซต์หรือรันแอป และไม่ได้เปลี่ยน src, public, dependencies, tokens หรือข้อมูลกลาง', '']
(ROOT / 'README.md').write_text('\n'.join(lines), encoding='utf-8')
print(json.dumps({'screensVerified': len(screens), 'families': len(families), 'errors': errors, 'index': str(ROOT / 'README.md')}))
