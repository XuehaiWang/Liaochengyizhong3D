"""筑梦楼教室和教师办公室的可复用陈设。

单位为米，房间西北角为原点，Y 轴向上。局部 Z=0 对应廊侧，Z=8 为外窗。
以常见高中教室尺度设计的示意陈设，桌椅数量、家具风格均可按后续校友资料修订。
模块不依赖场景全局状态，可在创建 Blender 对象前使用记录器核对通行范围。
"""
from .interiors.settings import (
    WOOD, EDGE, METAL, DARK, PAPER, INK, BOARD, COVERS, ROWS_X, DESK_PAIRS_Z,
)
from .interiors.books import _books
from .interiors.equipment import _clock, _speaker, wall_equipment
from .interiors.decor import _curtains, _pinboard
from .interiors.teaching_wall import _teaching_wall
from .interiors.desks import _student
from .interiors.classroom import classroom
from .interiors.workstation import _workstation
from .interiors.office import _shelf, office
