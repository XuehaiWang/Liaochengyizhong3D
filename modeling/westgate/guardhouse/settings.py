"""值班室洞口、方位及局部用色随机序列。"""
import random
from kit import B


x,y=B['x'],B['y']
rng=random.Random(50106)
# Horizontal stations are northings on the west face, eastings on the return.
WEST=[(y,11.465,.781,2.13),(11.903,13.099,.781,2.13),(13.51,16.64,1.846,2.201)]
SOUTH=[(x,11.044,.781,2.13),(*B['door'],.071,2.13),(12.311,14.662,.781,2.13)]
