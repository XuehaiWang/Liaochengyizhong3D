"""参照走廊照片的六龙头饮水柜和双头应急灯，尺寸与安装位置为推定。"""


def drinking_station(b, x, z):
    steel, pale, shadow = '#9faeaf', '#d1dada', '#526466'
    b.block(x, z+.27, 2.02, .54)

    def panel(name, u, h, v, w, a, d, color, bevel=0):
        b.box(name, x+u, h, z+v, w, a, d, color, bevel=bevel)

    with b.finish('metal'):
        for u in (-.87, .87):
            for v in (.10, .42):
                b.rod('foot', (x+u, 0, z+v), (x+u, .14, z+v), .041, shadow)
        panel('cabinet', 0, .442, .25, 2, .66, .47, shadow, .009)
        for u in (-.75, -.25, .25, .75):
            panel('access', u, .433, .486, .494, .629, .02, steel, .005)
            panel('recess', u, .663, .497, .133, .025, .006, shadow)
            panel('pull', u, .673, .502, .14, .009, .014, pale)
        for i in range(6):
            panel('vent', .75, .2+i*.034, .498, .32, .012, .004, shadow)
        panel('splash', 0, 1.049, .085, 2, .66, .156, steel, .008)
        panel('hood', 0, 1.389, .138, 2.02, .23, .271, pale, .011)
        panel('tray', 0, .768, .335, 2.018, .037, .41, shadow)
        panel('lip', 0, .79, .525, 2.018, .09, .029, pale, .006)
        for side in (-1, 1):
            panel('return', .994*side, .79, .324, .03, .09, .376, steel)
            b.rod('supply', (x+.94*side, 0, z+.26), (x+.94*side, .16, z+.26), .017, steel)
        for i in range(12):
            panel('rack', 0, .789, .187+i*.027, 1.952, .01, .013, steel)
        for i in range(6):
            u = (i-2.5)*.316
            def tube(y, v, h, d, r, color):
                b.rod('tap', (x+u, y, z+v), (x+u, h, z+d), r, color, sides=10)
            tube(1.156, .16, 1.156, .191, .051, shadow)
            tube(1.156, .19, 1.156, .321, .022, pale)
            tube(1.156, .321, 1.115, .362, .022, pale)
            tube(1.115, .362, 1.062, .362, .022, pale)
            tube(1.091, .362, 1.061, .362, .028, steel)
            tube(1.062, .362, 1.059, .362, .019, shadow)
            tube(1.156, .25, 1.22, .25, .026, steel)
            panel('valve',u,1.225,.293,.044,.021,.119,'#9b3023' if i<2 else '#185573',.006)
    panel('status', .752, 1.394, .277, .366, .109, .01, '#1e2e33')
    for j in range(3):
        panel('signal', .657+j*.09, 1.393, .284, .035, .021, .006, '#e59455' if not j else '#a8d66c')


def emergency(b, x, z, side=1):
    b.box('battery', x, 3.045, z+side*.046, .335, .157, .098, '#d9d9cb', bevel=.01)
    b.box('indicator', x, 3.044, z+side*.097, .082, .021, .008, '#56a571')
    for u in (x-.113, x+.113):
        b.rod('mount', (u, 3.11, z+side*.052), (u, 3.194, z+side*.085), .018, '#95988f')
        for i, (r, color) in enumerate(((.074, '#a8b0ad'), (.063, '#fffbe7'))):
            b.rod('lamp', (u, 3.204-i*.016, z+side*(.067+i*.059)),
                  (u, 3.188-i*.016, z+side*(.127+i*.059)), r, color, sides=12)
