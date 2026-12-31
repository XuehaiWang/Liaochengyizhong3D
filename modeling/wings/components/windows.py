"""洞口及连续开窗。"""
from .settings import PALE, FRAME


def opening(b,x,z,w,along_x=True):
    """不透明端跨的节奏窗。走廊、教室和门厅的视窗单独开洞。"""
    def part(u,y,l,width,h,d,color):
        if along_x:
            b.box('trim',x+u,y,z+l,width,h,d,color)
        else:
            b.box('trim',x+l,y,z+u,d,h,width,color)
    part(0,1.981,0,w+.15,2.23,.115,FRAME)
    for k in (-1,1):
        part(w*.25*k,1.985,.005,w*.5-.051,2.072,.124,'#779295')
    part(0,2.49,0,w,.06,.154,FRAME)
    part(0,.834,0,w+.21,.086,.297,PALE)


def window_row(b,a,c,z,n,side=False):
    for j in range(n):
        u=a+(j+.5)*(c-a)/n
        w=(c-a)/n*.695
        if side:
            opening(b,z,u,w,False)
        else:
            opening(b,u,z,w)
