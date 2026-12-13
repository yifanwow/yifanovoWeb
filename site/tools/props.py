#!/usr/bin/env python3
"""Cut each game's sheet of floating props (game-art/props/float-v1/<id>.png, four stickers on a transparent sheet)
into four small images for the games page: assets/games/props/<id>-<k>.webp, and props.json with their sizes.

The source sheets are only read. Each sticker is found as a connected shape (not by quartering the sheet: a few
stickers cross the middle), kept with a little margin, and made no larger than SIZE px on its long side.

  python3 tools/props.py            (needs Pillow)
"""
import json
import os
import sys
from collections import deque

from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, 'game-art', 'props', 'float-v1')
OUT = os.path.join(HERE, 'assets', 'games', 'props')
SIZE = 240   # long side, px: shown at about 70–110 px, so sharp on a 2× screen
STEP = 4     # look for shapes on a sheet this many times smaller
CUT = 40     # alpha above this counts as the sticker


def shapes(sheet):
    """The sticker boxes on a sheet, largest four, in reading order."""
    w, h = sheet.size
    small = sheet.getchannel('A').resize((w // STEP, h // STEP), Image.BILINEAR)
    sw, sh = small.size
    on = [v > CUT for v in small.getdata()]
    seen = [False] * len(on)
    found = []
    for start in range(len(on)):
        if not on[start] or seen[start]:
            continue
        seen[start] = True
        todo, n = deque([start]), 0
        x0 = y0 = 10 ** 9
        x1 = y1 = -1
        while todo:
            i = todo.popleft(); n += 1
            x, y = i % sw, i // sw
            x0, y0, x1, y1 = min(x0, x), min(y0, y), max(x1, x), max(y1, y)
            for j in (i - 1 if x else -1, i + 1 if x < sw - 1 else -1, i - sw, i + sw):
                if 0 <= j < len(on) and on[j] and not seen[j]:
                    seen[j] = True; todo.append(j)
        found.append((n, (x0 * STEP, y0 * STEP, (x1 + 1) * STEP, (y1 + 1) * STEP)))
    # the four big ones; any crumbs inside their boxes come along with them
    boxes = [b for _, b in sorted(found, reverse=True)[:4]]
    return sorted(boxes, key=lambda b: (round((b[1] + b[3]) / 2 / (h / 2)), b[0]))


def main():
    os.makedirs(OUT, exist_ok=True)
    out = {}
    for name in sorted(os.listdir(SRC)):
        if not name.endswith('.png'):
            continue
        gid = name[:-4]
        sheet = Image.open(os.path.join(SRC, name)).convert('RGBA')
        boxes = shapes(sheet)
        if len(boxes) != 4:
            print(f'{gid}: found {len(boxes)} props, not 4', file=sys.stderr)
        sizes = []
        for k, (x0, y0, x1, y1) in enumerate(boxes):
            pad = 6
            box = (max(0, x0 - pad), max(0, y0 - pad), min(sheet.width, x1 + pad), min(sheet.height, y1 + pad))
            piece = sheet.crop(box)
            piece = piece.crop(piece.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox() or (0, 0) + piece.size)
            piece.thumbnail((SIZE, SIZE), Image.LANCZOS)
            piece.save(os.path.join(OUT, f'{gid}-{k}.webp'), 'WEBP', quality=84, method=6)
            sizes.append([piece.width, piece.height])
        out[gid] = sizes
    with open(os.path.join(OUT, 'props.json'), 'w') as f:
        json.dump(out, f, separators=(',', ':'))
        f.write('\n')
    print(f'{len(out)} games, {sum(len(v) for v in out.values())} props → {os.path.relpath(OUT, HERE)}')


if __name__ == '__main__':
    main()
