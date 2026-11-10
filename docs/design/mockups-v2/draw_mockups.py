"""Static design drawing source. Produces editable SVG, manifest and bounds evidence.
No web pages, application code, database, engine or clipboard operations.
"""
from pathlib import Path
from PIL import ImageFont
import html, json, math, re

ROOT = Path(__file__).parent
FONTS = Path('C:/Windows/Fonts')
FONT = {False: FONTS/'segoeui.ttf', True: FONTS/'segoeuib.ttf'}
TOOLS = {
 'react': ('React','Browser UI','Compose interactive interfaces.','frontend'),
 'nextjs': ('Next.js','Web + server','One framework for UI and handlers.','fullstack'),
 'fastapi': ('FastAPI','Python API','Build typed HTTP endpoints.','backend'),
 'typescript': ('TypeScript','Language','JavaScript with type information.','language'),
 'javascript': ('JavaScript','Language','Write browser application logic.','language'),
 'python': ('Python','Language','Write the API implementation.','language'),
 'postgresql': ('PostgreSQL','Database','Store relational application data.','database'),
 'drizzle': ('Drizzle ORM','Data access','Query SQL from TypeScript.','orm'),
 'sqlalchemy': ('SQLAlchemy','Data access','Python Core and ORM interfaces.','orm'),
 'vercel': ('Vercel','Deployment','A Next.js deployment option.','hosting'),
 'vitest': ('Vitest','Testing','Test JavaScript and TypeScript.','testing'),
 'tailwindcss': ('Tailwind CSS','UI styling','Style interfaces with utilities.','ui')}
STACKS = [
 ('Next.js web app','Web + server together',['nextjs','typescript','postgresql','drizzle','vercel'],'A single framework boundary for a small UI and server workflow.','Separate database. Node driver setup needs testing.'),
 ('React + Python API','Separate browser and server',['react','python','fastapi'],'Keep your browser interface and Python API separate.','Configure API contracts and CORS. Storage and hosting undecided.'),
 ('Python API foundations','API only',['python','fastapi'],'Start with JSON endpoints and typed request input.','No persistence, authentication or deployment included.')]
