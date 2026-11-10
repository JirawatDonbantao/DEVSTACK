from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
root=Path(__file__).parent
screens=json.loads((root/'manifest.json').read_text(encoding='utf-8'))['screens']
font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',14)
for kind in ['mobile','desktop']:
 selected=[s for s in screens if (s['width']==375)==(kind=='mobile')]
 for batch in range(0,len(selected),4):
  group=selected[batch:batch+4];tw=375 if kind=='mobile' else 640
  cols=4 if kind=='mobile' else 2;rows=(len(group)+cols-1)//cols
  maxh=max(round(s['height']*tw/s['width']) for s in group)+38
  sheet=Image.new('RGB',(cols*(tw+16)+16,rows*(maxh+16)+16),'#243247');d=ImageDraw.Draw(sheet)
  for i,s in enumerate(group):
   im=Image.open(root/s['png']).convert('RGB');im=im.resize((tw,round(im.height*tw/im.width)),Image.Resampling.LANCZOS)
   x=16+(i%cols)*(tw+16);y=16+(i//cols)*(maxh+16)
   d.text((x,y),s['id'],font=font,fill='white');sheet.paste(im,(x,y+30))
  sheet.save(root/f'review-{kind}-{batch//4+1:02}.png')
# Overview uses first-viewport crops, explicitly identified; full-page review sheets above do not crop.
for kind in ['mobile','desktop']:
 selected=[s for s in screens if (s['width']==375)==(kind=='mobile')]
 tw=188 if kind=='mobile' else 320;th=406 if kind=='mobile' else 225;cols=4;rows=(len(selected)+3)//4
 sheet=Image.new('RGB',(cols*(tw+16)+16,rows*(th+48)+16),'#243247');d=ImageDraw.Draw(sheet)
 for i,s in enumerate(selected):
  im=Image.open(root/s['png']).convert('RGB');im=im.crop((0,0,im.width,min(im.height,812 if kind=='mobile' else 900))).resize((tw,th),Image.Resampling.LANCZOS)
  x=16+(i%cols)*(tw+16);y=16+(i//cols)*(th+48);d.text((x,y),s['page'][:26],font=font,fill='white');sheet.paste(im,(x,y+28))
 sheet.save(root/f'overview-{kind}-viewport-crops.png')
print('Review sheets and cropped overviews exported')
