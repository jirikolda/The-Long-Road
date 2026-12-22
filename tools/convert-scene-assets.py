#!/usr/bin/env python3
"""Turns the AI-generated scene art in assets/scene/source/ into the small pixel-art sheets the visit scene draws.

    python3 tools/convert-scene-assets.py            (needs Pillow and numpy)

Sources (large, soft pixels) -> outputs (exact game pixels, hard edges, few colours, binary alpha):
  source/sky.png     6 sky strips stacked  -> sky.png     128 x (31 * 6): dawn, morning, noon, afternoon, dusk, night
  source/biomes.png  9 horizon strips      -> biomes.png  128 x (22 * 9): biome ids 1..9 (ford, beach, plains, forest, desert, hills, marsh, mountain, snow),
                                                          each strip bottom-aligned, so its last row sits on the horizon
  source/wagon.png   wagon unlit + lit     -> wagon.png   (2 * 48) x H: frame 0 lantern off, frame 1 lantern lit
  source/town.png    one town picture      -> town.png    64 x H: houses with a gate, used for villages, towns and cities alike (ground strip cut off)
The brown road band at the bottom of every biome strip is cut off: the scene draws its own ground and road.
Sizes are read back by scene.js from the images, so changing a constant here needs no code change there.
"""
import os
import numpy as np
from PIL import Image, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets', 'scene', 'source')
OUT = os.path.join(HERE, '..', 'assets', 'scene')
W = 128          # scene pixels across for sky and biome strips (the source is 1024 px wide: 8 source px per game pixel)
SKY_ROWS = 31
BIOME_ROWS = 22
WAGON_W = 48
TOWN_W = 64
COLORS = {'sky': 32, 'biomes': 28, 'wagon': 24, 'town': 28}
# Vibrance applied before the palette is reduced: (colour saturation, brightness, contrast). 1.0 = the original art.
LOOK = {'sky': (1.45, 1.04, 1.05), 'biomes': (1.6, 1.15, 1.06), 'wagon': (1.4, 1.1, 1.05), 'town': (1.35, 1.12, 1.05)}


def load(name):
    return Image.open(os.path.join(SRC, name)).convert('RGBA')


def shrink(img, size):
    """Area average in premultiplied alpha, so edges do not pick up the transparent pixels' colour."""
    return img.convert('RGBa').resize(size, Image.BOX).convert('RGBA')


def finish(img, colors, look=(1.0, 1.0, 1.0)):
    """Binary alpha, then one shared palette for the whole sheet, no dithering: hard pixel-art edges."""
    a = np.array(img)
    solid = a[..., 3] >= 128
    rgb = Image.fromarray(a[..., :3], 'RGB')
    rgb = ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(rgb).enhance(look[0])).enhance(look[1])).enhance(look[2])
    rgb = rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = np.array(rgb)
    res = np.dstack([out, np.where(solid, 255, 0).astype(np.uint8)])
    res[~solid, :3] = 0
    return Image.fromarray(res, 'RGBA')


def sky():
    src = load('sky.png')
    strips = []
    for k in range(6):
        # 256 source px per strip; trim the thin separator lines at the edges, 248 px = 31 game rows
        part = src.crop((0, k * 256 + 4, 1024, k * 256 + 252)).convert('RGB').convert('RGBA')
        strips.append(shrink(part, (W, SKY_ROWS)))
    sheet = Image.new('RGBA', (W, SKY_ROWS * 6))
    for k, s in enumerate(strips): sheet.paste(s, (0, k * SKY_ROWS))
    return finish(sheet, COLORS['sky'], LOOK['sky'])


def biome_bands(a):
    """Rows of the brown road band of each strip (the lowest rows where the left and middle columns are brown)."""
    def brown(p):
        return p[3] > 200 and 100 < p[0] < 170 and 70 < p[1] < 125 and p[2] < 95 and p[0] > p[2] + 30
    flags = [brown(a[y, 512]) or brown(a[y, 10]) for y in range(a.shape[0])]
    runs, s = [], None
    for y, f in enumerate(flags + [False]):
        if f and s is None: s = y
        if not f and s is not None:
            if y - s > 10: runs.append((s, y))
            s = None
    return runs


def biomes():
    src = load('biomes.png')
    a = np.array(src)
    bands = biome_bands(a)
    assert len(bands) == 9, f'expected 9 road bands, found {len(bands)}: {bands}'
    tall = BIOME_ROWS * 8
    sheet = Image.new('RGBA', (W, BIOME_ROWS * 9))
    prev = 0
    for i, (top, bottom) in enumerate(bands):
        y0 = max(prev, top - tall)
        part = Image.new('RGBA', (1024, tall))
        part.paste(src.crop((0, y0, 1024, top)), (0, tall - (top - y0)))   # bottom-aligned on the band's top edge
        sheet.paste(shrink(part, (W, BIOME_ROWS)), (0, i * BIOME_ROWS))
        prev = bottom
    return finish(sheet, COLORS['biomes'], LOOK['biomes'])


def wagon():
    src = load('wagon.png')
    a = np.array(src)
    boxes = []
    for x0, x1 in ((0, 768), (768, 1536)):
        ys, xs = np.nonzero(a[:, x0:x1, 3] > 128)
        boxes.append((xs.min() + x0, ys.min(), xs.max() + x0 + 1, ys.max() + 1))
    w = max(b[2] - b[0] for b in boxes); h = max(b[3] - b[1] for b in boxes)
    scale = WAGON_W / w
    th = int(round(h * scale))
    frames = []
    for (x0, y0, x1, y1) in boxes:
        cell = Image.new('RGBA', (w, h))
        cell.paste(src.crop((x0, y0, x1, y1)), (0, h - (y1 - y0)))            # both frames share the bottom edge, so the wheels line up
        frames.append(shrink(cell, (WAGON_W, th)))
    sheet = Image.new('RGBA', (WAGON_W * 2, th))
    for k, f in enumerate(frames): sheet.paste(f, (k * WAGON_W, 0))
    return finish(sheet, COLORS['wagon'], LOOK['wagon'])


def ground():
    """Prints the most common colour in the bottom row of every biome strip: paste these into LOOK[...].ground in js/data/visit-data.js."""
    from collections import Counter
    im = Image.open(os.path.join(OUT, 'biomes.png')).convert('RGBA')
    for i in range(9):
        c = Counter(im.getpixel((x, i * BIOME_ROWS + BIOME_ROWS - 1))[:3] for x in range(W) if im.getpixel((x, i * BIOME_ROWS + BIOME_ROWS - 1))[3])
        print('biome', i + 1, ['#%02x%02x%02x' % k for k, _ in c.most_common(2)])


def town():
    src = load('town.png')
    a = np.array(src)
    solid = a[..., 3] > 128
    # the flat ground strip under the houses: the run of almost fully solid rows that ends at the picture's lowest solid row
    full = solid.mean(axis=1)
    bottom = np.nonzero(solid.any(axis=1))[0].max() + 1
    while bottom > 0 and full[bottom - 1] > 0.95:
        bottom -= 1
    solid[bottom:] = False
    ys, xs = np.nonzero(solid)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    crop = src.crop(box)
    scale = TOWN_W / crop.width
    return finish(shrink(crop, (TOWN_W, max(1, int(round(crop.height * scale))))), COLORS['town'], LOOK['town'])


if __name__ == '__main__':
    for name, fn in (('sky', sky), ('biomes', biomes), ('wagon', wagon), ('town', town)):
        img = fn()
        img.save(os.path.join(OUT, name + '.png'), optimize=True)
        print(name, img.size)
    ground()