SCREENS = []
class Canvas:
 def __init__(self,key,mobile=False,light=False,title='',height=900):
  self.mobile=mobile;self.light=light;self.w=375 if mobile else 1280;self.pad=20 if mobile else 56
  self.cw=self.w-2*self.pad;self.key=key;self.title=title;self.parts=[];self.bounds=[];self.maxy=0;self.minh=height
  self.c=({'bg':'#F5F8FD','surface':'#FFFFFF','raised':'#EAF0F9','text':'#15263E','muted':'#52657D','line':'#D0DBE9','accent':'#175CD3','on':'#FFFFFF','cyan':'#006D85','purple':'#7047AE','warn':'#79530A','warnbg':'#FFF3D9','error':'#AC302A','green':'#176840'} if light else {'bg':'#0A1423','surface':'#132238','raised':'#1B2D47','text':'#EEF5FF','muted':'#A6B8D0','line':'#2D425E','accent':'#8AC5FF','on':'#071A30','cyan':'#68E0ED','purple':'#BCA9FF','warn':'#F3CA7A','warnbg':'#30291D','error':'#FFABA3','green':'#8AD9B1'})
 def rect(self,x,y,w,h,fill=None,r=0,stroke=None):
  self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill or self.c["surface"]}"'+(f' stroke="{stroke}"' if stroke else '')+'/>');self.maxy=max(self.maxy,y+h)
 def line(self,x,y,x2,y2,color=None,width=1):
  self.parts.append(f'<path d="M{x} {y} L{x2} {y2}" fill="none" stroke="{color or self.c["line"]}" stroke-width="{width}"/>');self.maxy=max(self.maxy,y,y2)
 def txt(self,x,y,value,size=16,bold=False,color=None,width=None,lh=None):
  font=ImageFont.truetype(str(FONT[bold]),size);lh=lh or int(size*1.42);lines=[]
  for para in str(value).split('\n'):
   words=para.split(' ');line=''
   for word in words:
    trial=(line+' '+word).strip()
    if width and line and font.getlength(trial)>width:lines.append(line);line=word
    else:line=trial
   lines.append(line)
  for i,t in enumerate(lines):
   ty=y+i*lh
   self.parts.append(f'<text x="{x}" y="{ty+size}" font-family="Segoe UI" font-size="{size}" font-weight="{700 if bold else 400}" fill="{color or self.c["text"]}">{html.escape(t)}</text>')
   self.bounds.append({'text':t,'x':x,'y':ty,'w':round(font.getlength(t),1),'h':lh})
  end=y+len(lines)*lh;self.maxy=max(self.maxy,end);return end
 def pill(self,x,y,label,tone='muted'):
  w=int(ImageFont.truetype(str(FONT[False]),12).getlength(label))+22
  self.rect(x,y,w,26,self.c['raised'],13);self.txt(x+11,y+4,label,12,color=self.c[tone]);return w
 def button(self,x,y,label,w=None,primary=True):
  w=w or self.cw;self.rect(x,y,w,48,self.c['accent'] if primary else self.c['surface'],8,None if primary else self.c['line'])
  tw=ImageFont.truetype(str(FONT[True]),15).getlength(label)
  self.txt(x+(w-tw)/2,y+12,label,15,True,self.c['on'] if primary else self.c['text']);return y+48
 def link(self,x,y,label):return self.txt(x,y,label,14,True,self.c['accent'])
 def icon(self,x,y,kind,s=24,color=None):
  color=color or self.c['cyan'];q=s/24
  paths={'frontend':'M3 5 H21 V19 H3 Z M3 9 H21 M7 7 H8','fullstack':'M3 4 H21 V15 H3 Z M8 20 H16 M12 15 V20','backend':'M3 4 H21 V10 H3 Z M3 14 H21 V20 H3 Z M6 7 H8 M6 17 H8','database':'M4 6 C4 1 20 1 20 6 C20 11 4 11 4 6 M4 6 V18 C4 23 20 23 20 18 V6 M4 12 C4 17 20 17 20 12','orm':'M4 5 H20 V19 H4 Z M4 10 H20 M10 5 V19','language':'M8 5 L2 12 L8 19 M16 5 L22 12 L16 19 M14 3 L10 21','hosting':'M5 18 H19 C25 18 23 8 18 9 C17 2 6 2 6 10 C0 9 0 18 5 18','testing':'M4 12 L9 17 L20 5 M3 22 H21','ui':'M3 3 H10 V10 H3 Z M14 3 H21 V10 H14 Z M3 14 H10 V21 H3 Z M14 14 H21 V21 H14 Z'}
  self.parts.append(f'<path d="{paths.get(kind,paths["language"])}" transform="translate({x} {y}) scale({q})" fill="none" stroke="{color}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>')
 def logo(self,x,y,slug,s=40):
  asset='nextdotjs' if slug=='nextjs' else slug
  raw=(ROOT/'assets'/f'{asset}.svg').read_text(encoding='utf-8')
  view=re.search(r'viewBox="([^"]+)"',raw).group(1)
  assert view=='0 0 24 24', f'Unexpected logo viewBox: {asset}'
  inner=re.sub(r'^.*?<svg[^>]*>','',raw,flags=re.S);inner=re.sub(r'</svg>\s*$','',inner)
  self.rect(x,y,s,s,self.c['raised'],8)
  ink=self.c['text'] if slug in ('nextjs','vercel') else self.c['cyan']
  self.parts.append(f'<svg x="{x+8}" y="{y+8}" width="{s-16}" height="{s-16}" viewBox="0 0 24 24" fill="{ink}" preserveAspectRatio="xMidYMid meet">{inner}</svg>')
 def toolrow(self,x,y,w,slug,role=None,desc=False,action=None):
  name,default,description,kind=TOOLS[slug];self.logo(x,y+12,slug,40)
  self.txt(x+54,y+10,name,17,True,width=w-70)
  end=self.txt(x+54,y+36,role or default,13,color=self.c['muted'],width=w-70)
  if desc:end=self.txt(x+54,end+5,description,14,color=self.c['muted'],width=w-70)
  if action:self.link(x+w-54,y+17,action)
  h=max(76,end-y+16);self.line(x,y+h,x+w,y+h);return y+h
 def notice(self,x,y,w,title,body,tone='warn'):
  font=ImageFont.truetype(str(FONT[False]),14);n=math.ceil(font.getlength(body)/max(1,w-32))+body.count('\n');h=64+max(1,n)*20
  self.rect(x,y,w,h,self.c['warnbg'] if tone=='warn' else self.c['raised'],8)
  self.txt(x+16,y+13,title,14,True,self.c[tone],width=w-32)
  end=self.txt(x+16,y+38,body,14,color=self.c['text'],width=w-32,lh=20)
  return max(y+h,end+16)
 def header(self,active=''):
  self.rect(0,0,self.w,72,self.c['bg']);x=self.pad
  for dx,dy in [(0,0),(9,0),(0,9)]:self.rect(x+dx,25+dy,6,6,self.c['cyan'],1)
  self.txt(x+27,21,'DEVSTACK',18,True)
  if self.mobile:
   self.line(326,27,350,27,self.c['text'],2);self.line(326,35,350,35,self.c['text'],2);self.line(336,43,350,43,self.c['text'],2)
  else:
   for px,label in [(345,'Explore'),(447,'Stack examples'),(614,'Learn'),(704,'Tools')]:self.txt(px,24,label,14,label==active,self.c['text'] if label==active else self.c['muted'])
   self.txt(847,24,'Saved',14,color=self.c['muted']);self.txt(921,24,'Theme',14,color=self.c['muted']);self.button(1025,14,'Help me choose',199,False)
  self.line(0,71,self.w,71)
 def badge(self,y=91):self.pill(self.pad,y,'EXAMPLE / UNPUBLISHED','purple');return y+42
 def intro(self,title,subtitle='',active=''):
  self.header(active);y=self.badge();y=self.txt(self.pad,y,title,28 if self.mobile else 38,True,width=self.cw)
  if subtitle:y=self.txt(self.pad,y+10,subtitle,15 if self.mobile else 17,color=self.c['muted'],width=self.cw if self.mobile else 800)
  return y+30
 def footer(self,y):
  y=max(y,self.minh-70);self.line(self.pad,y,self.w-self.pad,y);self.txt(self.pad,y+20,'DEVSTACK   /   Understand before you choose.',12,color=self.c['muted']);self.maxy=max(self.maxy,y+64)
 def save(self,y=None):
  if y:self.footer(y)
  height=max(self.minh,math.ceil(self.maxy+20));id=self.key+('-mobile' if self.mobile else '-desktop')+('-light' if self.light else '-dark')
  body=f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{height}" viewBox="0 0 {self.w} {height}"><title>{html.escape(self.title)}</title><rect width="100%" height="100%" fill="{self.c["bg"]}"/>'+''.join(self.parts)+'</svg>'
  (ROOT/f'{id}.svg').write_text(body,encoding='utf-8')
  overflow=[b for b in self.bounds if b['x']<0 or b['x']+b['w']>self.w+1 or b['y']+b['h']>height]
  SCREENS.append({'id':id,'page':self.key,'title':self.title,'width':self.w,'height':height,'theme':'light' if self.light else 'dark','svg':id+'.svg','png':id+'.png','textCount':len(self.bounds),'textBoundsOverflow':overflow,'status':'drawn; visual review pending'})

