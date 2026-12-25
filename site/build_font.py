"""Cut the site's font down to the characters the site uses. Run after adding text (requires fonttools and brotli).

Writes two files with the same letters:
  yifanovo-serif.woff2        for sharp screens (phones, Macs)
  yifanovo-serif-text.woff2   for ordinary ones, a Windows monitor at 1080p or 2K: every weight a step heavier, because
                              the thin strokes of a small character are less than a pixel wide there and fade away
style.css picks one by the screen's resolution; a browser downloads only the one it uses.
"""
from pathlib import Path
import argparse
import copy
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.models import piecewiseLinearMap

ROOT = Path(__file__).resolve().parent
FONTS = ROOT / 'assets/fonts'
# asked for -> drawn as, on an ordinary screen
HEAVIER = {210: 310, 300: 400, 400: 520, 500: 610, 600: 690, 700: 770}


def used():
    """Every character in the site's text and code."""
    files = [ROOT / 'content.json', ROOT / 'collection.json', ROOT / 'index.html', ROOT / 'build.py', ROOT / 'assets/games/poster/posters.json', *ROOT.glob('*.js'), *ROOT.glob('*.css')]
    return set(''.join(p.read_text() for p in files)) | {chr(i) for i in range(32, 127)}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--source', type=Path, default=ROOT / 'font-src/NotoSerifSC[wght].ttf', help='the full NotoSerifSC[wght].ttf from google/fonts (OFL)')
    font = TTFont(parser.parse_args().source)
    options = subset.Options()
    options.flavor = 'woff2'
    options.hinting = False
    options.layout_features = ['*']
    subsetter = subset.Subsetter(options=options)
    characters = used()
    subsetter.populate(unicodes=[ord(c) for c in characters])
    subsetter.subset(font)
    font.flavor = 'woff2'
    font.save(FONTS / 'yifanovo-serif.woff2')
    # What the font has, for build.py to check new text against.
    (FONTS / 'characters.txt').write_text(''.join(map(chr, sorted(font.getBestCmap()))) + '\n')
    # avar says how far along the weight axis each asked-for weight sits; move those points along.
    axis = next(a for a in font['fvar'].axes if a.axisTag == 'wght')
    place = lambda w: (w - axis.defaultValue) / (axis.maxValue - axis.defaultValue)
    was = copy.deepcopy(font['avar'].segments['wght'])
    font['avar'].segments['wght'] = {-1.0: -1.0, 0.0: 0.0, **{place(k): piecewiseLinearMap(place(v), was) for k, v in HEAVIER.items()}, 1.0: 1.0}
    font.save(FONTS / 'yifanovo-serif-text.woff2')
    for name in ('yifanovo-serif.woff2', 'yifanovo-serif-text.woff2'):
        print(f'{name}: {len(characters)} characters, {(FONTS / name).stat().st_size // 1024} KiB')


if __name__ == '__main__':
    main()
