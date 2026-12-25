"""Serve the local personal-site preview with direct URL support.

/admin is the collection's arranging page (admin.html) and /admin/games the games page's (admin-games.html). Only this
local server has them: they save the collection's order, sizes and words, and the games' banner, rows and order, into
collection.json, and turn a photo given into the page's web copies. The site's developer mode (dev.js, on localhost
only) saves through /admin/api/text (any words in content.json or collection.json) and /admin/api/collection, and
arranges the 留言板's notes through /admin/api/notes: the live site's, on the NAS, or this server's own. None of it is
part of the built site.

/api/board... is the living-room board (board/board_server.py, which runs on the NAS beside the site). Here it reads
the real board through Home Assistant but only pretends to send, unless started with --board-live.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import argparse
import datetime
import json
import os
import re
import sys
import threading
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import import_collection as photos

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / 'board'))
import board_server  # noqa: E402

BOARD = None  # set in main
LIVE = os.environ.get('NOTES_LIVE', 'http://192.168.1.19:1737')  # the live site, in the house
LIVE_PIN = ''  # its PIN, only when it could be read


def live_pin():
    """The live board's PIN (its board.env on the NAS), into memory only. Tried again while there is none, so allowing
    this process to read the share, or mounting it, is enough. Gives why not when it can't be read."""
    global LIVE_PIN
    if not LIVE_PIN:
        try:
            lines = Path('/Volumes/docker/myapp/yifanovo_web/board.env').read_text().splitlines()
            LIVE_PIN = next((l.split('=', 1)[1].strip() for l in lines if l.startswith('BOARD_PIN=')), '')
        except OSError as error:
            return error.strerror or 'unreadable'
    return '' if LIVE_PIN else 'no BOARD_PIN in it'
LOCK = threading.Lock()
MAX_UPLOAD = 80 * 1024 * 1024
FIELDS = {'title', 'from', 'note', 'kind', 'photos', 'size', 'side', 'crop', 'cycle', 'focus'}


class Handler(SimpleHTTPRequestHandler):
    def route(self):
        path = urlsplit(self.path).path
        if path in {'/admin', '/admin/'}:
            self.path = '/admin.html'
        elif path in {'/admin/games', '/admin/games/'}:
            self.path = '/admin-games.html'
        elif path == '/' or path.split('/')[1] in {'home', 'poetry', 'article', 'project', 'photos'}:
            self.path = '/index.html'

    def board(self, method):
        length = int(self.headers.get('Content-Length') or 0)
        if length > board_server.MAX_BODY:
            return self.reply(413, {'error': 'too large'})
        body = self.rfile.read(length) if length else b''
        status, data = board_server.respond(BOARD, method, urlsplit(self.path).path, self.headers, body, self.client_address[0])
        self.reply(status, data)

    def do_GET(self):
        if urlsplit(self.path).path.startswith('/api/board'):
            return self.board('GET')
        if urlsplit(self.path).path == '/admin/api/notes':
            q = {k: v[0] for k, v in parse_qs(urlsplit(self.path).query).items()}
            before = q.get('before', '')
            if before and not before.isdigit():
                return self.reply(400, {'error': 'before'})
            if q.get('from') == 'live':
                if not live_pin():
                    return self.reply(*live_notes('/list', {'pin': LIVE_PIN, 'before': int(before) if before else None}))
                return self.reply(*live_notes(f'/{before}' if before else ''))
            return self.reply(200, BOARD.notes.view(int(before) if before else None, own=True))
        page = re.fullmatch(r'/admin/api/notes/page/(\d{1,3})', urlsplit(self.path).path)
        if page:  # a photo of the paper book, to check a copied note against; only ever on this computer
            photo = ROOT.parent / 'board' / '.local-notes-pages' / f'{int(page[1])}.jpg'
            if not photo.is_file():
                return self.reply(404, {'error': 'not found'})
            return self.reply(200, photo.read_bytes(), 'image/jpeg')
        self.route()
        super().do_GET()

    def do_HEAD(self):
        self.route()
        super().do_HEAD()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    # ---- the admin page's two calls ----
    def reply(self, status, body, kind='application/json; charset=utf-8'):
        data = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', kind)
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
        if url.path.startswith('/api/board'):
            return self.board('POST')
        if url.path not in {'/admin/api/collection', '/admin/api/photo', '/admin/api/games', '/admin/api/text', '/admin/api/pile', '/admin/api/notes'}:
            return self.reply(404, {'error': 'not found'})
        if not self.trusted():
            return self.reply(403, {'error': 'forbidden'})
        length = int(self.headers.get('Content-Length') or 0)
        if not 0 < length <= MAX_UPLOAD:
            return self.reply(413, {'error': 'empty or too large'})
        body = self.rfile.read(length)
        try:
            if url.path == '/admin/api/notes':
                data = json.loads(body)
                act = data.get('act')
                if act not in {'remove', 'edit', 'move'}:
                    raise ValueError('act')
                if data.get('from') != 'live':
                    return self.reply(*board_server.keep_notes(BOARD.notes, act, data))
                why = live_pin()
                if why:
                    return self.reply(502, {'error': 'no pin', 'why': why})
                return self.reply(*live_notes(f'/{act}', {**{k: v for k, v in data.items() if k not in {'act', 'from'}}, 'pin': LIVE_PIN}))
            with LOCK:
                if url.path == '/admin/api/collection':
                    return self.reply(200, save_items(json.loads(body)))
                if url.path == '/admin/api/pile':
                    return self.reply(200, save_pile(json.loads(body)))
                if url.path == '/admin/api/games':
                    return self.reply(200, save_games(json.loads(body)))
                if url.path == '/admin/api/text':
                    return self.reply(200, save_text(json.loads(body)))
                return self.reply(200, add_photo(parse_qs(url.query).get('name', ['photo'])[0], body))
        except (ValueError, KeyError, TypeError) as error:
            return self.reply(400, {'error': str(error)})
        except Exception as error:  # a photo sips cannot read, say
            return self.reply(500, {'error': str(error)})


