"""西门高校牌匾与校名墙徽章。只读经过筛选的 Blender 网格，无需系统字体。"""
import numpy as np
import kit as k

# 由北往南，最后一排在高窗。除清华金牌在主排上层外，挂位为示意。
ROWS = (
    ('天津大学', '南京大学', '武汉大学', '北京航空航天大学', '西安交通大学', '山东大学', '清华大学', '同济大学'),
    ('北京大学', '中国人民大学', '中国科学技术大学', '中国农业大学', '哈尔滨工业大学', '复旦大学', '西北工业大学', '厦门大学'),
    ('东南大学', '华中科技大学', '重庆大学', '北京师范大学', '四川大学', '大连理工大学', '中国石油大学（华东）'),
    ('中南大学', '南开大学'),
)


def install():
    # 每个网格保留模型局部坐标、顶点明暗、面边数和索引。面可含三角形、四边形和多边形。
    with np.load(k.HOME / 'plaques.npz', allow_pickle=False) as parts:
        for name in parts.files:
            if not name.endswith('.xyz'):
                continue
            layer, material, _ = name.split('.')
            key = layer + '.' + material
            xyz, tint = parts[name], parts[key+'.tone']
            sizes, indices = parts[key+'.sizes'], parts[key+'.indices']
            if len(xyz) != len(tint) or sizes.sum() != len(indices) or indices.max() >= len(xyz):
                raise ValueError(f'牌匾网格数据不完整 {key}')
            offsets = sizes.cumsum().tolist()
            flat = indices.tolist()
            faces = [flat[i:j] for i,j in zip([0]+offsets, offsets)]
            k.layer(layer)
            k.geo(material, xyz.tolist(), faces, tint.tolist())
    return sum(map(len, ROWS))
