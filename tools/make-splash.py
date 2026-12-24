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


sky, biomes, wagon, town = (load(n + '.png') for n in ('sky', 'biomes', 'wagon', 'town'))
dusk = sky.crop((0, 4 * 31, W, 5 * 31))
img = Image.new('RGBA', (W, H), dusk.getpixel((0, 0)))
img.paste(dusk.resize((W, 62), Image.NEAREST), (0, HORIZON - 62))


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
