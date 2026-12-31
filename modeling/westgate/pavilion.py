"""West gate study. Author in the original gate coordinates, then place in westgate_build.py.
P05/P06: continuous corner return, dark transom, thin glazed masonry.
V4/03 gives the plaque outlines. The owner confirmed the entry and sightlines.
"""
from guardhouse.settings import x, y, rng, WEST, SOUTH
from guardhouse.profile import face, fillet
from guardhouse.walls import wall
from guardhouse.windows import sash
from guardhouse.enclosure import enclosure
from guardhouse.duty import duty
from guardhouse.columns import columns
from guardhouse.exterior import masonry
from guardhouse.soffit import soffit
