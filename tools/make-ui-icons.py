#!/usr/bin/env python3
"""Draws the pixel icons in icons/ui/ from the text grids below (needs Pillow).

    python3 tools/make-ui-icons.py

Each grid is at most 18 x 18; a 1 px dark outline is added and the result is centred on 20 x 20. The page shows them at exactly
1x (journal lines) or 2x (buttons), so every pixel stays square.
"""
import os
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons', 'ui')
OUTLINE = '#0b0e18'
COLORS = {
    'w': '#fff6dc', 'c': '#e4cfa0', 'C': '#b89a6a',   # canvas, paper
    'b': '#c9813f', 'B': '#8c5128', 'D': '#5c321c',   # wood, leather
    'y': '#ffd24a', 'Y': '#d99a1e',                   # gold
    'r': '#ef4e3a', 'R': '#a82c28',                   # red
    'g': '#8fd04c', 'G': '#4e9136',                   # green
    'u': '#55b4f2', 'U': '#2a6cc4',                   # blue
    's': '#f6c08c', 'S': '#c9885a',                   # skin
    'm': '#d3d9ea', 'M': '#8a93b0', 'k': '#2a2436',   # stone, dark
}

ICONS = {
    'wagon': '''
.....wwwwwwww.....
...wwwwCwwwwCww...
..wwwwCwwwwCwwww..
..wwwCwwwwCwwwww..
.wwwwCwwwwCwwwwww.
.wwwwCwwwwCwwwwww.
.cwwwCwwwwCwwwwwc.
.ccccCccccCcccccc.
bbbbbbbbbbbbbbbbbb
BBBBBBBBBBBBBBBBBB
..bbb........bbb..
.bkBkb......bkBkb.
bkkBkkb....bkkBkkb
bBByBBb....bBByBBb
bkkBkkb....bkkBkkb
.bkBkb......bkBkb.
..bbb........bbb..
''',
    'crew': '''
......rrrrr.......
.....rrrrrrr......
.....rsssssr......
.....sksssks......
.....sssssss......
..ggg.sssss..yyy..
.ggggg.SSS..yyyyy.
.sssss.....ysssssy
.skSks.uuu..skSks.
.sssssuuuuu.sssss.
..sssuuuuuuu.sss..
.GGG.uuuuuuu.YYY..
GGGGGuUuuuUuYYYYY.
GGGGGuUuuuUuYYYYY.
GGGG.uUuuuUu.YYYY.
.....UUUUUUU......
''',
    'book': '''
...BBBBBBBBBBBBB..
..BbbbbbbbbbbbbyB.
..BbbbbbbbbbbbbbB.
..BbbbbbyybbbbbbB.
..BbbbbbyybbbbbbB.
..BbbbyyyyyybbbbB.
..BbbbyyyyyybbbbB.
..BbbbbbyybbbbbbB.
..BbbbbbyybbbbbbB.
..BbbbbbyybbbbbbB.
..BbbbbbbbbbbbbyB.
..BBBBBBBBBBBBBBB.
..Bwwwwwwwwwwwww..
..BccccccccccccC..
..BBBBrrrBBBBBBB..
......rrr.........
......r.r.........
''',
    'globe': '''
.....uuuuuu.......
...uuggguuuuu..y..
..uggggguuuuuu..y.
..uggggguuugguu.y.
.uuuggguuuggggu..y
.uuuugguuugggguu.y
.uuuuuguuuuggUUu.y
.uuuuuuggguuUUUu.y
.UuuuugggggUUUUU.y
..UuuuugggGUUUU.y.
..UUuuuugGUUUUU.y.
...UUUuuGUUUUU.y..
.....UUUUUUU..y...
........yy..yy....
........yyyy......
........yy........
.....YYYYYYYY.....
....YYYYYYYYYY....
''',
    'town': '''
........r.........
.......rrr........
......rrrrr.......
.....rrrrrrr......
....rrrrrrrrr.....
.....mmmmmmm......
..u..mmkkkmm......
.uuu.mmkykmm...g..
uuuuummmmmmm..ggg.
uUUUummmmmmm.ggggg
.cccummkkkmm.ggGgg
.ckcummkkkmm..ggg.
.cccummkkkmm...B..
GGGGGGGGGGGGGGGGGG
''',
    'signpost': '''
........BB........
.bbbbbbbBBbbbb....
bbbbbbbbBBbbbbb...
.bbbbbbbBBbbbb....
........BB........
....yyyyBByyyyyyy.
...yyyyyBByyyyyyyy
....yyyyBByyyyyyy.
........BB........
........BB........
........BB........
........BB........
.....g..BB..g.....
....gGg.BB.gGg....
...GGGGGGGGGGGG...
''',
    'route': '''
ccccc.......ccccc.
ccccccccccccccccc.
cccccccccccccrcrc.
ccccccccccccccrcc.
ccgccccccccccrcrc.
cgggccccBBcccccccc
ccccccBBccBBcccccc
cccccBccccccBccccc
cccccBcccccccccccc
ccccccBBcccccggccc
ccccccccBBccggggcc
ccccccccccBccccccc
ccBBcccccBcccccccc
cBuuBBcBBccccccccc
ccBBccccccccccccc.
CCCCCCCCCCCCCCCCC.
''',
}


def draw(name, text):
    rows = text.strip('\n').split('\n')
    w, h = max(len(r) for r in rows), len(rows)
    assert w <= 18 and h <= 18, (name, w, h)
    cols = [x for r in rows for x, ch in enumerate(r) if ch != '.']
    x0, x1 = min(cols), max(cols) + 1
    ox, oy = (20 - (x1 - x0)) // 2 - x0, (20 - h) // 2
    cells = {(x + ox, y + oy): COLORS[ch] for y, r in enumerate(rows) for x, ch in enumerate(r) if ch != '.'}
    img = Image.new('RGBA', (20, 20))
    rgb = lambda hx: tuple(int(hx[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    for (x, y) in cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p = (x + dx, y + dy)
            if p not in cells and 0 <= p[0] < 20 and 0 <= p[1] < 20: img.putpixel(p, rgb(OUTLINE))
    for p, col in cells.items(): img.putpixel(p, rgb(col))
    img.save(os.path.join(OUT, name + '.png'), optimize=True)
    return img


if __name__ == '__main__':
    for name, text in ICONS.items():
        draw(name, text)
    print(len(ICONS), 'icons')
