"""共用楼梯间与盥洗区的尺寸及配色。"""

STORY = 3.72
FRONT, TURN, END = 1.70, 5.70, 7.86
FLIGHTS = ((2.55, 4.85), (5.15, 7.45))
STEPS = 12

STEEL = "#849899"
DARK = "#375552"
CHROME = "#CBDBD8"
CERAMIC = "#F2F3EE"
STONE = "#D4D2C6"
HANDRAIL = "#904D32"
# 立柱的底座留在踏板或平台内，楼梯的通行边界仍用 FLIGHTS。
INSET = .055
FRONT_RAIL, TURN_RAIL = FRONT-INSET, TURN+INSET
GUARDS = tuple((a+INSET, c-INSET) for a, c in FLIGHTS)

BASIN_CENTERS = tuple(1.75 + 1.20*i for i in range(4))
