# Cuts the painted campfire people (assets/scene/source/campfolk.png: 6 roles across, men above women, magenta background)
# into assets/scene/campfolk.png, a 6 x 2 sheet of CELL-sized sprites, bottom-left aligned, one canvas pixel per art pixel.
from PIL import Image
from collections import Counter
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'scene')
CELL_W, CELL_H = 34, 46
TALLEST = 46  # art pixels of the tallest figure (the feathered hat)

src = Image.open(os.path.join(ROOT, 'source', 'campfolk.png')).convert('RGB')
W, H = src.size
key = lambda p: p[0] > 90 and p[2] > 90 and p[1] < 70 and abs(p[0] - p[2]) < 80  # magenta and its fringe
mask = Image.new('L', (W, H))
mask.putdata([0 if key(p) else 255 for p in src.get_flattened_data()])

boxes = []
for row in range(2):
    for col in range(6):
        x0, y0 = col * W // 6, row * H // 2
        b = mask.crop((x0, y0, (col + 1) * W // 6, (row + 1) * H // 2)).getbbox()
        boxes.append((x0 + b[0], y0 + b[1], x0 + b[2], y0 + b[3]))
step = max(b[3] - b[1] for b in boxes) / TALLEST

sheet = Image.new('RGBA', (CELL_W * 6, CELL_H * 2))
for n, (x0, y0, x1, y1) in enumerate(boxes):
    w, h = round((x1 - x0) / step), round((y1 - y0) / step)
    for j in range(h):
        for i in range(w):
            # the commonest colour in the middle of the block, so edges stay crisp
            block = src.crop((int(x0 + (i + .2) * step), int(y0 + (j + .2) * step), int(x0 + (i + .8) * step) + 1, int(y0 + (j + .8) * step) + 1))
            px = list(block.get_flattened_data())
            solid = [p for p in px if not key(p)]
            if len(solid) * 2 < len(px):
                continue
            top = Counter(tuple(v >> 4 for v in p) for p in solid).most_common(1)[0][0]
            same = [p for p in solid if tuple(v >> 4 for v in p) == top]
            sheet.putpixel(((n % 6) * CELL_W + i, (n // 6) * CELL_H + CELL_H - h + j), tuple(sum(c) // len(same) for c in zip(*same)) + (255,))
    print(n, w, h)

# The female scout came with a beard: paint a face over it. Coordinates are inside her cell.
def paint(x0, x1, y0, y1, rgb):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            sheet.putpixel((x, CELL_H + y), rgb + (255,))
paint(17, 20, 9, 12, (238, 165, 126))  # face
paint(18, 19, 13, 14, (214, 138, 104))  # chin
paint(20, 20, 13, 14, (58, 27, 36))  # outline
paint(16, 17, 13, 14, (125, 96, 62))  # hood
paint(19, 19, 10, 10, (58, 27, 36))  # eye
sheet.save(os.path.join(ROOT, 'campfolk.png'))