def live_notes(path, body=None):
    """The live 留言板, asked in the house: (status, json). 502 when it is not there (or the site still has none)."""
    req = Request(f'{LIVE}/api/board/notes{path}', data=None if body is None else json.dumps(body).encode(),
                  headers={'Content-Type': 'application/json', 'X-Board': '1'})
    try:
        with urlopen(req, timeout=6) as res:
            return res.status, json.loads(res.read())
    except HTTPError as error:
        try:
            return (502 if body is None else error.code), json.loads(error.read())
        except ValueError:
            pass
    except (OSError, ValueError):
        pass
    return 502, {'error': 'not connected'}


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
        for flag in ('crop', 'cycle'):  # only "false" is kept: cropping a little and cycling are the defaults
            if piece.get(flag) is not False:
                piece.pop(flag, None)
        if 'focus' in piece and not re.fullmatch(r'\d{1,3}% \d{1,3}%', str(piece['focus'])):
            raise ValueError(f'bad focus in {piece.get("title", "a piece")}')
        clean.append(piece)
    if clean != data['collection'].get('items'):
        data['collection']['updated'] = datetime.date.today().isoformat()  # shown as 最近更新 by the title
    data['collection']['items'] = clean
    photos.save(data)
    return {'ok': True, 'count': len(clean)}


def save_games(body):
    """Replace the games' banner, rows and the full wall's order, and (when sent) how hard each game is (levels,
    {id: 1|2|3}), how long it takes (times, {id: [from, to]} in minutes), its names (names, {id: [name, en]}), its tags (styles, {id: [words]}) and its five scores
    (stats, {id: {axis: 1-5}}).
    Each game's own words stay as they are."""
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
    levels = body.get('levels')
    if levels is not None:
        if not isinstance(levels, dict) or not all(i in by_id and type(v) is int and 1 <= v <= 3 for i, v in levels.items()):
            raise ValueError('a level is 1, 2 or 3, for a game there is')
        for i, v in levels.items():
            by_id[i]['level'] = v
    times = body.get('times')
    if times is not None:
        ok = lambda t: isinstance(t, list) and len(t) == 2 and all(type(n) is int and 1 <= n <= 600 for n in t) and t[0] <= t[1]
        if not isinstance(times, dict) or not all(i in by_id and ok(t) for i, t in times.items()):
            raise ValueError('a time is [from, to] in minutes, from no more than to')
        for i, t in times.items():
            by_id[i]['time'] = t
    names = body.get('names')
    if names is not None:
        ok = lambda n: isinstance(n, list) and len(n) == 2 and all(isinstance(w, str) for w in n) and 1 <= len(n[0].strip()) <= 24 and len(n[1].strip()) <= 48
        if not isinstance(names, dict) or not all(i in by_id and ok(n) for i, n in names.items()):
            raise ValueError('a game needs a name (up to 24 characters); its English name is up to 48')
        for i, (cn, en) in names.items():
            by_id[i]['name'] = cn.strip()
            by_id[i]['en'] = en.strip()
    styles = body.get('styles')
    if styles is not None:
        ok = lambda t: isinstance(t, list) and 1 <= len(t) <= 4 and all(isinstance(w, str) and 1 <= len(w.strip()) <= 8 for w in t)
        if not isinstance(styles, dict) or not all(i in by_id and ok(t) for i, t in styles.items()):
            raise ValueError('a game has one to four tags, each up to eight characters')
        for i, t in styles.items():
            by_id[i]['style'] = [w.strip() for w in t]
    stats = body.get('stats')
    if stats is not None:
        axes = [a[0] for a in games.get('axes') or []] or ['easy', 'brain', 'fun', 'depth', 'talk']
        ok = lambda st: isinstance(st, dict) and set(st) == set(axes) and all(type(v) is int and 1 <= v <= 5 for v in st.values())
        if not isinstance(stats, dict) or not all(i in by_id and ok(st) for i, st in stats.items()):
            raise ValueError('each score is 1 to 5, one for every axis')
        for i, st in stats.items():
            by_id[i]['stats'] = {a: st[a] for a in axes}
    games['items'] = [by_id[i] for i in order]
    games['hero'] = list(dict.fromkeys(ids(body.get('hero') or [], 'the banner')))
    games['rails'] = rails
    photos.save(data)
    return {'ok': True, 'rails': len(rails)}


