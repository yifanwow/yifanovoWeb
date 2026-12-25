"""Export static pages, including directly accessible article/poem URLs."""
from pathlib import Path
import hashlib
import json
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'dist'
# Start from empty, so a file taken out of the site is not left behind in the export (and then published).
shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir()
# Files kept for the local preview only: the export drops them, and the page's links to them. Empty since 2026-12-12:
# the 影音 slide's clip, music and still (cut from a commercial film) are published, as the site's owner decided.
# They stay out of git (.gitignore), so the public repository does not carry them.
PRIVATE = set()
FILES = ['index.html', 'style.css', 'poetry.css', 'home.css', 'project.css', 'collection.css', 'app.js', 'poetry.js', 'home.js', 'project.js', 'collection.js', 'board.js', 'board.css', 'games.js', 'games.css', 'guestbook.js', 'guestbook.css', 'gallery-pack.js', 'devices3d.js', 'ambient.js', 'space.js', 'apartment.js', 'home-art.js', 'viewport.js', 'vh.js', 'devices.js', 'content.json', 'collection.json']
for name in FILES:
    shutil.copy2(ROOT / name, OUT / name)
shutil.copytree(ROOT / 'assets', OUT / 'assets', dirs_exist_ok=True)
shutil.copytree(ROOT / 'vendor', OUT / 'vendor', dirs_exist_ok=True)
for name in PRIVATE:
    (OUT / name.lstrip('/')).unlink(missing_ok=True)
public = json.loads((OUT / 'collection.json').read_text())
def strip(node):
    if isinstance(node, dict):
        for key in [k for k, v in node.items() if isinstance(v, str) and v in PRIVATE]:
            del node[key]
        for v in node.values():
            strip(v)
    elif isinstance(node, list):
        for v in node:
            strip(v)
strip(public)
(OUT / 'collection.json').write_text(json.dumps(public, ensure_ascii=False, indent=1) + '\n')

# Cloudflare gives scripts and styles a 4-hour browser cache whatever nginx says, so every release gets its own
# URLs: the page's links and every module import carry ?v=<hash of the sources>. One version for all files keeps
# each module a single instance (every importer asks for the same URL).
VERSION = hashlib.sha256(b''.join((ROOT / name).read_bytes() for name in FILES)).hexdigest()[:10]
IMPORT = re.compile(r"(from\s+['\"])(\./[^'\"?]+\.js)(['\"])")
DYNAMIC = re.compile(r"(import\(\s*['\"])(\./[^'\"?]+\.js)(['\"]\s*\))")   # import('./x.js'), loaded later
for js in OUT.glob('*.js'):
    js.write_text(DYNAMIC.sub(lambda m: f'{m[1]}{m[2]}?v={VERSION}{m[3]}', IMPORT.sub(lambda m: f'{m[1]}{m[2]}?v={VERSION}{m[3]}', js.read_text())))
LINK = re.compile(r'((?:href|src)="/[\w-]+\.(?:css|js))"')
(OUT / 'index.html').write_text(LINK.sub(lambda m: f'{m[1]}?v={VERSION}"', (OUT / 'index.html').read_text()))

