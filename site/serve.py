"""Serve the local personal-site preview with direct URL support.

/admin is the collection's arranging page (admin.html) and /admin/games the games page's (admin-games.html). Only this
local server has them: they save the collection's order, sizes and words, and the games' banner, rows and order, into
collection.json, and turn a photo given into the page's web copies. None of it is part of the built site.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import argparse
import json
import re
import threading

import import_collection as photos

ROOT = Path(__file__).resolve().parent
LOCK = threading.Lock()
MAX_UPLOAD = 80 * 1024 * 1024
FIELDS = {'title', 'from', 'note', 'kind', 'photos', 'size', 'side'}


class Handler(SimpleHTTPRequestHandler):
    def route(self):
        path = urlsplit(self.path).path
        if path in {'/admin', '/admin/'}:
            self.path = '/admin.html'
        elif path in {'/admin/games', '/admin/games/'}:
            self.path = '/admin-games.html'
        elif path == '/' or path.split('/')[1] in {'home', 'poetry', 'article', 'project', 'photos'}:
            self.path = '/index.html'

    def do_GET(self):
        self.route()
        super().do_GET()

    def do_HEAD(self):
        self.route()
        super().do_HEAD()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    # ---- the admin page's two calls ----
    def reply(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def trusted(self):
        """Only the admin page itself: it sends X-Admin (which a page on another site cannot without permission this
        server never gives), and any Origin it sends is this server's."""
        origin = self.headers.get('Origin')
        host = self.headers.get('Host', '')
        return self.headers.get('X-Admin') == '1' and (origin is None or origin in {f'http://{host}', f'https://{host}'})

    def do_POST(self):
        url = urlsplit(self.path)
        if url.path not in {'/admin/api/collection', '/admin/api/photo', '/admin/api/games'}:
            return self.reply(404, {'error': 'not found'})
        if not self.trusted():
            return self.reply(403, {'error': 'forbidden'})
        length = int(self.headers.get('Content-Length') or 0)
        if not 0 < length <= MAX_UPLOAD:
            return self.reply(413, {'error': 'empty or too large'})
        body = self.rfile.read(length)
        try:
            with LOCK:
                if url.path == '/admin/api/collection':
                    return self.reply(200, save_items(json.loads(body)))
                if url.path == '/admin/api/games':
                    return self.reply(200, save_games(json.loads(body)))
                return self.reply(200, add_photo(parse_qs(url.query).get('name', ['photo'])[0], body))
        except (ValueError, KeyError, TypeError) as error:
            return self.reply(400, {'error': str(error)})
        except Exception as error:  # a photo sips cannot read, say
            return self.reply(500, {'error': str(error)})


def save_items(items):
    """Replace the collection's pieces (their order, sizes, sides, words and photos) and keep everything else."""
    if not isinstance(items, list) or not all(isinstance(i, dict) and isinstance(i.get('photos'), list) and i['photos'] for i in items):
        raise ValueError('items must be a list of pieces, each with photos')
    data = json.loads(photos.DATA.read_text())
    known = set(data.get('photos', {}))
    clean = []
    for item in items:
        piece = {k: v for k, v in item.items() if k in FIELDS and v not in ('', None)}
        if not all(isinstance(p, str) and p in known for p in piece['photos']):
            raise ValueError(f'unknown photo in {piece.get("title", "a piece")}')
        if piece.get('size') == 's':
            piece.pop('size')  # 小 is the default
        if piece.get('side') != 'right':
            piece.pop('side', None)
        clean.append(piece)
    data['collection']['items'] = clean
    photos.save(data)
    return {'ok': True, 'count': len(clean)}


def save_games(body):
    """Replace the games' banner, rows and the full wall's order; each game's own words stay as they are."""
    if not isinstance(body, dict):
        raise ValueError('expected {hero, rails, order}')
    data = json.loads(photos.DATA.read_text())
    games = data['games']
    by_id = {g['id']: g for g in games['items']}

    def ids(xs, where):
        if not isinstance(xs, list) or not all(isinstance(x, str) and x in by_id for x in xs):
            raise ValueError(f'unknown game in {where}')
        return xs
    order = ids(body.get('order') or [], 'the order')
    if sorted(order) != sorted(by_id):
        raise ValueError('the order must have every game once')
    rails = []
    for r in body.get('rails') or []:
        if not isinstance(r, dict) or not str(r.get('title', '')).strip():
            raise ValueError('every row needs a name')
        rail = {'title': str(r['title']).strip(), 'en': str(r.get('en', '')).strip()}
        if r.get('top'):
            rail.update(top=True, home=True)
        elif r.get('home'):
            rail['home'] = True
        if r.get('quick') is not None:
            rail['quick'] = max(5, int(r['quick']))
        else:
            rail['ids'] = list(dict.fromkeys(ids(r.get('ids') or [], rail['title'])))
        rails.append(rail)
    games['items'] = [by_id[i] for i in order]
    games['hero'] = list(dict.fromkeys(ids(body.get('hero') or [], 'the banner')))
    games['rails'] = rails
    photos.save(data)
    return {'ok': True, 'rails': len(rails)}


def add_photo(filename, body):
    """Keep the photo in admin-uploads/, make its web copies, and note its size and tone. Returns its name."""
    stem = re.sub(r'[^A-Za-z0-9_-]+', '-', Path(filename).stem).strip('-')[:40] or 'photo'
    suffix = Path(filename).suffix.lower()
    if suffix not in photos.PHOTO_TYPES:
        raise ValueError('not a photo (jpg, png, heic or webp)')
    data = json.loads(photos.DATA.read_text())
    taken = {n.lower() for n in data.get('photos', {})}
    name, k = stem, 2
    while name.lower() in taken or (photos.OUT / f'{name.lower()}-m.jpg').exists():
        name, k = f'{stem}-{k}', k + 1
    photos.UPLOADS.mkdir(exist_ok=True)
    original = photos.UPLOADS / f'{name}{suffix}'
    original.write_bytes(body)
    photos.web_copies(original, name, force=True)
    size, tone = photos.measure(name), photos.tone(name)
    data.setdefault('photos', {})[name] = size
    data.setdefault('tones', {})[name] = tone
    photos.save(data)
    return {'name': name, 'size': size, 'tone': tone}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=4173)
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(ROOT)))
    print(f'Local: http://localhost:{args.port}  ·  admin: http://localhost:{args.port}/admin and /admin/games', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