TEXT_FILES = {'content': ROOT / 'content.json', 'collection': photos.DATA}


def save_pile(body):
    """The three photos lying beside the collection's title (developer mode: click one of them to change it)."""
    pile = body.get('pile') if isinstance(body, dict) else None
    data = json.loads(photos.DATA.read_text())
    known = {p for item in data['collection']['items'] for p in item['photos']}
    if not isinstance(pile, list) or not 1 <= len(pile) <= 3 or not all(isinstance(p, str) and p in known for p in pile):
        raise ValueError('expected {pile: [up to three photos of the collection]}')
    data['collection']['pile'] = pile
    data['collection']['updated'] = datetime.date.today().isoformat()
    photos.save(data)
    return {'pile': pile, 'updated': data['collection']['updated']}


def save_text(body):
    """Change words in content.json or collection.json, as the developer mode sends them: each edit names its file,
    the path to a string, the words it had (so a change made meanwhile elsewhere is not overwritten) and the new ones.
    All edits go in, or none."""
    edits = body.get('edits') if isinstance(body, dict) else None
    if not isinstance(edits, list) or not edits or len(edits) > 50:
        raise ValueError('expected {edits: [{file, path, old, value}]}')
    files = {}
    for edit in edits:
        name, path = edit.get('file'), edit.get('path')
        old, value = edit.get('old'), edit.get('value')
        if name not in TEXT_FILES or not isinstance(path, list) or not path:
            raise ValueError('unknown file or path')
        if not isinstance(old, str) or not isinstance(value, str) or len(value) > 4000:
            raise ValueError('the words must be text')
        data = files.setdefault(name, json.loads(TEXT_FILES[name].read_text()))
        node = data
        for key in path[:-1]:
            node = node[key] if isinstance(key, (str, int)) and not isinstance(key, bool) else None
        last = path[-1]
        if node is None or isinstance(last, bool) or not isinstance(last, (str, int)) or node[last] != old:
            raise ValueError('these words have changed since the page was loaded: reload it')
        node[last] = value
    for name, data in files.items():
        TEXT_FILES[name].write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    return {'ok': True, 'count': len(edits)}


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
    parser.add_argument('--board-live', action='store_true', help='really send to the living-room board')
    args = parser.parse_args()
    # The HA token is read where ha.sh reads it (the NAS key file), only into memory; without it the board reads blank.
    try:
        token = Path('/Volumes/document/backup key.txt').read_text().splitlines()[1].strip()
    except (OSError, IndexError):  # share not mounted, or this process may not read it (macOS privacy)
        token = ''
    # The same PIN as the live board (its board.env on the NAS), so there is one to remember; 2468 without the share.
    LIVE_PIN = os.environ.get('BOARD_PIN', '')
    no_pin, pin = live_pin(), LIVE_PIN
    pin_from = f'2468 (board.env: {no_pin})' if no_pin else 'the one in board.env'
    BOARD = board_server.Board('http://192.168.1.19:8123', token, '0d67dc5030e27a55228be364cd87cfed',
                               pin or '2468', ROOT.parent / 'board' / '.local-game.json',
                               dry=not args.board_live, pets_path=ROOT.parent / 'board' / '.local-pets.json',
                               notes_path=os.environ.get('BOARD_NOTES') or ROOT.parent / 'board' / '.local-notes.json')
    ThreadingHTTPServer.request_queue_size = 128  # a page asks for many photos at once; the default 5 drops some
    server = ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(ROOT)))
    print(f'Local: http://localhost:{args.port}  ·  admin: http://localhost:{args.port}/admin and /admin/games', flush=True)
    print(f'Board: {"LIVE, sends to the living room" if not BOARD.dry else "dry (shows what it would send)"}  ·  PIN: {pin_from}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
