"""窗扇、金属边框与把手。"""
from kit import rod, post
from .settings import y, rng
from .profile import fillet


def sash(side,l,r,b,t,at,u,n,index):
    z=(b+t)*.5;h=t-b;c=(r+l)*.5;w=r-l
    entry=side and index==1
    fan=(not side and index==2)
    finish='guardSouth' if side else 'guardWest'
    def rect(m,a,z,d,L,H,D,rad=.001,tone=1.):
        fillet(m,at(a,z,d),u,n,L,H,D,rad,tone,.56)
    for e in (-1,1):
        rect('pointing',c+e*(w/2-.008),z,.008,.017,h,.146,.001,.72)
        rect('gasket',c+e*(w/2-.018),z,.008,.011,h,.075,.002)
        rect('oxide',c+e*(w/2-.038),z,.013,.033,h,.079,.003)
        rect('oxide',c,z+e*(h/2-.021),.011,w-.094,.04,.082,.003)
    if not entry:
        rect('oxide',c,b-.009,.043,w+.025,.027,.158,.004,.95)
        rect('gasket',c,b-.021,.032,w+.023,.006,.074)
        rect('silver',c,b+.002,.0435,w+.014,.004,.008,.001,.65)
    cut=t-(.37 if not entry else .302)
    leaves=1 if entry or w<.55 else 3 if w>2.1 else 2
    lanes=[(b+.039,t-.039,5)] if fan else [(cut+.021,t-.039,leaves),(b+.039,cut-.021,leaves)]
    if not fan:rect('oxide',c,cut,.009,w-.098,.042,.088,.003)
    for low,high,num in lanes:
        width=(w-.104)/num
        for k in range(num):
            centre=l+.052+width*(k+.5)
            mid=(low+high)*.5
            length=high-low
            offset=-.011-(k%2)*.019
            opening=length>.67
            inset=.026 if opening else .012
            # Stepped extrusions, a recessed seal and separate sliding leaves.
            for sign in (-1,1):
                if opening:
                    rect('oxide',centre+sign*(width-inset)*.5,mid,offset+.014,
                         inset-.001,length,.038,.002)
                    rect('oxide',centre,mid+sign*(length-inset)*.5,offset+.014,
                         width-2*inset,inset,.038,.002)
                rect('gasket',centre+sign*(width*.5-inset+.003),mid,offset+.006,
                     .009,length-inset,.023,.001)
                rect('gasket',centre,mid+sign*(length*.5-inset+.003),offset+.006,
                     width-.006,.009,.022,.001)
            if not opening and k:
                rect('oxide',centre-width*.5,mid,-.001,.024,length,.054,.002)
            tone=rng.uniform(.69,.93)
            # The lower pane is slightly lighter from ground bounce.
            rect(finish,centre,mid,offset,width-2*inset+.003,length-2*inset+.004,.008,0,
                 [tone,tone,.42*tone,.42*tone])
            if opening and entry:
                a=centre+width*.5-.091
                for level in (.31,1.61):
                    post('brushed',l+.055,y-.007,level,.093,.009,12)
                    rect('oxide',l+.079,level+.046,.011,.052,.062,.023,.002)
                for level in (.88,1.283):
                    rod('brushed',at(a,level,.001),at(a,level,.073),.013,16)
                rod('brushed',at(a,.82,.073),at(a,1.34,.073),.0125,20)
                rect('oxide',centre,low+.105,offset+.014,width-.041,.116,.03,.002,.77)
            if opening and not entry:
                for e in (-1,1):
                    rect('gasket',centre+e*width*.29,b+.02,.014,.03,.004,.005)
    if not entry and not fan:
        rect('brushed',c,b+.047,.004,w-.112,.004,.004,.001,.66)
    if entry:rect('brushed',c,b+.007,.051,w,.017,.185,.003,.76)