data = json.loads((ROOT / 'content.json').read_text())
routes = ['home', 'home/collection', 'home/games', 'home/guestbook', 'poetry', 'article', 'project', 'photos']
routes += ['poetry/' + p['id'] for p in data['poems']]
routes += ['article/' + p['id'] for p in data['articles']]
# What search engines and shared links see before any script runs: each 家居 page its own short title (a shared card
# shows little more than its name) and a description with its other name, 西雅图卢浮宫, so a search for that
# finds it too (a card shows only about the first thirty characters); its address, a square picture for the card (艾斯, from
# img_3476), and on /home what the place is (schema.org). The page's script replaces the few lines in <main> as soon as it runs.
SITE = 'https://yifanovo.com'
col = json.loads((ROOT / 'collection.json').read_text())
NAME, ALIAS, EN = col['name'], col.get('alias', ''), col['en']
other = ALIAS or NAME
# A count in a sentence is a round one: 30 → 30 多, 38 → 近 40.
about = lambda n: f'近 {-(-n // 10) * 10} ' if n % 10 > 5 else f'{n // 10 * 10} 多' if n > 10 else f'{n} '
pieces = sum(item.get('kind') != 'home' for item in col['collection']['items'])  # the photos of the house are not pieces
games = len(col.get('games', {}).get('items', []))
SHARE = f'{SITE}/assets/share-home.jpg'
maps = next((h for _, h in col['cover']['actions'] if 'maps' in h), '')
# the owner's own words
home_desc = f'{NAME}，在这里你可以遇到一只小买米。我们一起逃离现实的烦恼，创造幸福的回忆，邀请预约制度开放中。又名反卷中心（{other}）。'
META = {
    'home': (f'{NAME} · {EN}', home_desc),
    'home/collection': (f'收藏 · {NAME}', f'{other}的收藏架：{about(pieces)}件手办、玩偶和小物件。慢慢逛，点开能看大图和它们的来处。'),
    'home/games': (f'桌游 · {NAME}', f'今晚玩什么？{other}的桌游柜里有 {about(games)}盒，先抽一张再说。每一盒都写了怎么玩、几个人、要多久、烧不烧脑。'),
    'home/guestbook': (f'留言板 · {NAME}', f'{other}的留言板。路过的话，留句话吧，不用登录，署名随意。'),
}
esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
base = (OUT / 'index.html').read_text()
def page_for(route):
    if route not in META:
        return base
    title, desc = META[route]
    url = f'{SITE}/{route}'
    head = (f'<title>{esc(title)}</title>\n    <link rel="canonical" href="{url}">\n'
            f'    <meta property="og:type" content="website">\n    <meta property="og:site_name" content="叙己 Yifanovo">\n'
            f'    <meta property="og:title" content="{esc(title)}">\n    <meta property="og:description" content="{esc(desc)}">\n'
            f'    <meta property="og:url" content="{url}">\n    <meta property="og:image" content="{SHARE}">\n'
            f'    <meta property="og:image:width" content="640">\n    <meta property="og:image:height" content="640">\n'
            f'    <meta name="twitter:card" content="summary">\n    <link rel="apple-touch-icon" href="/assets/share-home-icon.png">\n'
            f'    <meta name="keywords" content="{esc(NAME)},{esc(ALIAS)},{esc(EN)},反卷中心,西雅图,Seattle,私人收藏,手办,桌游">')
    if route == 'home':
        place = {'@context': 'https://schema.org', '@type': 'TouristAttraction', 'name': NAME,
                 'alternateName': [x for x in (ALIAS, EN, 'Seattle Louvre', '反卷中心') if x], 'description': desc, 'url': url,
                 'image': SHARE,
                 'address': {'@type': 'PostalAddress', 'addressLocality': 'Seattle', 'addressRegion': 'WA', 'addressCountry': 'US'}}
        if maps:
            place['sameAs'] = [maps]
            place['hasMap'] = maps
        head += '\n    <script type="application/ld+json">' + json.dumps(place, ensure_ascii=False).replace('</', '<\\/') + '</script>'
    html = base.replace('<title>叙己 Yifanovo</title>', head, 1)
    html = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', html, count=1)
    pre = (f'<div class="loading prerender"><h1>{esc(NAME)}</h1><p>{esc(ALIAS)} · {esc(EN)}</p><p>{esc(desc)}</p>'
           f'<p><a href="/home">{esc(NAME)}</a> · <a href="/home/collection">收藏</a> · <a href="/home/games">桌游</a> · <a href="/home/guestbook">留言板</a></p></div>')
    # apps that read no og: tags take the first large picture in the page for the card
    html = html.replace('<body>', f'<body>\n    <img class="share-cover" src="/assets/share-home.jpg" width="640" height="640" alt="" aria-hidden="true" fetchpriority="low" style="position:absolute;left:-9999px;top:0">', 1)
    return html.replace('<p class="loading">正在翻开这一页…</p>', pre, 1)
assert '<title>叙己 Yifanovo</title>' in base and '<p class="loading">正在翻开这一页…</p>' in base
for route in routes:
    page = OUT / route / 'index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(page_for(route))
shutil.copy2(OUT / 'index.html', OUT / '404.html')

# robots.txt and sitemap.xml: every page, the 家居 ones first; the admin pages and the board's API left out
(OUT / 'robots.txt').write_text(f'User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: {SITE}/sitemap.xml\n')
from datetime import date
today = date.today().isoformat()
urls = [('', '1.0'), ('home', '0.9'), ('home/collection', '0.8'), ('home/games', '0.8'), ('home/guestbook', '0.6')] + [(r, '0.5') for r in routes if r not in META]
(OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{SITE}/{r}</loc><lastmod>{today}</lastmod><priority>{p}</priority></url>\n' for r, p in urls) + '</urlset>\n')
print(f'Exported homepage and {len(routes)} routes to {OUT} (version {VERSION})')

# Characters added since the font was last cut are drawn in some other font (on Windows, an ugly one). build_font.py
# leaves a list of what it has.
text = ''.join((ROOT / name).read_text() for name in FILES) + Path(__file__).read_text()
lost = ''.join(sorted({c for c in text if '\u3400' <= c <= '\u9fff'} - set((ROOT / 'assets/fonts/characters.txt').read_text())))
if lost:
    print(f'NOT IN THE FONT, run build_font.py: {lost}', file=sys.stderr)
