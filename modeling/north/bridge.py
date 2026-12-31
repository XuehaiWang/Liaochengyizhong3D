"""00:39 两道通透窗墙之间留空，只增加可见的压缝、底板和栏杆五金。"""
from south.mesh import tint


def build(part,s):
    cap,metal,gasket,dark=map(tint,['c2c3b9','898f87','404f4a','333c3c'])
    frame=part('BridgeSills')
    span=s.span/s.bays
    for side,edge in [(-1,s.north),(1,s.south)]:
        for i,(low,high) in enumerate(s.panes):
            for y in [low+.021,high-.021]:
                frame.box(s.x,edge+.115*side,y,s.span,.247,.046,gasket)
            frame.box(s.x,edge+.177*side,low-.031,s.span+.041,.197,.061,cap)
            frame.box(s.x,edge+.264*side,low-.077,s.span,.027,.036,metal)
            for j in range(s.bays):
                x=s.x+span*(j+.5-s.bays/2)
                for y in [low+(high-low)/3,low+2*(high-low)/3]:
                    frame.box(x,edge+.081*side,y,span-.069,.081,.022,metal)
                for u in [-.362,.362]:
                    frame.box(x+u,edge+.245*side,low-.006,.076,.022,.016,dark)
            frame.tube([(x,edge-.34*side,low+.947) for x in (s.x-s.span/2,s.x+s.span/2)],.032,cap,10)
            for k in range(1,s.bays):
                x=s.x+(k-s.bays/2)*span
                frame.box(x,edge-.34*side,low+.078,.097,.094,.145,gasket)
                frame.box(x,edge+.15*side,low+.14,.072,.026,.17,metal)
        for y in [14.41,15.77,10.117,5.166]:
            frame.box(s.x,edge+side*.231,y,s.span,.066,.056,metal)
    frame.finish()
    base=part('Soffit')
    mid=(s.north+s.south)/2
    for k in range(7):
        z=mid+(k-3)*(s.south-s.north)/7
        base.box(s.x,z,5.046,s.span,.214,.036,dark)
        base.box(s.x,z,5.029,s.span,.186,.012,metal)
    for i in range(14):
        x=s.x+(i-6.5)*span
        base.box(x,mid,5.165,span-.016,s.south-s.north,.063,
                 tint('777d78',1-.035*(i%4)))
        for z in [s.north+.419,s.south-.419]:
            base.box(x,z,5.135,span-.016,.795,.054,gasket)
    base.finish()
