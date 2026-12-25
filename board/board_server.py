"""The living-room board (a Vestaboard Note, 3 rows x 15) for yifanovo.com: what it shows now, and sending to it.

The 家居 page shows the board live; /home/board writes on it and keeps a game's scores. The page lays the 3x15 grid
out itself (so its preview is exactly what is sent); this server only checks the PIN and the grid, hands it to Home
Assistant (vestaboard.message with rawCharacters), and keeps the current game so every phone sees the same scores.
The Home Assistant token stays here: the browser never sees it.

  GET  /api/board        {"rows": 3x15 codes, "at": when it last changed}           public
  GET  /api/board/game   {"players": [{"name", "score"}], "winners": [i], "seps": [c, c, c], "game", "title", "scored", "at"}  public (the board shows it anyway)
  POST /api/board/pin    {"pin"}                          -> {"ok": true} or 403
  POST /api/board/send   {"pin", "rows", "game"?}         -> {"ok": true, "rows"}   rows go to the board; game is kept
  GET  /api/board/pets   {"total", "today", "days": {"YYYY-MM-DD": n}}   how many times 买米 has been petted, by everyone
  POST /api/board/pets   {"n": 1-30}                      -> the same, after adding n (the 家居 page sends taps in batches)
  GET  /api/board/notes  {"notes": [{"id", "text", "name", "at"}], "total", "more"}   留言板, newest first; /notes/<id>: those before it
  POST /api/board/notes  {"text", "name"?}                -> {"note"}   anyone may leave one, no login; the date is the server's
  POST /api/board/notes/remove   {"pin", "id", "undo"?}   -> {"ok": true}   takes one off the page (it stays in the file)
  POST /api/board/notes/edit     {"pin", "id", "text", "name"}        -> {"note"}   (the visitor's own words stay in the file, "was")
  POST /api/board/notes/move     {"pin", "id", "above" or "below": id}  -> {"ok": true}   puts it next to another one
  POST /api/board/notes/list     {"pin", "before"?}       -> as GET, with what only the owner sees: "check", "page", "left"

Runs on the NAS beside the site (nginx sends /api/board to it), configured by environment:
  HA_URL (http://192.168.1.19:8123)  HA_TOKEN or HA_TOKEN_FILE  BOARD_DEVICE (HA device id)  BOARD_PIN
  BOARD_SENSOR (sensor.vestaboard_message)  BOARD_STATE (where the game is kept)  BOARD_DRY=1 (never send)
  BOARD_ORIGINS (sites allowed to send, comma separated: yifanovo.com,www.yifanovo.com,192.168.1.19:1737)
The local preview (site/serve.py) uses the same code, dry by default: it shows what would be sent, and does not send.
"""
from __future__ import annotations

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import argparse
import hmac
import json
import os
import re
import threading
import time
import unicodedata

ROWS, COLS = 3, 15
# Codes the Note can show: blank, A-Z, digits, the punctuation it has, its heart (62) and the colour tiles (63-71).
VALID = {0, *range(1, 43), 44, 46, 47, 48, 49, 50, 52, 53, 54, 55, 56, 59, 60, *range(62, 72)}
MAX_BODY = 16 * 1024
MAX_PLAYERS = 8
FAIL_LIMIT, FAIL_WINDOW = 8, 15 * 60  # wrong PINs from one address before it has to wait
FAIL_ALL = 40  # and from everyone together (addresses can be made up): then sending waits for everyone
PET_BATCH = 30  # taps one request may add
PET_LIMIT, PET_WINDOW = 300, 60  # taps from one address in a minute: more is someone's script, not a hand

NOTE_LEN, NAME_LEN, NOTE_LINES, NOTE_PAGE = 300, 20, 12, 30
NOTE_LIMIT, NOTE_WINDOW = 12, 10 * 60  # notes from one address in ten minutes (guests here share one address)
NOTE_ALL, NOTE_ALL_WINDOW = 60, 60 * 60  # and from everyone in an hour, whatever addresses they claim
NOTE_MAX = 10000  # kept in all, so nobody can fill the disk
OWN_LEN, OWN_NAME, OWN_LINES = 2000, 40, 60  # the owner may keep longer ones: those copied from the paper book at home


