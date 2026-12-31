"""橘白猫毛色与顶点色插值。"""
from mathutils import Vector


def rgb(code):
    return Vector(tuple(n / 255 for n in bytes.fromhex(code)))


white, cream, orange, rust, ginger, dark = map(rgb, (
    'fff8e9', 'ffe4bd', 'ea903d', '9b481f', 'ce6423', '432125'))
pink, rose, teal, jade, gold = map(rgb, ('f49686', 'b95451', '14736a', '46b19e', 'fac347'))


def smooth(t):
    t = min(1., max(0., t))
    return t*t*(3-2*t)