def diagram(c,x,y,w):
 c.rect(x,y,w,280,c.c['surface'],16, c.c['line']);c.txt(x+20,y+18,'React + Python API',18,True)
 for dy,slug,title,role in [(64,'react','React','Browser interface'),(170,'fastapi','FastAPI','Python API')]:
  c.logo(x+22,y+dy,slug,44);c.txt(x+80,y+dy,title,21,True);c.txt(x+80,y+dy+31,role,14,color=c.c['muted'])
 c.line(x+44,y+118,x+44,y+160,c.c['cyan'],2);c.line(x+39,y+154,x+44,y+160,c.c['cyan'],2);c.line(x+49,y+154,x+44,y+160,c.c['cyan'],2)
 c.txt(x+62,y+128,'HTTP requests',12,color=c.c['cyan']);c.txt(x+20,y+244,'Database and hosting not chosen.',12,color=c.c['muted'],width=w-40)
 return y+280

def home(m=False,l=False):
 c=Canvas('home',m,l,'Home');c.header();y=c.badge()
 if m:
  y=c.txt(20,y,'Choose your\nproject’s tools.',36,True,lh=43);y=c.txt(20,y+14,'Know what each tool does.\nSee how it fits your project.',16,color=c.c['muted'],width=335)
  y=c.button(20,y+24,'Help me choose');c.link(20,y+13,'Explore tools  →');y=diagram(c,20,y+57,335)+28
 else:
  c.txt(56,y+20,'Choose your\nproject’s tools.',58,True,lh=68);c.txt(56,y+173,'Know what each tool does.\nSee how it fits your project.',20,color=c.c['muted'])
  c.button(56,y+254,'Help me choose',225);c.link(305,y+268,'Explore tools  →');diagram(c,737,y+20,487);y=y+365
 c.line(c.pad,y,c.w-c.pad,y);y=c.txt(c.pad,y+27,'From an idea to a starting stack',23 if m else 28,True,width=c.cw)+24
 steps=[('01','Tell us your project','Start with what you want to build.'),('02','Understand the choices','See tools, roles and trade-offs.'),('03','Make the stack yours','Adjust it before you start coding.')]
 for i,(n,title,body) in enumerate(steps):
  x=c.pad if m else 56+i*397;sy=y+i*96 if m else y;c.pill(x,sy,n,'cyan');c.txt(x+48,sy,title,17,True,width=285);c.txt(x+48,sy+28,body,14,color=c.c['muted'],width=285)
 c.save(y+(300 if m else 135))

