"""筑梦楼公共空间的推定模块。

坐标以各房间入口左侧为原点，X 沿开间，Y 向上，Z 向后墙，单位为米。
墙体、天花、外窗、房间地面在楼层模型中生成。三、四楼两端卫生间的
性别分布和楼梯相对位置见 docs/evidence/hall.md。内部构造均待核实。
"""
from .services.settings import (
    STORY, FRONT, TURN, END, FLIGHTS, STEPS, STEEL, DARK, CHROME, CERAMIC, STONE, HANDRAIL,
    INSET, FRONT_RAIL, TURN_RAIL, GUARDS, BASIN_CENTERS,
)
from .services.stairs import _flight, staircase
from .services.railings import _rail
from .services.washbasin import _basin, _tap, basin_set
from .services.vanity import _vanity
from .services.stalls import _stall_door, _stalls
from .services.fixtures import _urinals, _utility_sink
from .services.restroom import _tile_walls, compact_restroom
