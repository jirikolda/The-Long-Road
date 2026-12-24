#!/usr/bin/env python3
"""Composes the loading picture assets/splash.png from the scene sheets (which convert-scene-assets.py makes from assets/scene/source/).

    python3 tools/make-splash.py            (needs Pillow)
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
W, H, HORIZON = 128, 256, 184


def load(name):
    return Image.open(os.path.join(ROOT, 'scene', name)).convert('RGBA')


biomes, wagon, town = (load(n + '.png') for n in ('biomes', 'wagon', 'town'))

# A night sky: a plain gradient down to the horizon and a few stars (x, y); the bright ones get a small cross.
TOP, LOW = (7, 11, 30), (52, 62, 112)
STARS = [(18, 20), (101, 34), (62, 92), (30, 118), (110, 104), (84, 14), (14, 70), (116, 66), (50, 136), (94, 142)]
BRIGHT = STARS[:3]
img = Image.new('RGBA', (W, H), LOW + (255,))
for y in range(HORIZON):
    img.paste(tuple(round(a + (b - a) * y / (HORIZON - 1)) for a, b in zip(TOP, LOW)) + (255,), (0, y, W, y + 1))
for x, y in STARS:
    img.putpixel((x, y), (255, 244, 210, 255))
for x, y in BRIGHT:
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        img.putpixel((x + dx, y + dy), (150, 156, 190, 255))


def biome(n, bottom):  # biome ids 1..9, one 22 px strip each
    img.alpha_composite(biomes.crop((0, (n - 1) * 22, W, n * 22)), (0, bottom - 22))


biome(8, HORIZON - 6)   # mountains
biome(6, HORIZON)       # hills in front of them
img.alpha_composite(town, (60, HORIZON - town.height + 2))
img.paste((117, 132, 75, 255), (0, HORIZON, W, H))
img.paste((95, 114, 64, 255), (0, HORIZON + 30, W, H))
img.paste((180, 140, 88, 255), (0, HORIZON + 12, W, HORIZON + 26))
img.paste((142, 108, 68, 255), (0, HORIZON + 24, W, HORIZON + 26))
fw, fh = wagon.width // 5, wagon.height // 2
lit = wagon.crop((0, fh, fw, 2 * fh))  # standing, lantern lit
img.alpha_composite(lit, ((W - fw) // 2, HORIZON + 22 - fh))
img.convert('RGB').save(os.path.join(ROOT, 'splash.png'), optimize=True)
