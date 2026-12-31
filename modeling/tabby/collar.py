"""织带和黄铜铃铛。"""
from .coat import rust, dark, teal, jade, gold


def build(body):
    # 湖绿织带、包边与黄铜铃铛。背后也能看见项圈。
    for z,r,w,col in [(.292,.101,.025,teal),(.278,.101,.008,jade),(.305,.099,.008,jade)]:
        body.oval((0,.166,z),(r,r,w),col,32,10,(0,.36,1))
    body.oval((0,.269,.241),(.021,.021,.022),gold,20,12)
    body.spindle((-.014,.285,.24),(.014,.285,.24),.0025,rust)
    body.oval((0,.289,.236),(.004,.003,.004),dark,10,6)
