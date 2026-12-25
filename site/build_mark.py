"""Make the 家居 page's title image, assets/caer-fannos.webp (and a .png for browsers without WebP): two faces
set against each other, "Caer" in hairline Inter Tight (sans) over "Fannos" in bold Cormorant Garamond italic (serif),
flush left and set close, in warm white with a fine grain and a faint glow.

Both fonts are under the SIL Open Font License; get them from github.com/google/fonts (ofl/intertight and
ofl/cormorantgaramond).

    python build_mark.py --sans path/to/intertight --serif path/to/cormorantgaramond
"""
from pathlib import Path
import argparse, io

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('--sans', type=Path, required=True, help='folder holding InterTight[wght].ttf')
parser.add_argument('--serif', type=Path, required=True, help='folder holding CormorantGaramond[wght].ttf and its Italic')
parser.add_argument('--upright', action='store_true', help='set Fannos upright instead of in the italic')
args = parser.parse_args()

WHITE, GLOW = (246, 242, 235), (215, 196, 163)


def face(path, weight, size):
    buf = io.BytesIO()
    instancer.instantiateVariableFont(TTFont(path), {'wght': weight}).save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


# Drawn at about three times the size it is shown. Each line: text, font, size, tracking (share of the size), left
# edge, baseline. Cormorant's small letters are short, so it is set larger to stand as tall as Inter's.
SERIF = 'CormorantGaramond[wght].ttf' if args.upright else 'CormorantGaramond-Italic[wght].ttf'
LINES = [
    ('Caer', face(args.sans / 'InterTight[wght].ttf', 200, 280), 280, -0.03, 46, 250),
    ('Fannos', face(args.serif / SERIF, 700, 400), 400, -0.02, 30, 540),
]


def place(text, font, size, track):
    """Where each letter starts: the font's own spacing (kerning included), adjusted by `track`."""
    return [font.getlength(text[:i]) + i * track * size for i in range(len(text))]


W = round(max(x + place(t, f, z, k)[-1] + f.getlength(t[-1]) for t, f, z, k, x, _ in LINES)) + 80
H = LINES[-1][5] + 160

mask = Image.new('L', (W, H), 0)
draw = ImageDraw.Draw(mask)
for text, font, size, track, x, baseline in LINES:
    for ch, dx in zip(text, place(text, font, size, track)):
        draw.text((x + dx, baseline), ch, font=font, fill=255, anchor='ls')

# A fine grain inside the letters, so the white reads as paint rather than a flat fill.
grain = Image.effect_noise((W, H), 46).point(lambda v: round(228 + v * 27 / 255))
letters = ImageChops.multiply(mask, grain)

out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
glow = mask.filter(ImageFilter.GaussianBlur(22)).point(lambda v: round(v * 0.32))
out.paste(Image.new('RGBA', (W, H), GLOW + (255,)), (0, 0), glow)
out.paste(Image.new('RGBA', (W, H), WHITE + (255,)), (0, 0), letters)

out = out.crop(out.getbbox())
for path, opts in ((ROOT / 'assets' / 'caer-fannos.png', {'optimize': True}),
                   (ROOT / 'assets' / 'caer-fannos.webp', {'quality': 90, 'method': 6})):
    out.save(path, **opts)
    print(f'{path.relative_to(ROOT)}: {out.width}×{out.height}, {path.stat().st_size // 1024} KiB')
