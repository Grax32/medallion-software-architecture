from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape
from pathlib import Path
import re, math
root=Path.cwd()
src=root/'Developing Software with AI - Rough Draft.md'
out=root/'Developing Software with AI - Rough Draft.pdf'
pages=src.read_text().strip().split('<!-- page -->')
fontdir=Path('/usr/share/fonts/truetype/dejavu')
for nm,fn in [('Body','DejaVuSerif.ttf'),('BodyBold','DejaVuSerif-Bold.ttf'),('BodyItalic','DejaVuSerif-Italic.ttf'),('Sans','DejaVuSans.ttf'),('SansBold','DejaVuSans-Bold.ttf'),('Mono','DejaVuSansMono.ttf')]:
 pdfmetrics.registerFont(TTFont(nm,str(fontdir/fn)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='BodyBold',italic='BodyItalic',boldItalic='BodyBold')
W,H=432,648
ink=HexColor('#182B39'); muted=HexColor('#50616A'); gold=HexColor('#AD873B'); bronze=HexColor('#A86743'); silver=HexColor('#647D92'); paper=HexColor('#F5F4F0'); teal=HexColor('#287A76'); light=HexColor('#E7EDEA')
c=canvas.Canvas(str(out),pagesize=(W,H),pageCompression=1)
c.setTitle("Developing Software with AI: A Practical Guide to Medallion Specification Architecture")
c.setAuthor("Working manuscript")
chaps=[(1,'Front matter'),(5,'From prompting to engineering'),(11,'The MSA mental model'),(19,'Bronze | Original intent'),(27,'Silver | Refined understanding'),(35,'Gold Desired | Required properties'),(45,'Gold Actual | Observed properties'),(53,'Continuous Layer Reconciliation'),(63,'Desired-State Development'),(71,'Working with AI on real systems'),(79,'Existing software and evolving intent'),(85,'Field guide and reference')]
styles={k:ParagraphStyle(k,fontName=font,fontSize=size,leading=lead,textColor=col,spaceAfter=0) for k,font,size,lead,col in [('body','Body',10.7,15.0,ink),('title','SansBold',20,24,ink),('subtitle','Sans',13,18,muted),('quote','BodyItalic',10.7,15,ink),('code','Mono',9.2,13,ink),('small','Sans',9,12,muted)]}
def markup(s):
 s=escape(s)
 return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
def para(s,x,y,width,style='body'):
 p=Paragraph(markup(s),styles[style]); _,h=p.wrap(width,900)
 p.drawOn(c,x,y-h)
 return y-h
def box(x,y,w,h,label,detail='',color=teal):
 c.setFillColor(Color(color.red,color.green,color.blue,alpha=.10));c.roundRect(x,y,w,h,5,fill=1,stroke=0)
 c.setStrokeColor(color);c.setLineWidth(.8);c.roundRect(x,y,w,h,5,fill=0,stroke=1)
 c.setFillColor(ink);c.setFont('SansBold',8.7);c.drawCentredString(x+w/2,y+h-13,label)
 if detail:
  c.setFont('Sans',7.2);c.drawCentredString(x+w/2,y+7,detail)
def arr(x1,y1,x2,y2,both=False):
 c.setStrokeColor(muted);c.setLineWidth(.85);c.line(x1,y1,x2,y2)
 def head(a,b,dx,dy):
  ang=math.atan2(dy,dx)
  c.line(a,b,a-4*math.cos(ang-.5),b-4*math.sin(ang-.5))
  c.line(a,b,a-4*math.cos(ang+.5),b-4*math.sin(ang+.5))
 head(x2,y2,x2-x1,y2-y1)
 if both:head(x1,y1,x1-x2,y1-y2)
def diagram(name,x,y,w):
 h={'cover':150,'architecture':192,'trace':145,'approaches':100,'domain':145,'conformance':110,'decision':155,'lifecycle':142,'matrix':152,'workflow':116}[name]
 b=y-h
 c.setFillColor(paper);c.roundRect(x,b,w,h,7,fill=1,stroke=0)
 if name in ('cover','architecture'):
  if name=='cover':
   for i,(n,col) in enumerate([('BRONZE',bronze),('SILVER',silver),('GOLD',gold)]):
    c.setFillColor(col); c.roundRect(x+35+i*23,b+24+i*35,w-70-i*46,27,5,fill=1,stroke=0)
    c.setFont('SansBold',10);c.setFillColor(HexColor('#FFFFFF'));c.drawCentredString(x+w/2,b+33+i*35,n)
  else:
   nodes=[('Bronze',bronze),('Silver',silver),('Gold Desired',gold),('Gold Actual',gold),('Application',teal)]
   for i,(n,col) in enumerate(nodes):
    yy=y-33-i*35;box(x+15,yy,144,24,n,color=col)
    if i<4:
     arr(x+87,yy-1,x+87,yy-10,True)
     c.setFont('Sans',8);c.setFillColor(muted);c.drawString(x+173,yy-9,['Interpretive','Specification','Conformance','Observational'][i])
 elif name=='trace':
  vals=[('EX-B01','Source'),('EX-S01','Interpretation'),('EX-GD01','Required'),('EX-GA01','Observed'),('EX-E01','Evidence')]
  for i,(a,d) in enumerate(vals):
   yy=y-29-i*27; box(x+18,yy,110,22,a,color=[bronze,silver,gold,gold,teal][i]);c.setFillColor(ink);c.setFont('Sans',9);c.drawString(x+145,yy+7,d)
   if i<4:arr(x+73,yy,x+73,yy-5)
 elif name=='approaches':
  for i,(a,d) in enumerate([('Prompt','Instruction'),('Task','Work item'),('Desired state','Property + evidence')]):
   xx=x+9+i*(w-18)/3;box(xx,y-38,(w-32)/3,27,a,color=[bronze,silver,gold][i]);c.setFont('Sans',8);c.setFillColor(muted);c.drawCentredString(xx+(w-32)/6,y-55,d)
  c.setFont('Sans',9);c.setFillColor(ink);c.drawCentredString(x+w/2,b+16,'All three can work together.')
 elif name=='domain':
  box(x+w/2-53,y-65,106,36,'Ticket','ID, status, scope',gold)
  for xx,yy,a,d in [(x+10,y-35,'Requester','owns'),(x+w-104,y-35,'Team','assigned'),(x+10,b+14,'Agent','works'),(x+w-104,b+14,'Confidentiality','restricts')]:
   box(xx,yy,94,30,a,d,silver); arr(xx+47,yy+(0 if yy>y-70 else 30),x+w/2+(-36 if xx<x+w/2 else 36),y-29 if yy>y-70 else y-65)
 elif name=='conformance':
  for i,(a,d,col) in enumerate([('MATCH','Supported',teal),('MISMATCH','Refuted',bronze),('UNKNOWN','Needs evidence',silver)]):
   xx=x+8+i*(w-16)/3;box(xx,y-53,(w-28)/3,36,a,d,col)
  c.setFont('Sans',9);c.setFillColor(ink);c.drawCentredString(x+w/2,b+17,'Compare equivalent predicates and conditions.')
 elif name=='decision':
  rows=[('Missing decision','Clarify / decide'),('Lost meaning','Refine / formalize'),('Unknown or stale','Discover / verify'),('Confirmed mismatch','Authorize correction'),('Supported match','No implementation')]
  for i,(a,d) in enumerate(rows):
   yy=y-28-i*26; box(x+9,yy,145,22,a,color=silver);arr(x+157,yy+11,x+174,yy+11);box(x+177,yy,w-186,22,d,color=teal)
 elif name=='lifecycle':
  nodes=[('Capture','Bronze'),('Refine','Silver'),('Formalize','Desired'),('Discover','Actual'),('Reconcile','Discrepancy'),('Act + verify','Evidence')]
  bw=(w-30)/3
  coords=[]
  for i,(a,d) in enumerate(nodes):
   r=i//3;col=i%3 if r==0 else 2-i%3
   xx=x+8+col*(bw+7);yy=y-42-r*59;box(xx,yy,bw,33,a,d,[bronze,silver,gold,gold,teal,teal][i]);coords.append((xx,yy))
  for i in range(5):
   a,aa=coords[i];z,zz=coords[i+1]
   if aa==zz: arr(a+bw if z>a else a,aa+16,z if z>a else z+bw,zz+16)
   else:arr(a+bw/2,aa,a+bw/2,zz+33)
  c.setStrokeColor(muted);c.setDash(2,2);c.line(x+5,b+42,x+5,y-25);c.setDash();arr(x+5,y-25,x+8,y-25);c.setFillColor(muted);c.setFont('Sans',8);c.drawCentredString(x+w/2,b+12,'Refresh observations and repeat when relevant.')
 elif name=='matrix':
  cols=['List','Detail','Search','Assign']; rows=['Access','Audit','Integrity','Latency']; cells=[['A','A','?','?'],['?','?','?','B'],['C','C','?','C'],['?','D','?','?']]
  cw=(w-80)/4; rh=23
  c.setFont('SansBold',8);c.setFillColor(ink)
  for j,a in enumerate(cols):c.drawCentredString(x+75+(j+.5)*cw,y-15,a)
  for i,a in enumerate(rows):
   yy=y-23-(i+1)*rh
   c.setFont('Sans',8);c.drawString(x+8,yy+8,a)
   for j,d in enumerate(cells[i]):
    c.setFillColor(light if d!='?' else HexColor('#E9E6E0'));c.rect(x+69+j*cw,yy,cw-2,rh-2,fill=1,stroke=0)
    c.setFont('SansBold',8);c.setFillColor(ink);c.drawCentredString(x+69+(j+.5)*cw-1,yy+7,d)
  c.setFont('Sans',7.5);c.drawString(x+8,b+12,'A-D: candidate properties   ?: scope or evidence unresolved')
 elif name=='workflow':
  for i,(a,d) in enumerate([('Human','Approve scope'),('Agent','Bounded changes'),('PR / CI','Review + checks')]):
   xx=x+8+i*(w-16)/3;box(xx,y-51,(w-28)/3,33,a,d,[bronze,silver,teal][i])
   if i<2:arr(xx+(w-28)/3,y-34,xx+(w-16)/3,y-34)
  c.setFont('Sans',9);c.setFillColor(ink);c.drawCentredString(x+w/2,b+21,'Record decisions, revisions and scoped evidence.')
 return b-12
over=[]
for i,raw in enumerate(pages,1):
 chapter=max([pair for pair in chaps if pair[0]<=i],key=lambda t:t[0])
 x=42 if i%2 else 38; width=W-80
 lines=raw.strip().splitlines()
 title=lines[0].removeprefix('# ')
 c.setFillColor(ink)
 if i==1:
  c.setFillColor(ink);c.rect(0,0,W,H,fill=1,stroke=0)
  c.setFillColor(gold);c.rect(42,542,54,5,fill=1,stroke=0)
  st=ParagraphStyle('cover',fontName='SansBold',fontSize=34,leading=40,textColor=HexColor('#FFFFFF'))
  p=Paragraph('Developing<br/>Software<br/>with AI',st);_,hh=p.wrap(345,400);p.drawOn(c,42,528-hh)
  paraobj=Paragraph('A Practical Guide to Medallion<br/>Specification Architecture',ParagraphStyle('sub',fontName='Sans',fontSize=16,leading=22,textColor=HexColor('#DCE3E6')))
  _,hh=paraobj.wrap(345,100);paraobj.drawOn(c,42,388-hh)
  diagram('cover',42,305,348)
  c.setFillColor(HexColor('#DCE3E6'));c.setFont('Sans',10);c.drawString(42,124,'From stakeholder intent to verified software')
  c.setFont('SansBold',9);c.drawString(42,73,'WORKING MANUSCRIPT  /  DECEMBER 2026')
  c.setFillColor(gold);c.rect(42,57,348,1,fill=1,stroke=0)
  c.showPage();continue
 c.setFont('Sans',8);c.setFillColor(muted);c.drawString(x,620,'DEVELOPING SOFTWARE WITH AI')
 c.setFont('Sans',8);c.drawRightString(x+width,620,'ROUGH DRAFT')
 c.setStrokeColor(gold);c.setLineWidth(.8);c.line(x,611,x+width,611)
 if i==chapter[0] and i not in (1,11,71):
  c.setFillColor(gold);c.setFont('SansBold',9); c.drawString(x,588,'CHAPTER '+title.split('.')[0] if i<85 else 'REFERENCE'); y=573
 else:y=592
 y=para(title,x,y,width,'title')-15
 if i==chapter[0] and i<85:c.bookmarkPage('ch'+str(i));c.addOutlineEntry(title,'ch'+str(i),0)
 blocks='\n'.join(lines[1:]).strip().split('\n\n')
 for block in blocks:
  block=block.strip()
  if not block:continue
  if block.startswith('[DIAGRAM:'):
   y=diagram(block[9:-1],x,y,width);continue
  if block.startswith('```'):
   code=block.splitlines()[1:-1]
   fh=13*len(code)+14
   c.setFillColor(paper);c.roundRect(x,y-fh,width,fh,4,fill=1,stroke=0);c.setFont('Mono',9.0);c.setFillColor(ink)
   for j,l in enumerate(code):
    if pdfmetrics.stringWidth(l,'Mono',9)>width-16:over.append((i,'code width',l))
    c.drawString(x+8,y-14-j*13,l)
   y-=fh+12;continue
  if block.startswith('> '):
   c.setStrokeColor(gold);c.setLineWidth(2)
   ny=para(block[2:],x+12,y,width-12,'quote');c.line(x+2,ny,x+2,y);y=ny-12;continue
  if block.startswith('- '):
   for l in block.splitlines():
    if l.startswith('- '):
     c.setFillColor(gold);c.circle(x+3,y-5,2,fill=1,stroke=0);y=para(l[2:],x+12,y,width-12)-4
    else:y=para(l,x+12,y,width-12)-4
   y-=7;continue
  y=para(block.replace('\n',' '),x,y,width)-9
 if y<51:over.append((i,'bottom overflow',round(y,1)))
 c.setStrokeColor(HexColor('#D0D7D6'));c.setLineWidth(.55);c.line(x,43,x+width,43)
 c.setFillColor(muted);c.setFont('Sans',8);c.drawString(x,29,chapter[1]);c.setFont('SansBold',9);c.drawRightString(x+width,29,str(i))
 c.showPage()
c.save()
print('Layout issues:',over)
assert not over