PAPER_DATE = re.compile(r'20\d\d(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?')


def blank():
    return [[0] * COLS for _ in range(ROWS)]


class Pets:
    """How many times 买米 has been petted on the 家居 page, by everyone: the total and each day's, kept in a file."""

    def __init__(self, path):
        self.path = Path(path)
        self.lock = threading.Lock()
        self.recent = {}
        try:
            data = json.loads(self.path.read_text())
            self.total, self.days = int(data.get('total', 0)), {str(k): int(v) for k, v in data.get('days', {}).items()}
        except (OSError, ValueError, AttributeError):
            self.total, self.days = 0, {}

    def view(self):
        today = time.strftime('%Y-%m-%d')
        return {'total': self.total, 'today': self.days.get(today, 0), 'days': dict(sorted(self.days.items())[-60:])}

    def add(self, n, who):
        """Adds n taps from who; returns how many it took (fewer once that address has tapped too much this minute)."""
        with self.lock:
            now = time.time()
            recent = [(t, k) for t, k in self.recent.get(who, []) if now - t < PET_WINDOW]
            n = max(0, min(n, PET_LIMIT - sum(k for _, k in recent)))
            if len(self.recent) > 5000:  # forget the quiet addresses
                self.recent = {w: v for w, v in self.recent.items() if v and now - v[-1][0] < PET_WINDOW}
            if n:
                self.recent[who] = recent + [(now, n)]
                today = time.strftime('%Y-%m-%d')
                self.total += n
                self.days[today] = self.days.get(today, 0) + n
                self.path.parent.mkdir(parents=True, exist_ok=True)
                tmp = self.path.with_suffix('.tmp')
                tmp.write_text(json.dumps({'total': self.total, 'days': self.days}))
                tmp.replace(self.path)
            return n


MARKS = '[\u0300-\u036f\u0483-\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff]'


def tidy(text, limit, lines=1):
    """Words from a visitor, made safe to show: no control or direction-changing characters, no towers of accents, no
    long gaps. The page still escapes them. Raises ValueError when nothing is left, or too much."""
    if not isinstance(text, str):
        raise ValueError('text')
    text = unicodedata.normalize('NFC', text.replace('\r\n', '\n').encode('utf-8', 'ignore').decode())
    text = ''.join(c for c in text if c == '\n' or c == '\u200d' or unicodedata.category(c) not in {'Cc', 'Cf', 'Co', 'Cn'})
    text = re.sub(f'({MARKS}{{3}}){MARKS}+', r'\1', text)
    rows = re.sub(r'\n{3,}', '\n\n', '\n'.join(r.rstrip() for r in text.split('\n')).strip()).split('\n')
    text = '\n'.join(rows[:lines - 1] + [' '.join(r for r in rows[lines - 1:] if r)]).strip()
    if len(text) > limit:
        raise ValueError('too long')
    return text if any(unicodedata.category(c)[0] in 'LNPS' for c in text) else ''


