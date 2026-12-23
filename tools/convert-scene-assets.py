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
WAGON_W = 60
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
    return cattails(finish(sheet, COLORS['biomes'], LOOK['biomes']))


def cattails(img):
    """The generated marsh reeds read as cacti: cut everything above the shore and plant cattails instead."""
    top = 6 * BIOME_ROWS                     # biome id 7 is the seventh strip
    img.paste((0, 0, 0, 0), (0, top, W, top + 15))
    px = img.load()
    stem, leaf, head = (138, 160, 84, 255), (104, 132, 66, 255), (128, 76, 40, 255)
    for x0 in (6, 38, 80, 115):
        for dx, tip, brown in ((0, 12, True), (2, 8, True), (4, 13, False), (6, 10, True), (8, 14, False)):
            for y in range(tip, 19):
                px[x0 + dx, top + y] = stem if dx % 4 else leaf
            if brown:
                for y in range(tip + 1, tip + 4): px[x0 + dx, top + y] = head
    return img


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
    lit = finish(sheet, COLORS['wagon'], LOOK['wagon'])                       # one palette for both lanterns
    out = Image.new('RGBA', (WAGON_W * len(POSES), th * 2))
    for row in range(2):
        base = lit.crop((row * WAGON_W, 0, (row + 1) * WAGON_W, th))
        for col, (turn, step, nod) in enumerate(POSES):
            out.paste(pose(base, turn, step, nod), (col * WAGON_W, row * th))
    return out


# The animation frames, made from the still picture. Columns of wagon.png: two idle poses, then four of a walk cycle.
# (wheel turn in degrees, leg swing in pixels, head lowered by)
POSES = [(0, 0, 0), (0, 0, 1), (0, 0, 0), (22.5, 1, 1), (45, 0, 0), (67.5, -1, 1)]
# Where the parts are at WAGON_W = 60; check them after changing the source picture or the width.
WHEELS = [(10, 23), (24, 23)]      # centre pixel of each wheel
HEAD = (46, 0, 60, 17)             # the donkey's head
BACK_LEGS = (35, 23, 45, 29)
FRONT_LEGS = (45, 23, 56, 29)


def pose(base, turn, step, nod):
    img = base.copy()
    for box, dx in ((BACK_LEGS, step), (FRONT_LEGS, -step)):
        if dx:
            legs = base.crop(box)
            img.paste((0, 0, 0, 0), box)
            img.alpha_composite(legs, (box[0] + dx, box[1]))
    if nod:
        head = base.crop(HEAD)
        img.paste((0, 0, 0, 0), HEAD)
        img.alpha_composite(head, (HEAD[0], HEAD[1] + nod))
    px = img.load()
    dark, spoke, hub = (48, 28, 22, 255), (176, 112, 58, 255), (222, 170, 100, 255)
    for cx, cy in WHEELS:                   # the inside of the wheel is redrawn: four spokes at the given angle
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                if dx * dx + dy * dy <= 10: px[cx + dx, cy + dy] = dark
        for k in range(4):
            a = np.radians(turn + 90 * k)
            for r in (1, 2, 3):
                px[cx + int(round(r * np.cos(a))), cy + int(round(r * np.sin(a)))] = spoke
        px[cx, cy] = hub
    return img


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
