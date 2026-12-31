"""筑梦楼各层房间类型和位置。仅复原资料中有依据的开间。"""
from . import facilities, shell, study
from .services.corridor_kit import drinking_station

stair_bays = (0, 3)
base, level = shell.BASE, shell.LEVEL


def steps(b, index):
    shell.partitions(b)
    if index == 0:
        b.box('ground', 5, -.1, 4, 10, .2, 8, '#e2ded3')
    if index == 3:
        b.box('ceiling', 5, 3.55, 4, 10, .08, 8, shell.CHALK)
    shell.strip_light(b, 5, .83)
    facilities.staircase(b, top=index == 3, bottom=index == 0)


def build(group, place):
    rooms = []
    skin = group('00 · 屋面与入口')
    place('shell', shell.roof_and_base, (), skin, 'roof', 0, base, 0)
    place('porch', shell.east_porch, (), skin, 'east', 0, base, 0)
    # Six bays between two narrower end sections. The 2025 chart gives relative
    # order only. Unlabelled slots stay unfurnished. No permanent exam numbers.
    for i in range(4):
        tag = 'L' + str(i+1)
        floor = group(f'0{i+1} · {i+1}F')
        facade = group(tag + ' · 外立面', floor)
        core = group(tag + ' · 双面走廊与楼梯', floor)
        partitions = group(tag + ' · 教室及端跨', floor)
        fitout = group(tag + ' · 陈设推定', floor)
        height = round(base+level*i, 4)
        prefix = 'entry' if i == 0 else 'upper'
        place(prefix+'Hall', shell.corridor, (i == 0,), core, tag, 0, height, 0)
        place('drinking', drinking_station, (0., 0.), core, tag, 66.98, height, 8.135)
        place(prefix+'Side', shell.side_detail, (i == 0,), facade, tag, 0, height, 0)
        for north in (True, False):
            z = shell.NORTH if north else shell.SOUTH
            row = tag + ('.N' if north else '.S')
            for j in range(6):
                x = 5.5+10*j+(10 if north else 0)
                pose = (row+str(j+1), x, height, z, north)
                if not north and i == 0 and j in (2, 3):
                    if j == 2:
                        place('lobby', shell.lobby, (), core, *pose)
                        place('southEntry', shell.outer, (False, True), facade, row, 30.5, height, z)
                        rooms.append([i, 25.5, 45.5, 'S', 'lobby'])
                    continue
                place('windowWall', shell.outer, (), facade, *pose)
                if i and not (north and j in stair_bays):
                    place('ac', shell.aircon, (), facade, *pose)
                if north and j in stair_bays:
                    kind = 'stairs'
                    index = i if i in (0, 3) else 1
                    place('stairs'+str(index), steps, (index,), core, *pose)
                else:
                    place('room', shell.room_frame, (), partitions, *pose)
                    if i == 1 and not north and j in (4, 5):
                        kind = 'computerExam'
                    elif i >= 2 and (not north or j in (1, 2)):
                        kind = 'classroom'
                        place('desks', study.classroom, (), fitout, *pose)
                        for name, build, anchor in study.wall_equipment(*pose):
                            place(name, build, (), fitout, *anchor)
                    else:
                        kind = 'unknown'
                rooms.append([i, 5.5+10*j, 15.5+10*j, row[-1], kind])
            for west in (True, False):
                x = .5 if west else 65.5
                pose = (row+('.W' if west else '.E'), x+(5 if north else 0), height, z, north)
                wet = north and i >= 2
                name = 'wash' if wet else ('closed' if north else 'end')
                place(name, shell.endcap, (north, wet), partitions, *pose)
                kind = 'unknown'
                if wet:
                    male = west == (i == 2)
                    kind = 'men' if male else 'women'
                    place(kind, facilities.compact_restroom, (male,), fitout, *pose)
                    label, x0, y0, z0, reverse = pose
                    for j, offset in enumerate(facilities.BASIN_CENTERS):
                        place('basin', facilities.basin_set, (), fitout, label+f'.{j+1}',
                              x0, y0, z0+(-offset if reverse else offset), reverse)
                rooms.append([i, x, x+5, row[-1], kind])
    return rooms
