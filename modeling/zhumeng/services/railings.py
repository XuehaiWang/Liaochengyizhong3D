"""楼梯栏杆、立柱和扶手。"""
from math import ceil
from .settings import FRONT, TURN, STEPS, STEEL, DARK, HANDRAIL, INSET


def _rail(b, start, end, *, ends=(True, True), height=1.06):
    """每个接点只由相邻的一段建主柱和圆角。斜栏杆两端由对应平台建柱。"""
    x, h, z = start
    dx, dh, dz = (v - u for u, v in zip(start, end))
    length = (dx * dx + dz * dz) ** 0.5

    def point(t, offset):
        return (x + dx * t, h + dh * t + offset, z + dz * t)

    for offset, thickness, color, sides in (
        (height, .044, HANDRAIL, 12),
        (height-.068, .017, DARK, 8),
        (.185, .019, DARK, 8),
    ):
        b.rod("handrail", point(0, offset), point(1, offset), thickness, color, sides=sides, caps=False)

    def post(t, ground):
        u, _, w = point(t, 0)
        b.rod("post", (u, ground+.022, w), point(t, height-.022), .029, DARK, caps=False)
        b.rod("foot", (u, ground-.003, w), (u, ground+.024, w), .048, DARK)
        b.rod("socket", (u, ground+.022, w), (u, ground+.063, w), .036, STEEL)

    for t, owns_joint in enumerate(ends):
        if owns_joint:
            post(t, h+t*dh)
            b.ball("joint", *point(t, height), .051, .049, .051, HANDRAIL)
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
        divisions = ceil(length*(c-a)/.132)
        for i in range(1, divisions):
            t = a+(c-a)*i/divisions
            b.rod("picket", point(t, .185), point(t, height-.068), .011, STEEL, sides=6, caps=False)
