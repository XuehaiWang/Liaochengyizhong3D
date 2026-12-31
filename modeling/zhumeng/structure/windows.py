"""窗框和玻璃。"""
from .settings import TRIM


def lite(b, x, y, z, w, h, frame=TRIM):
    with b.finish('glass'):
        b.box('pane', x, y, z, w-.074, h-.076, .014, '#8badb6')
    for s in (-1, 1):
        b.box('post', x+s*(w-.057)/2, y, z, .064, h, .102, frame)
        b.box('rail', x, y+s*(h-.054)/2, z, w, .061, .103, frame)
