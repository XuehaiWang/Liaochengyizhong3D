"""参照校友截图的木扶手、蓝绿漆管与弯花。楼栋、尺寸与分格为示意。"""
from math import ceil, cos, pi, sin, tau
from .settings import FRONT, TURN, STEPS, HANDRAIL, INSET, RAIL_PAINT


def _picket(b, x, y, z, top):
    # 套节与竖管共用一圈顶点，侧面沿高度连续。
    profile = ((.185, .0185), (.288, .0185), (.302, .014),
               (top-.13, .014), (top-.116, .0185), (top, .0185))
    ring = [(cos(tau*i/6), sin(tau*i/6)) for i in range(6)]
    b.loft("picket", [([(x+r*u, y+h, z+r*v) for u,v in ring], RAIL_PAINT)
                      for h,r in profile])


def _scroll(b, start, end):
    """两根相邻竖管间的细折杆，两端弯回管身。"""
    x, y, z = start
    dx, dy, dz = (v-u for u,v in zip(start, end))
    span = (dx*dx + dz*dz)**.5
    ux, uz = dx/span, dz/span
    # 每个截面按中心线切向转动，两个转角用 45 度的中间环收圆。
    rings = []
    for t, rise, angle in ((0,0,0), (.31,0,0), (.445,.009,pi/4), (.5,.032,pi/2),
                           (.5,dy-.032,pi/2), (.555,dy-.009,pi/4), (.69,dy,0), (1,dy,0)):
        ring = []
        for i in range(4):
            across, radial = .0055*cos(tau*i/4), .0055*sin(tau*i/4)
            along = span*t + radial*sin(angle)
            ring.append((x+ux*along+uz*across, y+rise-radial*cos(angle), z+uz*along-ux*across))
        rings.append((ring, RAIL_PAINT))
    b.loft("scroll", rings)


def _rail(b, start, end, *, ends=(True, True), height=1.06):
    """每个接点只由相邻的一段建主柱和圆角。斜栏杆两端由对应平台建柱。"""
    x, h, z = start
    dx, dh, dz = (v - u for u, v in zip(start, end))
    length = (dx * dx + dz * dz) ** 0.5

    def point(t, offset):
        return (x + dx * t, h + dh * t + offset, z + dz * t)

    # 宽 88 毫米的圆肩木条，截面宽度与原平台碰撞相同。
    profile = ((-.044,-.034), (-.044,.019), (-.041,.03), (-.033,.036), (0,.039),
               (.033,.036), (.041,.03), (.044,.019), (.044,-.034), (.04,-.039), (-.04,-.039))
    b.loft("handrail", [([(u+dz*r/length, y+height+k, v-dx*r/length)
                           for r,k in profile], HANDRAIL) for u,y,v in (start, end)])
    for offset, radius in ((height-.059, .023), (.185, .021)):
        b.rod("support", point(0, offset), point(1, offset), radius, RAIL_PAINT,
              sides=8, smooth=True, caps=False)

    def post(t, ground):
        u, _, w = point(t, 0)
        b.rod("post", (u, ground+.022, w), point(t, height-.032), .026, RAIL_PAINT, caps=False, smooth=True)
        b.rod("foot", (u, ground-.003, w), (u, ground+.024, w), .048, "#194B51")
        b.rod("socket", (u, ground+.022, w), (u, ground+.095, w), .033, RAIL_PAINT, smooth=True)

    for t, owns_joint in enumerate(ends):
        if owns_joint:
            post(t, h+t*dh)
            b.box("joint", *point(t, height), .096, .086, .096, HANDRAIL, bevel=.012)
    stops = [0]
    if dh:
        # 每根主柱落到实际踏步中间，避免底座骑在两个不同高度的踏面上。
        for step in (2, 5, 8):
            t = (INSET+(step+.5)*(TURN-FRONT)/STEPS)/length
            post(t, h+(step+1)*dh/STEPS)
            stops.append(t)
    else:
        spans = ceil(length/1.24)
        for i in range(1, spans):
            post(i/spans, h)
            stops.append(i/spans)
    stops.append(1)
    for a, c in zip(stops, stops[1:]):
        divisions = ceil(length*(c-a)/.21)
        for i in range(divisions):
            t = a+(c-a)*i/divisions
            if i:
                _picket(b, *point(t, 0), height-.059)
            _scroll(b, point(t, .363), point(t+(c-a)/divisions, height-.243))