def results(m=False):
 c=Canvas('results',m,title='Results — internal example');c.header();y=c.badge()+12
 x=c.pad;w=c.cw if m else 680;side=792
 c.logo(x,y,'nextjs',48);c.txt(x+64,y,'Next.js web app',25 if m else 38,True,width=w-64)
 y=c.txt(x,y+66,'One framework for your interface and server.',16,color=c.c['muted'],width=w)+18
 y=c.txt(x,y,'Web app · Beginner · No language preference',13,color=c.c['muted'],width=w)+8
 c.link(x,y,'Edit answers');y+=44
 for slug,role in [('nextjs','Web + server · selected once'),('typescript','Language · backend code'),('postgresql','Database'),('drizzle','Data access'),('vercel','Deployment · optional')]:y=c.toolrow(x,y,w,slug,role)
 ny=y+24 if m else 265;nx=x if m else side;nw=w if m else 432
 ny=c.notice(nx,ny,nw,'Setup needs attention','Separate database required. Use a Node-compatible driver. This integration is inferred, not runtime-tested.')
 ny=c.button(nx,ny+16,'Customize stack',nw);c.link(nx,ny+17,'Setup details and sources  →')
 c.save(max(y,ny)+90)

def tool_spec(m=False):
 c=Canvas('tool-row',m,title='Tool rows — identity and role');y=c.intro('Tools at a glance','Name first. Role second. Details when needed.')
 for slug,role in [('nextjs','Web + server'),('react','Browser UI'),('fastapi','Python API'),('postgresql','Database')]:y=c.toolrow(c.pad,y,c.cw,slug,role,True)
 y=c.notice(c.pad,y+28,c.cw,'Not established','FastAPI + SQLAlchemy: direct integration evidence is still missing.',tone='muted');c.save(y+24)