class Notes:
    """The 留言板: notes left by visitors, kept in a file in the page's order, the bottom one first: a new one goes on top,
    and the owner may move them. No address is written down.
    Those copied from the paper book at home have the date written there as "at" (YYYY, YYYY-MM or YYYY-MM-DD, no time),
    "page" (the book's) and, until the owner has looked, "check": what could not be read for sure."""

    def __init__(self, path):
        self.path = Path(path)
        self.lock = threading.Lock()
        self.recent = []  # (when, who), only in memory
        self.notes = []
        try:
            self.notes = json.loads(self.path.read_text(encoding='utf-8'))['notes']
        except FileNotFoundError:
            pass
        except (ValueError, KeyError, TypeError):  # never write over notes that could not be read
            self.path.replace(self.path.with_name(f'{self.path.stem}.broken-{int(time.time())}.json'))

    def save(self, notes):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_suffix('.tmp')
        tmp.write_text(json.dumps({'notes': notes}, ensure_ascii=False, indent=1), encoding='utf-8')
        tmp.replace(self.path)
        self.notes = notes

    @staticmethod
    def public(note):
        return {k: note[k] for k in ('id', 'text', 'name', 'at')}

    @staticmethod
    def own(note):
        return {k: note[k] for k in ('id', 'text', 'name', 'at', 'check', 'page') if k in note}

    def view(self, before=None, own=False):
        shown = [n for n in self.notes if not n.get('gone')]
        older = shown
        if before is not None:  # those under that note, wherever it has been moved to
            at = next((k for k, n in enumerate(self.notes) if n['id'] == before), 0)
            older = [n for n in self.notes[:at] if not n.get('gone')]
        return {'notes': [(self.own if own else self.public)(n) for n in reversed(older[-NOTE_PAGE:])], 'total': len(shown),
                'more': len(older) > NOTE_PAGE, **({'left': sum('check' in n for n in shown)} if own else {})}

    def add(self, text, name, who):
        """Keeps a note; returns it, or None when this address (or everyone) has left too many for now."""
        with self.lock:
            now = time.time()
            for n in self.notes:  # the same note sent twice (a second tap, a retry): the one already there
                if now - n.get('t', 0) < NOTE_WINDOW and n['text'] == text and n['name'] == name and not n.get('gone'):
                    return self.public(n)
            self.recent = [(t, w) for t, w in self.recent if now - t < NOTE_ALL_WINDOW]
            mine = sum(w == who and now - t < NOTE_WINDOW for t, w in self.recent)
            if mine >= NOTE_LIMIT or len(self.recent) >= NOTE_ALL or len(self.notes) >= NOTE_MAX:
                return None
            note = {'id': max((n['id'] for n in self.notes), default=0) + 1, 'text': text, 'name': name,
                    'at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(now)), 't': int(now)}
            self.save(self.notes + [note])
            self.recent.append((now, who))
            return self.public(note)

    def remove(self, note_id, undo=False):
        with self.lock:
            if not any(n['id'] == note_id for n in self.notes):
                return False
            self.save([{**{k: v for k, v in n.items() if k != 'gone'}, **({} if undo else {'gone': True})} if n['id'] == note_id else n
                       for n in self.notes])
            return True

    def edit(self, note_id, text, name, at=None):
        with self.lock:
            old = next((n for n in self.notes if n['id'] == note_id), None)
            if not old:
                return None
            note = {**{k: v for k, v in old.items() if k != 'check'}, 'text': text, 'name': name}
            if PAPER_DATE.fullmatch(old['at']):  # from the paper book: a misread date can be put right too
                note['at'] = at or old['at']
            elif (text, name) != (old['text'], old['name']):
                note['was'] = old.get('was') or {'text': old['text'], 'name': old['name']}
            self.save([note if n is old else n for n in self.notes])
            return self.own(note)

    def move(self, note_id, above=None, below=None):
        """Puts a note right above (or below) another on the page."""
        with self.lock:
            note = next((n for n in self.notes if n['id'] == note_id), None)
            rest = [n for n in self.notes if n is not note]
            to = next((k for k, n in enumerate(rest) if n['id'] == (below if above is None else above)), None)
            if not note or to is None:
                return False
            to += above is not None
            self.save(rest[:to] + [note] + rest[to:])
            return True


def keep_notes(notes, act, data):
    """One of the owner's changes to the notes (the caller has checked who asks): (status, json body)."""
    missing = (404, {'error': 'no such note'})
    if act == 'list':
        before = data.get('before')
        return 200, notes.view(before if type(before) is int else None, own=True)
    if act == 'remove':
        return (200, {'ok': True}) if notes.remove(data.get('id'), data.get('undo') is True) else missing
    if act == 'move':
        return (200, {'ok': True}) if notes.move(data.get('id'), data.get('above'), data.get('below')) else missing
    try:
        text, name = tidy(data.get('text'), OWN_LEN, OWN_LINES), tidy(data.get('name') or '', OWN_NAME)
    except ValueError as error:
        return 400, {'error': 'too long' if str(error) == 'too long' else 'bad note'}
    if not text:
        return 400, {'error': 'empty'}
    at = data.get('at') or None
    if at is not None and not (isinstance(at, str) and PAPER_DATE.fullmatch(at)):
        return 400, {'error': 'bad date'}
    note = notes.edit(data.get('id'), text, name, at)
    return (200, {'note': note}) if note else missing


class Board:
    def __init__(self, ha_url, token, device, pin, state_path, sensor='sensor.vestaboard_message', dry=False, origins=(), pets_path=None, notes_path=None):
        self.ha_url, self.token, self.device, self.pin = ha_url.rstrip('/'), token, device, str(pin or '')
        self.sensor, self.dry = sensor, dry
        self.state_path = Path(state_path)
        self.lock = threading.Lock()
        self.cache = (0.0, None)
        self.sent = None  # in dry mode, what would be on the board
        self.fails = {}
        self.origins = {o.strip().lower() for o in origins if o.strip()}
        self.last_send = 0.0
        self.pets = Pets(pets_path or self.state_path.with_name('pets.json'))
        self.notes = Notes(notes_path or self.state_path.with_name('notes.json'))

    # ---- Home Assistant ----
    def ha(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = Request(self.ha_url + path, data=data, method=method,
                      headers={'Authorization': f'Bearer {self.token}', 'Content-Type': 'application/json'})
        with urlopen(req, timeout=8) as res:
            return json.loads(res.read() or b'null')

    def read(self):
        """The board as it is now (read from HA's sensor, kept for 3 s so many visitors make few requests)."""
        if self.dry and self.sent:
            return self.sent
        at, value = self.cache
        if value and time.time() - at < 3:
            return value
        if not self.token:
            if self.dry:  # the local preview without the key file: an empty board
                return {'rows': blank(), 'at': None}
            raise RuntimeError('no Home Assistant token')  # the site then leaves the board out
        state = self.ha('GET', f'/api/states/{self.sensor}')
        codes = [int(c) for c in re.findall(r'\{(\d+)\}', state['attributes'].get('character_codes', ''))]
        codes = (codes + [0] * ROWS * COLS)[:ROWS * COLS]
        value = {'rows': [codes[r * COLS:(r + 1) * COLS] for r in range(ROWS)], 'at': state.get('last_changed')}
        self.cache = (time.time(), value)
        return value

    def send(self, rows):
        with self.lock:
            wait = 0.8 - (time.time() - self.last_send)  # two phones tapping at once: one after the other
            if wait > 0:
                time.sleep(wait)
            if self.dry:
                self.sent = {'rows': rows, 'at': time.strftime('%Y-%m-%dT%H:%M:%S%z')}
            elif not (self.token and self.device):
                raise RuntimeError('no Home Assistant token or board device')
            else:
                self.ha('POST', '/api/services/vestaboard/message',
                        {'device_id': [self.device], 'vbml': {'components': [{'rawCharacters': rows}]}})
                self.cache = (0.0, None)
            self.last_send = time.time()

    # ---- the game ----
    def game(self):
        try:
            return json.loads(self.state_path.read_text())
        except (OSError, ValueError):
            return {'players': [], 'at': None}

    def keep(self, game):
        players = game.get('players') if isinstance(game, dict) else None
        if not isinstance(players, list) or len(players) > MAX_PLAYERS:
            raise ValueError('players: a list of at most 8')
        clean = []
        for p in players:
            name = str(p.get('name', ''))[:24]
            score = p.get('score', 0)
            if not isinstance(score, (int, float)) or abs(score) > 99999:
                raise ValueError('score out of range')
            clean.append({'name': name, 'score': int(score)})
        winners = game.get('winners') or []
        if not (isinstance(winners, list) and all(isinstance(w, int) and 0 <= w < len(clean) for w in winners)):
            raise ValueError('winners: positions of players')
        # what fills the column between two players sharing a row, one per row (an older page sent one 'sep' for all)
        seps = game.get('seps')
        if seps is None:
            seps = [game.get('sep') or 0] * ROWS
        if not (isinstance(seps, list) and len(seps) == ROWS and all(isinstance(n, int) and n in VALID for n in seps)):
            raise ValueError('seps: a board code for each row')
        # which board game (its id in the collection, or 'other'), its name on the board, and whether it keeps points
        gid, title, scored = game.get('game') or '', game.get('title') or '', game.get('scored', True)
        if not (isinstance(gid, str) and len(gid) <= 40 and isinstance(title, str) and len(title) <= 24 and isinstance(scored, bool)):
            raise ValueError('game, title, scored')
        value = {'players': clean, 'winners': sorted(set(winners)), 'seps': seps, 'game': gid, 'title': title, 'scored': scored,
                 'at': time.strftime('%Y-%m-%dT%H:%M:%S%z')}
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.state_path.with_suffix('.tmp')
        tmp.write_text(json.dumps(value, ensure_ascii=False))
        tmp.replace(self.state_path)
        return value

    # ---- PIN ----
    def allowed(self, who):
        now = time.time()
        recent = [t for t in self.fails.get(who, []) if now - t < FAIL_WINDOW]
        self.fails[who] = recent
        everyone = sum(len([t for t in ts if now - t < FAIL_WINDOW]) for ts in self.fails.values())
        return len(recent) < FAIL_LIMIT and everyone < FAIL_ALL

    def check(self, pin, who):
        if not self.pin:
            return False
        if hmac.compare_digest(str(pin or '').encode(), self.pin.encode()):
            self.fails.pop(who, None)
            return True
        self.fails.setdefault(who, []).append(time.time())
        return False


def valid_rows(rows):
    if not (isinstance(rows, list) and len(rows) == ROWS):
        return False
    return all(isinstance(r, list) and len(r) == COLS and all(isinstance(c, int) and c in VALID for c in r) for r in rows)


def respond(board, method, path, headers, body, who):
    """One request to /api/board...: returns (status, json body)."""
    if method == 'GET':
        try:
            if path == '/api/board':
                return 200, board.read()
            if path == '/api/board/game':
                return 200, board.game()
            if path == '/api/board/pets':
                return 200, board.pets.view()
            notes = re.fullmatch(r'/api/board/notes(?:/(\d{1,9}))?', path)
            if notes:
                return 200, board.notes.view(int(notes[1]) if notes[1] else None)
        except Exception:
            return 502, {'error': 'board unavailable'}
        return 404, {'error': 'not found'}
    origin = urlsplit(headers.get('Origin') or '').netloc.lower()
    hosts = {(headers.get('Host') or '').lower(), (headers.get('X-Forwarded-Host') or '').lower()} | board.origins
    if path == '/api/board/pets':
        # only the 家居 page (X-Pet, and any Origin is this site), a few taps at a time
        if headers.get('X-Pet') != '1' or (origin and origin not in hosts):
            return 403, {'error': 'forbidden'}
        try:
            n = json.loads(body or b'{}').get('n')
        except (ValueError, AttributeError):
            return 400, {'error': 'bad json'}
        if not (isinstance(n, int) and not isinstance(n, bool) and 1 <= n <= PET_BATCH):
            return 400, {'error': f'n: 1 to {PET_BATCH}'}
        took = board.pets.add(n, who)
        return (200 if took else 429), {**board.pets.view(), 'took': took}
    if path == '/api/board/notes':
        # only the 留言板 page (X-Note, and any Origin is this site)
        if headers.get('X-Note') != '1' or (origin and origin not in hosts):
            return 403, {'error': 'forbidden'}
        try:
            data = json.loads(body or b'{}')
            if data.get('site'):  # a field no person sees: whoever filled it in is a script, and is told all went well
                return 200, {'note': None}
            text, name = tidy(data.get('text'), NOTE_LEN, NOTE_LINES), tidy(data.get('name') or '', NAME_LEN)
        except (ValueError, AttributeError) as error:
            return 400, {'error': 'too long' if str(error) == 'too long' else 'bad note'}
        if not text:
            return 400, {'error': 'empty'}
        try:
            note = board.notes.add(text, name, who)
        except OSError:
            return 502, {'error': 'could not keep it'}
        return (200, {'note': note}) if note else (429, {'error': 'too many notes, wait a while'})
    keep = re.fullmatch(r'/api/board/notes/(remove|edit|move|list)', path)
    if not keep and path not in {'/api/board/pin', '/api/board/send'}:
        return 404, {'error': 'not found'}
    # Only the board page: it sends X-Board (a page elsewhere cannot without a permission this server never gives),
    # and any Origin it sends is this site.
    if headers.get('X-Board') != '1' or (origin and origin not in hosts):
        return 403, {'error': 'forbidden'}
    if not board.allowed(who):
        return 429, {'error': 'too many tries, wait a while'}
    try:
        data = json.loads(body or b'{}')
    except ValueError:
        return 400, {'error': 'bad json'}
    if not isinstance(data, dict):
        return 400, {'error': 'bad json'}
    if not board.check(data.get('pin'), who):
        return 403, {'error': 'wrong pin'}
    if path == '/api/board/pin':
        return 200, {'ok': True}
    if keep:
        try:
            return keep_notes(board.notes, keep[1], data)
        except OSError:
            return 502, {'error': 'could not keep it'}
    rows = data.get('rows')
    if not valid_rows(rows):
        return 400, {'error': 'rows: 3 rows of 15 board codes'}
    try:
        game = board.keep(data['game']) if data.get('game') is not None else None
        board.send(rows)
    except ValueError as error:
        return 400, {'error': str(error)}
    except Exception:
        return 502, {'error': 'the board did not take it'}
    return 200, {'ok': True, 'rows': rows, 'game': game, 'dry': board.dry}


def from_env():
    token = os.environ.get('HA_TOKEN', '')
    if not token and os.environ.get('HA_TOKEN_FILE'):
        token = Path(os.environ['HA_TOKEN_FILE']).read_text().strip()
    return Board(os.environ.get('HA_URL', 'http://192.168.1.19:8123'), token, os.environ.get('BOARD_DEVICE', ''),
                 os.environ.get('BOARD_PIN', ''), os.environ.get('BOARD_STATE', '/data/game.json'),
                 os.environ.get('BOARD_SENSOR', 'sensor.vestaboard_message'), os.environ.get('BOARD_DRY') == '1',
                 os.environ.get('BOARD_ORIGINS', '').split(','), os.environ.get('BOARD_PETS') or None, os.environ.get('BOARD_NOTES') or None)


class Handler(BaseHTTPRequestHandler):
    board: Board = None

    def handle_any(self, method):
        length = int(self.headers.get('Content-Length') or 0)
        if length > MAX_BODY:
            return self.reply(413, {'error': 'too large'})
        body = self.rfile.read(length) if length else b''
        # Who asked: Cloudflare says (and overwrites what a visitor claims); else nginx (X-Forwarded-For, first address);
        # without either, the connection's own address.
        who = (self.headers.get('CF-Connecting-IP') or '').strip() or (self.headers.get('X-Forwarded-For') or '').split(',')[0].strip() or self.client_address[0]
        status, data = respond(self.board, method, urlsplit(self.path).path, self.headers, body, who)
        self.reply(status, data)

    def do_GET(self):
        self.handle_any('GET')

    def do_POST(self):
        self.handle_any('POST')

    def reply(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt, *args):  # no PINs or bodies in the log, just the line
        print(f'{self.address_string()} {fmt % args}', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--host', default='0.0.0.0')
    parser.add_argument('--port', type=int, default=8790)
    args = parser.parse_args()
    Handler.board = from_env()
    if not Handler.board.pin:
        print('BOARD_PIN is not set: nothing can be sent until it is.', flush=True)
    print(f'board on :{args.port}{" (dry: nothing is sent)" if Handler.board.dry else ""}', flush=True)
    ThreadingHTTPServer((args.host, args.port), Handler).serve_forever()
