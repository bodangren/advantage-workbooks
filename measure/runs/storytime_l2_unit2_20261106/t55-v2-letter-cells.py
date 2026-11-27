import glob, warnings
warnings.filterwarnings('ignore')
from PIL import Image
MM=25.4/300
XS=[(73,173),(188,287),(303,402),(418,517),(533,632),(648,747)]
NAMES=['Model','Trace1','Trace2','Trace3','Dot','Own']
def best(g,fixed_range,span,axis):
    # axis 'row': scan rows in fixed_range, count dark pixels across span (x0,x1)
    best=None
    for v in range(*fixed_range):
        if axis=='row': cnt=sum(1 for x in range(span[0],span[1],2) if g.getpixel((x,v))<110)
        else: cnt=sum(1 for y in range(span[0],span[1],2) if g.getpixel((v,y))<110)
        if best is None or cnt>best[0]: best=(cnt,v)
    return best[1]
for p,letter in ((4,'d'),(58,'h'),(94,'f')):
    g=Image.open(glob.glob(f'crops/s{p}-0*.png')[0]).convert('L')
    for (a,b),name in zip(XS,NAMES):
        x0,x1=a*3,b*3
        top=best(g,(530,575),(x0+10,x1-10),'row'); bot=best(g,(875,925),(x0+10,x1-10),'row')
        left=best(g,(x0-15,x0+15),(top+10,bot-10),'col'); right=best(g,(x1-15,x1+15),(top+10,bot-10),'col')
        # interior: inset by frame thickness 6 px
        inset=7
        box=(left+inset,top+inset,right-inset,bot-inset)
        reg=g.crop(box).point(lambda v:255 if v<235 else 0)
        bb=reg.getbbox()
        if not bb: print(letter,name,'empty'); continue
        l,t,r,bt=bb
        w=box[2]-box[0]; h=box[3]-box[1]
        print(f'{letter} {name:7s} margins mm: top {(t+inset)*MM:.2f} bottom {(h-bt+inset)*MM:.2f} left {(l+inset)*MM:.2f} right {(w-r+inset)*MM:.2f}  (frame to ink, frame line ~{inset*MM:.2f})')