def explore(m=False,l=False):
 c=Canvas('explore',m,l,'Explore tools');y=c.intro('Find the right tool','12 example tools · Browse by the job they do.','Explore')
 c.rect(c.pad,y,c.cw if m else 650,48,c.c['surface'],8,c.c['line']);c.txt(c.pad+16,y+13,'Search tools by name or role',15,color=c.c['muted']);y+=66
 if m:c.pill(c.pad,y,'All roles');c.pill(122,y,'Filters (0)');c.link(262,y+3,'Clear');y+=48
 else:
  px=c.pad
  for label in ['All roles','Language','Browser UI','Server','Data','Testing']:px+=c.pill(px,y,label,'cyan' if label=='All roles' else 'muted')+10
  c.txt(1080,y+4,'Sort: A–Z',14,color=c.c['muted']);y+=52
 ordered=sorted(TOOLS,key=lambda k:TOOLS[k][0].lower())
 if m:
  for slug in ordered:y=c.toolrow(c.pad,y,c.cw,slug,desc=True)
 else:
  for i,slug in enumerate(ordered):
   x=56+(i%3)*397;sy=y+(i//3)*155;name,role,desc,_=TOOLS[slug];c.rect(x,sy,374,133,c.c['surface'],10);c.logo(x+18,sy+18,slug,40);c.txt(x+73,sy+18,name,19,True);c.txt(x+73,sy+48,role,13,color=c.c['cyan']);c.txt(x+18,sy+87,desc,14,color=c.c['muted'],width=337)
  y+=620
 c.save(y+28)

def tech(m=False):
 c=Canvas('technology-detail',m,title='Technology detail — React');y=c.intro('React','A library for interactive browser interfaces.','Explore');c.logo(c.pad,y,'react',64);c.pill(c.pad+82,y+4,'Browser UI','cyan');c.pill(c.pad+82,y+38,'JavaScript / TypeScript');y+=90
 c.button(c.pad,y,'Compare with Next.js',c.cw if m else 300);y+=78
 blocks=[('Good fit','Interactive browser UI backed by a separate HTTP API.'),('You still choose','Routing, rendering and data integration. React alone is not an API or database.'),('Main trade-off','Reusable components help organize UI, but state and effects take practice.')]
 for title,body in blocks:
  y=c.txt(c.pad,y,title,20,True)+10;y=c.txt(c.pad,y,body,16,color=c.c['muted'],width=c.cw if m else 770)+26
 y=c.txt(c.pad,y,'In this example stack',20,True)+12;y=c.toolrow(c.pad,y,c.cw if m else 770,'fastapi','Separate Python API')
 y=c.notice(c.pad,y+22,c.cw if m else 770,'Setup required','Define API contracts and CORS. The composition is inferred; no integration was executed.')
 c.link(c.pad,y+22,'Read the React documentation  →');c.link(c.pad,y+52,'Add to Builder as browser UI  →');c.save(y+105)

def stack_card(c,x,y,w,i):
 name,arch,slugs,why,caution=STACKS[i];c.rect(x,y,w,250 if w>400 else 300,c.c['surface'],12)
 c.txt(x+20,y+18,name,22,True,width=w-40);c.txt(x+20,y+55,arch,14,color=c.c['cyan'],width=w-40)
 for j,slug in enumerate(slugs):c.logo(x+20+j*50,y+91,slug,36)
 end=c.txt(x+20,y+145,why,15,color=c.c['muted'],width=w-40)
 end=c.txt(x+20,end+12,caution,13,color=c.c['warn'],width=w-40);c.link(x+20,end+17,'View stack  →');return max(y+(250 if w>400 else 300),end+58)

def stacks(m=False):
 c=Canvas('stack-examples',m,title='Stack examples');y=c.intro('Start with an example','Three scoped starting points. Make the choices your own.','Stack examples')
 for i in range(3):
  if m:y=stack_card(c,c.pad,y,c.cw,i)+20
  else:
   # Vertical editorial rows give names and conditions room to breathe.
   name,arch,slugs,why,caution=STACKS[i];c.line(56,y,1224,y);c.txt(56,y+26,name,26,True,width=460);c.txt(56,y+67,arch,15,color=c.c['cyan'])
   for j,slug in enumerate(slugs):c.logo(56+j*54,y+107,slug,40)
   e=c.txt(630,y+28,why,17,width=560);e=c.txt(630,e+14,caution,14,color=c.c['warn'],width=560);c.link(630,e+20,'View stack  →');y=max(y+195,e+65)
 c.save(y+24)

def stack_detail(m=False):
 c=Canvas('stack-detail',m,title='Stack detail — React and Python');y=c.intro('React + Python API','A browser UI and a separate Python service.','Stack examples')
 y=diagram(c,c.pad,y,c.cw if m else 560)+28
 if not m:
  c.txt(710,245,'Why this starting point',24,True);c.txt(710,292,'Keep Python on the server while React handles the browser interface.',18,width=480);c.txt(710,384,'Two runtimes. One explicit HTTP boundary.',16,color=c.c['muted'],width=480)
 y=c.notice(c.pad,y,c.cw if m else 850,'Before you use it','API contracts and CORS need configuration. Persistence, authentication and hosting are separate decisions.')
 y=c.button(c.pad,y+18,'Open in Builder',c.cw if m else 300);c.link(c.pad,y+22,'Learn: Python API foundations  →');c.save(y+95)

def compare(m=False,three=False):
 key='compare-three' if three else 'compare';c=Canvas(key,m,title='Compare tools');y=c.intro('Compare tools','Task: build a browser interface','Tools')
 slugs=['react','nextjs']+(['tailwindcss'] if three else [])
 if m:
  for slug in slugs:y=c.toolrow(c.pad,y,c.cw,slug)
  c.link(c.pad,y+15,'Change tools  /  Remove a tool');y+=62
 else:
  gap=397 if three else 594
  for i,slug in enumerate(slugs):c.logo(56+i*gap,y,slug,44);c.txt(115+i*gap,y,TOOLS[slug][0],24,True);c.txt(115+i*gap,y+34,TOOLS[slug][1],14,color=c.c['cyan'])
  c.link(c.pad,y+65,'Change tools  /  Remove a tool');y+=108
 criteria=[('What it supplies',['Interface components','Interface + server handlers','Utility classes for styling']),('What you still choose',['Routing, rendering and API','Runtime, data access and deployment','UI framework and application behavior']),('Main trade-off',['More setup choices','More framework conventions','Markup carries styling choices'])]
 if three:y=c.notice(c.pad,y,c.cw,'Different roles','Tailwind CSS complements UI tools. It is not a replacement for React or Next.js.',tone='muted')+24
 for label,vals in criteria:
  y=c.txt(c.pad,y,label,20,True)+16
  if m:
   for i,slug in enumerate(slugs):
    c.txt(c.pad,y,TOOLS[slug][0],14,True,c.c['cyan']);y=c.txt(c.pad,y+25,vals[i],16,width=c.cw)+19
  else:
   ends=[]
   for i,slug in enumerate(slugs):x=56+i*(397 if three else 594);c.txt(x,y,TOOLS[slug][0],13,True,c.c['cyan']);ends.append(c.txt(x,y+24,vals[i],18,width=360 if three else 540))
   y=max(ends)+24
  c.line(c.pad,y,c.w-c.pad,y);y+=28
 c.txt(c.pad,y,'No overall winner. Choose by role and trade-off.',14,color=c.c['muted'],width=c.cw);c.save(y+65)

def questions(m=False,step=1):
 c=Canvas('questions' if step==1 else f'questions-step-{step}',m,title=f'Questions — step {step}');c.header();y=c.badge();c.txt(c.pad,y,f'{step} of 4  /  Your project',14,True,c.c['cyan']);y+=36
 titles=['What are you building?','How much coding have you done?','What matters most?','Any language preference?']
 y=c.txt(c.pad,y,titles[step-1],28 if m else 38,True,width=c.cw)+14
 helpers=['Choose the closest project type.','Use your current experience.','Choose any priorities, or leave this blank.','This is a preference, not a requirement.']
 y=c.txt(c.pad,y,helpers[step-1],16,color=c.c['muted'],width=c.cw)+30
 options=[['Portfolio','Blog','Web application','Dashboard','E-commerce','API','SaaS','Realtime app','AI project'],['Beginner','Intermediate','Advanced'],['Beginner friendly','Performance','Scalability','SEO','Realtime','Development speed','Ecosystem','Cost efficiency'],['No preference','JavaScript','TypeScript','Python','PHP','Java','C#']][step-1]
 selected=['Web application','Beginner',None,'No preference'][step-1]
 cols=1 if m else (3 if step==1 else 2);cw=c.cw if m else 360
 for i,opt in enumerate(options):
  x=c.pad+(i%cols)*(cw+24);sy=y+(i//cols)*66;sel=opt==selected;c.rect(x,sy,cw,50,c.c['raised'] if sel else c.c['surface'],8,c.c['accent'] if sel else c.c['line']);c.rect(x+15,sy+17,16,16,c.c['surface'],4 if step==3 else 8,c.c['accent'] if sel else c.c['muted'])
  if sel:c.rect(x+19,sy+21,8,8,c.c['accent'],2 if step==3 else 4)
  c.txt(x+46,sy+12,opt,16,sel)
 y+=math.ceil(len(options)/cols)*66+22
 if step>1:y=c.txt(c.pad,y,['','Skip uses Beginner.','Skip adds no priorities.','Skip uses No preference.'][step-1],14,color=c.c['muted'],width=c.cw)+20
 if step==4:
  y+=12;y=c.txt(c.pad,y,'Your answers',20,True)+12;y=c.txt(c.pad,y,'Web application · Beginner\nNo priorities · No language preference',16,color=c.c['muted'],width=c.cw)+24
 y=c.button(c.pad,y,'See starting stack' if step==4 else 'Continue',c.cw if m else 300);c.link(c.pad,y+18,'Back'+('    /    Skip this question' if step>1 else ' to Home'))
 c.save(y+80)

def builder(m=False):
 c=Canvas('builder',m,title='Build your stack');y=c.intro('Your working stack','Integrated · Next.js supplies web and server roles.','Tools');x=c.pad;w=c.cw if m else 690
 for slug,role in [('nextjs','Web + server · covered'),('typescript','Language · backend'),('postgresql','Database'),('drizzle','Data access'),('vercel','Deployment · optional')]:y=c.toolrow(x,y,w,slug,role)
 c.link(x,y+16,'Change a tool  →');y+=65
 y=c.txt(x,y,'Optional choices',20,True)+12;y=c.txt(x,y,'UI styling and testing are not selected.',15,color=c.c['muted'],width=w)+26
 nx=x if m else 800;ny=y if m else 250;nw=w if m else 424
 ny=c.notice(nx,ny,nw,'Setup required','Node-compatible driver and a separate database. Integration has not been runtime-tested.')
 ny=c.button(nx,ny+18,'Copy stack link',nw);c.txt(nx,ny+16,'Shares choices, not a compatibility guarantee.',13,color=c.c['muted'],width=nw)
 c.save(max(y,ny)+90)

def learning(m=False):
 c=Canvas('learning-paths',m,title='Learning paths');y=c.intro('Learn by building','A focused path from concepts to a small working exercise.','Learn');c.logo(c.pad,y,'python',56);c.logo(c.pad+70,y,'fastapi',56);y+=82
 y=c.txt(c.pad,y,'Build a small Python API',28 if m else 38,True,width=c.cw)+12;c.pill(c.pad,y,'8 steps','cyan');c.pill(c.pad+90,y,'12–20 hours · estimate');y+=52
 y=c.txt(c.pad,y,'Practice typed input, JSON endpoints and request tests.',17,color=c.c['muted'],width=c.cw if m else 700)+26
 y=c.notice(c.pad,y,c.cw if m else 760,'Before you start','Basic programming and terminal familiarity. This path does not include production persistence or deployment.',tone='muted')
 y=c.button(c.pad,y+20,'View learning path',c.cw if m else 300);c.save(y+70)

PATH_STEPS=['Practice Python data and functions','Isolate the learning environment','Create and inspect a JSON endpoint','Describe values with type hints','Validate request bodies','Manage dependency cleanup','Assert the HTTP behavior','Explain a separate browser client']
def path_detail(m=False):
 c=Canvas('path-detail',m,title='Python API learning path');y=c.intro('Build a small Python API','8 steps · 12–20 hours, editorial estimate','Learn')
 y=c.notice(c.pad,y,c.cw if m else 900,'Start with the basics','You need basic programming and a terminal. Database, authentication and deployment are outside this path.',tone='muted')+22
 c.txt(c.pad,y,'0 of 8 complete · saved in this browser',13,color=c.c['muted']);y+=42
 for i,title in enumerate(PATH_STEPS):
  c.rect(c.pad,y+3,24,24,c.c['surface'],5,c.c['line']);c.txt(c.pad+39,y,title,17,True,width=c.cw-44);y+=66 if m else 56
 y=c.button(c.pad,y+12,'Start step 1',c.cw if m else 300);c.link(c.pad,y+20,'Official resources  →');c.save(y+85)

def saved(m=False):
 c=Canvas('saved',m,title='Saved items');y=c.intro('Your saved tools','Kept in this browser. No account or device sync.');c.pill(c.pad,y,'Tools (2)','cyan');c.pill(c.pad+110,y,'Stacks (1)');y+=50
 for slug in ['react','nextjs']:y=c.toolrow(c.pad,y,c.cw if m else 800,slug,desc=True)
 y+=26;y=c.txt(c.pad,y,'Saved stack',20,True)+16;y=stack_card(c,c.pad,y,c.cw if m else 800,1)
 c.link(c.pad,y+20,'Manage saved items');c.save(y+80)

def about(m=False):
 c=Canvas('about',m,title='About and assessment');y=c.intro('Understand the choices','DEVSTACK explains tools, responsibilities and trade-offs.')
 sections=[('Sources first','Facts point to documented sources. A reviewed source is not a test of your installed stack.'),('Editorial ratings','Ratings describe a specific small-project context. They are not benchmarks, adoption counts or a universal ranking.'),('Fit is contextual','Recommendations must connect reasons to your answers. A fit score is not a probability that your project will succeed.'),('Uncertainty stays visible','Supported, setup required, incompatible and not established mean different things. Missing evidence is not proof of failure.'),('Your choices stay yours','Explore, compare or start from a stack example. Personal saves and learning progress stay in this browser.')]
 for i,(title,body) in enumerate(sections):
  x=c.pad if m else 56+(i%2)*604;sy=y if m else y+(i//2)*175
  end=c.txt(x,sy,title,22,True,width=c.cw if m else 530)+12;end=c.txt(x,end,body,16,color=c.c['muted'],width=c.cw if m else 530)
  if m:y=end+32
 if not m:y+=525
 c.link(c.pad,y+10,'Explore the example catalog  →');c.save(y+80)

def not_found(m=False):
 c=Canvas('not-found',m,title='Page not found');c.header();y=c.badge();c.txt(c.pad,y+40,'404',84 if m else 128,True,c.c['cyan']);y+=180 if m else 230
 y=c.txt(c.pad,y,'This page isn’t here.',30 if m else 44,True,width=c.cw)+18;y=c.txt(c.pad,y,'The link may be old, or the item may not be available.',16,color=c.c['muted'],width=c.cw if m else 600)+34
 y=c.button(c.pad,y,'Explore tools',c.cw if m else 260);c.link(c.pad,y+20,'Back to Home  →');c.save(y+80)

def menu():
 c=Canvas('menu',True,title='Mobile navigation');c.header();y=c.badge();c.txt(20,y,'Find your next step',26,True);c.link(289,y+6,'Close');y+=60
 for label,sub in [('Explore','Find tools by role'),('Stack examples','Start from a scoped example'),('Learn','Build skills with a guided path')]:
  c.txt(20,y,label,23,True);c.txt(20,y+36,sub,14,color=c.c['muted']);c.line(20,y+72,355,y+72);y+=98
 c.txt(20,y,'Tools',13,True,c.c['cyan']);y+=34
 for label in ['Compare tools','Build a stack','Saved items']:
  c.txt(20,y,label,19,True);c.txt(332,y,'→',19,color=c.c['muted']);y+=55
 c.txt(20,y+6,'Theme     System / Light / Dark',14,color=c.c['muted']);y=c.button(20,y+52,'Help me choose');c.save(y+45)

def states(m=False,group=1):
 c=Canvas(f'states-{group}',m,title='States and recovery');y=c.intro('Keep the next step clear','States for the same example content.')
 if group==1:
  y=c.txt(c.pad,y,'Loading',22,True)+20
  for i in range(3):c.rect(c.pad,y+i*54,48,34,c.c['raised'],6);c.rect(c.pad+64,y+i*54,c.cw-120,12,c.c['raised'],4);c.rect(c.pad+64,y+20+i*54,c.cw-170,9,c.c['surface'],4)
  y+=190
  y=c.notice(c.pad,y,c.cw,'Couldn’t load the tools','Your answers are still here. Try loading the catalog again.',tone='error');y=c.button(c.pad,y+16,'Retry')+42
  y=c.notice(c.pad,y,c.cw,'Not enough reviewed information','We can’t recommend a complete stack for this project yet. You can edit your answers or explore tools.',tone='muted');c.link(c.pad,y+18,'Edit answers    /    Explore tools');y+=70
  y=c.notice(c.pad,y,c.cw,'No tools match these filters','Clear a filter or try a different search.',tone='muted');c.link(c.pad,y+16,'Clear filters');y+=65
 else:
  y=c.notice(c.pad,y,c.cw,'Not established','FastAPI + SQLAlchemy needs direct integration evidence before this essential connection can be recommended.',tone='muted')+24
  y=c.notice(c.pad,y,c.cw,'Incompatible choice','Drizzle is TypeScript tooling, not a Python ORM. Replace the data-access tool for a Python backend.',tone='error');c.link(c.pad,y+14,'Choose a different tool');y+=60
  y=c.notice(c.pad,y,c.cw,'Some choices could not be restored','Unknown database removed. React, Python and FastAPI were kept. Review before copying the cleaned link.');c.link(c.pad,y+15,'Review restored choices');y+=63
  y=c.notice(c.pad,y,c.cw,'Link wasn’t copied','Copy failed. Select and copy the link manually, or try again.',tone='error');c.link(c.pad,y+14,'Try copying again');y+=61
  y=c.notice(c.pad,y,c.cw,'Couldn’t save in this browser','This item was not saved. Check browser storage and try again.',tone='error');c.link(c.pad,y+14,'Try saving again');y+=62
 c.save(y+20)

def run():
 for m in [False,True]:
  home(m);results(m);tool_spec(m)
  explore(m);tech(m);stacks(m);stack_detail(m);compare(m);compare(m,True)
  for step in range(1,5):questions(m,step)
  builder(m);learning(m);path_detail(m);saved(m);about(m);not_found(m)
  states(m,1);states(m,2)
  home(m,True);explore(m,True)
 menu()
 manifest={'createdOn':'2026-10-18','kind':'Static design mockups; not an application','figma':'Preparation blocked by Starter MCP quota after read-only access check; no v2 canvas mutation','screens':SCREENS,'assets':{'realLogos':list(TOOLS),'roleSymbolsNotBrandLogos':[]}}
 (ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'screens':len(SCREENS),'overflows':[{s['id']:s['textBoundsOverflow']} for s in SCREENS if s['textBoundsOverflow']]}))
if __name__=='__main__':run()
