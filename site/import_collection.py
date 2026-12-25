"""Make web copies of the 饭饭卢浮宫 photos listed in collection.json (macOS: uses sips).

Every photo named anywhere in collection.json (a "photo" or a "photos" list, in rooms, spots, exhibits or the
resident) is looked up in --source by file name without extension (or in admin-uploads/, where the admin page keeps
the photos it was given), converted to sRGB JPEG in three sizes (assets/louvre/<name>-s.jpg for the cover's photo
wall, -m.jpg for cards and slides, -l.jpg for the viewer), and its size is written back into collection.json's
"photos" so the page can lay out frames before the images load. Each photo's tone (its average colour, made a little
richer) goes into "tones": the page tints its light with the photos on screen.

serve.py imports web_copies(), measure() and tone() from here to do the same for one photo from the admin page.
"""
from pathlib import Path
import argparse
import colorsys
import json
import struct
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'assets' / 'louvre'
UPLOADS = ROOT / 'admin-uploads'
DATA = ROOT / 'collection.json'
SRGB = '/System/Library/ColorSync/Profiles/sRGB Profile.icc'
# t: the cover's drifting wall, where a photo is shown about 200px wide (67 of them load at once, so they must be small)
SIZES = {'t': (360, 62), 's': (820, 64), 'm': (900, 70), 'l': (1600, 68)}  # long edge, JPEG quality
PHOTO_TYPES = {'.jpg', '.jpeg', '.png', '.heic', '.webp'}


def web_copies(src, name, force=False):
    """Write the web sizes of one photo."""
    OUT.mkdir(parents=True, exist_ok=True)
    for size, (edge, quality) in SIZES.items():
        out = OUT / f'{name.lower()}-{size}.jpg'
        if force or not out.exists():
            subprocess.run(['sips', '-Z', str(edge), '-m', SRGB, '-s', 'format', 'jpeg', '-s', 'formatOptions', str(quality),
                            str(src), '--out', str(out)], check=True, capture_output=True)


def measure(name):
    """The width and height of a photo's middle-sized copy."""
    info = subprocess.run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', str(OUT / f'{name.lower()}-m.jpg')],
                          check=True, capture_output=True, text=True).stdout.split()
    return [int(info[info.index('pixelWidth:') + 1]), int(info[info.index('pixelHeight:') + 1])]


def tone(name):
    """The photo's average colour, as a dark, gently saturated hex for the page's light."""
    with tempfile.TemporaryDirectory() as tmp:
        bmp = Path(tmp) / 'tone.bmp'
        subprocess.run(['sips', '-z', '8', '8', '-s', 'format', 'bmp', str(OUT / f'{name.lower()}-s.jpg'), '--out', str(bmp)],
                       check=True, capture_output=True)
        raw = bmp.read_bytes()
    start, width, height, bits = struct.unpack_from('<I', raw, 10)[0], *struct.unpack_from('<iiHH', raw, 18)[:2], struct.unpack_from('<H', raw, 28)[0]
    step, row = bits // 8, (bits // 8 * width + 3) & ~3
    pixels = [raw[start + y * row + x * step:start + y * row + x * step + 3] for y in range(abs(height)) for x in range(width)]
    b, g, r = (sum(p[i] for p in pixels) / len(pixels) / 255 for i in range(3))
    h, l, sat = colorsys.rgb_to_hls(r, g, b)
    r, g, b = colorsys.hls_to_rgb(h, 0.42, min(0.75, sat * 1.6 + 0.12))
    return '#' + ''.join(f'{round(v * 255):02x}' for v in (r, g, b))


def save(data):
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')


def photo_names(data):
    names = []

    def collect(node):
        if isinstance(node, dict):
            for key, value in node.items():
                if key == 'photos' and node is data:
                    continue  # the size table this script writes
                if key == 'photo':
                    names.append(value)
                elif key == 'photos':
                    for item in value:  # a list of names, or of {photo, tag} items
                        names.append(item) if isinstance(item, str) else collect(item)
                else:
                    collect(value)
        elif isinstance(node, list):
            for value in node:
                collect(value)

    collect(data)
    return list(dict.fromkeys(names))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=Path('/Volumes/photo/web服务相关/饭饭卢浮宫'))
    parser.add_argument('--force', action='store_true', help='Convert again even when the web copies exist.')
    args = parser.parse_args()

    data = json.loads(DATA.read_text())
    names = photo_names(data)
    sources = {}
    for folder in (UPLOADS, args.source):
        if folder.is_dir():
            sources.update({p.stem: p for p in folder.iterdir() if p.suffix.lower() in PHOTO_TYPES})
    missing = []
    for name in names:
        if name in sources:
            web_copies(sources[name], name, args.force)
        elif not (OUT / f'{name.lower()}-m.jpg').exists():
            missing.append(name)
    names = [n for n in names if n not in missing]
    data['photos'] = {name: measure(name) for name in names}
    data['tones'] = {name: tone(name) for name in names}
    save(data)
    unused = sorted(set(sources) - set(names))
    print(f'{len(names)} photos ready in {OUT.relative_to(ROOT)}'
          + (f'; not found: {", ".join(missing)}' if missing else '')
          + (f'; not on the page: {", ".join(unused)}' if unused else ''))


if __name__ == '__main__':
    main()
