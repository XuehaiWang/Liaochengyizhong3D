"""筑梦楼的墙、窗、门廊和楼板。尺寸是方便修改的复原假设。"""
from .structure.settings import (
    CHALK, SKIRT, TRIM, METAL, STONE, OAK, DOORS, LEVEL, BASE, ROOM, NORTH, SOUTH, WINDOWS,
)
from .structure.partitions import strip_light, room_deck, partitions
from .structure.windows import lite
from .structure.facade import outer, aircon
from .structure.doors import classroom_door
from .structure.hall_wall import hall_wall
from .structure.rooms import room_frame, endcap
from .structure.corridor import corridor
from .structure.envelope import roof_and_base, side_detail
from .structure.entrance import east_porch, lobby
