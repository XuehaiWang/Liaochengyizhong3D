"""第四版站姿的关节与蒙皮。以脚下为原点，单位米，Y 向上，面朝 -Z。"""
import numpy as np

JOINTS = [
    ('pelvis', -1, [0, .858, .015]),
    ('spine', 0, [0, .984, .01]),
    ('chest', 1, [0, 1.175, .023]),
    ('head', 2, [0, 1.451, .025]),
]
for side, sign in [('L', -1), ('R', 1)]:
    start = len(JOINTS)
    JOINTS.extend([
        ('arm'+side, 2, [sign*.172, 1.333, .034]),
        ('elbow'+side, start, [sign*.238, 1.078, .036]),
        ('hand'+side, start+1, [sign*.257, .875, -.018]),
        ('hip'+side, 0, [sign*.097, .848, .021]),
        ('knee'+side, start+3, [sign*.108, .454, .023]),
        ('foot'+side, start+4, [sign*.116, .108, .052]),
    ])


def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def split_arm(v):
    x,h,z = v.T
    # 在手指贴裤缝处以及袖口分开采样，避免指尖粘在裤腿。
    limit = np.interp(h, [.68,.75,.776,.805,.84,.92,1,1.03,1.077,1.18,1.3,1.38],
                      [.2,.195,.196,.199,.204,.20,.193,.191,.181,.18,.156,.148])
    limit += np.maximum(np.abs(z-.027)-.048, 0)*.28*(h>1.06)
    return np.abs(x)-limit


def skin(v, faces):
    x,h,z = v.T
    # 低于袖口的手与躯干本身分离，禁止按距离跨过裤缝插值。
    sleeve = smooth(1.07,1.235,h)
    margin = split_arm(v)
    arm = (h>.66)*np.where(h<1.07,(margin>0)*1.,
                           smooth(-.002-.038*sleeve,.002+.045*sleeve,margin))
    # 只沿实际相连的三角面松弛袖口到肩头的过渡，防止挥拳时腋下拉丝。
    f=faces[(h[faces].mean(axis=1)>1.018)&(h[faces].mean(axis=1)<1.444)]
    src=np.r_[f[:,0],f[:,1],f[:,2]]
    dst=np.r_[f[:,1],f[:,2],f[:,0]]
    degree=np.bincount(src,minlength=len(h))+np.bincount(dst,minlength=len(h))
    for _ in range(12):
        total=np.bincount(src,arm[dst],minlength=len(h))+np.bincount(dst,arm[src],minlength=len(h))
        arm=(total+arm*3)/(3+degree)
    w = np.zeros((len(x),len(JOINTS)), dtype='f4')
    legs = smooth(.885,.727,h)*(1-arm)
    spine = smooth(.865,1.109,h)
    chest = smooth(1.079,1.271,h)
    head = smooth(1.389,1.485,h)
    body = 1-arm-legs
    w[:,:4] = body[:,None]*np.stack([1-spine,spine-chest,chest-head,head],axis=1)
    knee = smooth(.534,.381,h)
    ankle = smooth(.177,.069,h)
    elbow = smooth(1.143,1.011,h)
    hand = smooth(.924,.828,h)
    right = smooth(-.05,.05,x)
    for offset,s in [(4,1-right),(10,right)]:
        w[:,offset:offset+3] = (arm*s)[:,None]*np.stack([1-elbow,elbow-hand,hand],axis=1)
        w[:,offset+3:offset+6] = (legs*s)[:,None]*np.stack([1-knee,knee-ankle,ankle],axis=1)
    ids = np.argsort(-w,axis=1)[:,:4]
    main = np.take_along_axis(w,ids,axis=1)
    weights = np.rint(255*main/main.sum(axis=1)[:,None]).astype('i4')
    weights[:,0] += 255-weights.sum(axis=1).astype('i4')
    assert weights.min()>=0 and weights.max()<=255
    return np.where(weights,ids,0).astype('u1'),weights.astype('u1')
