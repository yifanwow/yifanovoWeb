"""Make the 桌游 page's posters from site/game-art/covers (needs Pillow: pip install pillow).

The covers are the ones the play-editions study shows with ?covers=quiet-v3: the twelve with Chinese titles from
covers/chinese-titles-v2/, the rest from covers/editorial-v3/ (SOURCES, first folder that has the game wins). A game
with none gets no poster here, and the page shows its stand-in.
Each poster becomes two web files in assets/games/poster/ (<id>.webp, 900 wide, for the stage and the dialogs;
<id>-s.webp, 600 wide, for the shelf and the top ten), and posters.json records which folder, its size, and two
colours taken from the picture: an accent (bright, for the type and lines that follow the game) and an ambient (a
deep tint, for the large background word and the card behind the poster). ACCENTS and AMBIENTS below win over the
picked ones where a colour was chosen by eye.

Run from site/:  python3 tools/posters.py
Run it again whenever a new poster lands; only changed posters are remade.
"""
import colorsys, hashlib, json
from pathlib import Path
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
OUT = SITE / 'assets' / 'games' / 'poster'


SOURCES = [SITE / 'game-art' / 'covers' / 'chinese-titles-v2', SITE / 'game-art' / 'covers' / 'editorial-v3']
SMALL = 600  # the shelf copy's width; a change remakes every poster
# chosen by eye: dnup and Flip 7 as the play-editions page has them, and a few the picker gets wrong
ACCENTS = {'dnup': '#cdf553', 'flip7': '#f7a55c', 'magicalathlete': '#f2c94c', 'mogelmotte': '#b993e6', 'tickettoride': '#dcb46a'}
AMBIENTS = {'dnup': '#20271b', 'flip7': '#2a231c'}


def hexof(rgb):
    return '#%02x%02x%02x' % tuple(int(round(c)) for c in rgb)


def colours(im):
    """An accent: the poster's liveliest colour that is common enough to belong to it, skin tones left out (every
    poster has a face, so they would all come out peach). An ambient: the poster's own ground, read off its border
    (deep green, maroon, plum...), kept dark."""
    small = im.convert('RGB').resize((64, 107))
    w, h = small.size
    px = small.load()
    buckets = {}
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            hh, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if s < .3 or l < .25 or l > .8 or (.02 < hh < .12 and (s < .75 or l > .55)):
                continue
            key = int(hh * 24) % 24
            n, wt, sr, sg, sb = buckets.get(key, (0, 0, 0, 0, 0))
            buckets[key] = (n + 1, wt + s * s, sr + r, sg + g, sb + b)
    border = [px[x, y] for y in range(h) for x in range(w) if x < 4 or x >= w - 4 or y < 4]
    br, bg, bb = (sorted(c[i] for c in border)[len(border) // 2] for i in range(3))
    bh, bl, bs = colorsys.rgb_to_hls(br / 255, bg / 255, bb / 255)
    ambient = colorsys.hls_to_rgb(bh, min(.16, max(.11, bl)), min(.5, bs))
    big = [v for v in buckets.values() if v[0] >= 40] or list(buckets.values())
    if not big:
        return '#e8e4da', hexof(c * 255 for c in ambient)
    n, _, sr, sg, sb = max(big, key=lambda v: v[1])
    hh, l, s = colorsys.rgb_to_hls(sr / n / 255, sg / n / 255, sb / n / 255)
    accent = colorsys.hls_to_rgb(hh, max(.6, min(.7, l)), min(1, max(.62, s)))
    return hexof(c * 255 for c in accent), hexof(c * 255 for c in ambient)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meta_path = OUT / 'posters.json'
    old = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    meta = {}
    found = {}
    for d in SOURCES:
        for p in d.glob('*.png'):
            found.setdefault(p.stem, p)
    for gid, src in sorted(found.items()):
        edition = src.parent.name
        digest = hashlib.sha1(src.read_bytes()).hexdigest()[:12]
        if old.get(gid, {}).get('digest') == digest and old[gid].get('small') == SMALL and (OUT / f'{gid}.webp').exists() and (OUT / f'{gid}-s.webp').exists():
            meta[gid] = {**old[gid], 'accent': ACCENTS.get(gid, old[gid]['accent']), 'ambient': AMBIENTS.get(gid, old[gid]['ambient'])}
            continue
        im = Image.open(src).convert('RGB')
        w, h = im.size
        for name, width in ((f'{gid}.webp', 900), (f'{gid}-s.webp', SMALL)):
            im.resize((width, round(h * width / w)), Image.LANCZOS).save(OUT / name, 'WEBP', quality=82, method=6)
        accent, ambient = colours(im)
        meta[gid] = {'edition': edition, 'small': SMALL, 'w': w, 'h': h, 'accent': ACCENTS.get(gid, accent), 'ambient': AMBIENTS.get(gid, ambient), 'digest': digest}
        print(f'{gid}: {edition} {accent} {ambient}')
    # posters made before from a picture no longer used (a draft): their files go
    for gid in set(old) - set(meta):
        for name in (f'{gid}.webp', f'{gid}-s.webp'):
            (OUT / name).unlink(missing_ok=True)
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(meta)} posters in {OUT.relative_to(SITE)}')


if __name__ == '__main__':
    main()
