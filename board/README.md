# 公示牌 · the living-room board

`board_server.py` is the small server behind the 家居 page's live board and `/home/board` (writing on the board,
keeping a game's scores). The board is a Vestaboard Note: 3 rows of 15, letters, digits, some punctuation, a heart and
colour tiles, no Chinese. The page (`site/board.js`) lays out every cell; this server checks the PIN and the grid and
hands it to Home Assistant (`vestaboard.message` with `rawCharacters`). The HA token never reaches the browser.

## Locally

`site/serve.py` answers `/api/board…` with the same code. It reads the real board (when it can read the NAS key file)
but only pretends to send; `python3 serve.py --board-live` sends for real. The local PIN is `BOARD_PIN`, or 2468.

## On the NAS (beside the site, in /Volumes/docker/myapp/yifanovo_web)

1. Copy this folder to `yifanovo_web/board/` (only `board_server.py` is needed).
2. Write `yifanovo_web/board.env` (never into git), readable only by you:

   ```
   HA_URL=http://192.168.1.19:8123
   HA_TOKEN=<a long-lived token made for this in HA: Profile → Security → Long-lived access tokens>
   BOARD_DEVICE=0d67dc5030e27a55228be364cd87cfed
   BOARD_PIN=<the PIN>
   BOARD_ORIGINS=yifanovo.com,www.yifanovo.com,192.168.1.19:1737
   ```

3. Add the service to `docker-compose.yaml`:

   ```yaml
     board:
       image: python:3.12-alpine
       container_name: yifanovo-board
       restart: unless-stopped
       command: ["python", "/app/board_server.py", "--port", "8790"]
       env_file: ./board.env
       environment:
         BOARD_STATE: /data/game.json
       volumes:
         - ./board:/app:ro
         - ./board-data:/data
       read_only: true
       security_opt:
         - no-new-privileges:true
       mem_limit: 64m
   ```

4. In `nginx.conf`, before `location /`:

   ```nginx
   location /api/board {
       proxy_pass http://board:8790;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_read_timeout 15s;
   }
   ```

5. `docker compose up -d` in that folder, then check `https://yifanovo.com/api/board` answers JSON.

## 摸摸他 (petting 买米)

The same server counts how many times 买米 has been petted on the 家居 page, by everyone: `GET /api/board/pets` gives
the total, today's count and each day's (the last 60 days), kept in `/data/pets.json` (`board-data/pets.json` on the
NAS; `BOARD_PETS` puts it elsewhere). The page sends taps in batches of at most 30 (`POST /api/board/pets`, with the
`X-Pet: 1` header) and one address can add at most 300 a minute. After updating `board_server.py` on the NAS, restart
the container (`docker compose restart board`).

## 留言板 (the guestbook)

`/home/guestbook` is a wall of notes anyone may leave, without an account: `GET /api/board/notes` gives the newest 30
(`/api/board/notes/<id>` the 30 before that one), `POST /api/board/notes` `{"text", "name"?}` with `X-Note: 1` adds one,
dated by the server. Up to 300 characters, a name of up to 20; one address can leave 12 in ten minutes, everyone 60 an
hour. They are kept in `/data/notes.json` (`board-data/notes.json` on the NAS; `BOARD_NOTES` puts it elsewhere), without
any address, in the page's order with the top note last. Notes show at once. 管理 at the foot of the page asks for the
board's PIN; then notes can be dragged into another order, reworded or taken off. A note taken off stays in the file,
marked `"gone": true`, and a reworded one keeps the visitor's own words under `"was"`. The site's developer mode does the
same without asking: `site/serve.py` passes its changes on to the live notes (`/admin/api/notes`), with the PIN it reads
from `board.env`, or keeps them in the local ones.

Notes copied from the paper book at home sit among the others: their `"at"` is only the date written there (`2026-03-06`, or
`2026-03` when no day was), `"page"` the book's page, and `"check"` what could not be read for sure. Only the owner's
list (`POST /api/board/notes/list` with the PIN) gives `check` and `page`; saving the note takes `check` away. In developer mode
原件 opens the photo of the page, `board/.local-notes-pages/<page>.jpg`, which stays on this computer.

After updating `board_server.py` on the NAS, restart the container.

Until this runs, the site simply leaves the board out: `/api/board` returns the page itself, which is not JSON, so the
家居 page hides the section and `/home/board` says the board isn't connected.

## The API

- `GET /api/board`: `{"rows": 3×15 codes, "at"}` (from `sensor.vestaboard_message`, cached 3 s)
- `GET /api/board/game`: `{"players": [{"name", "score"}], "at"}`
- `POST /api/board/pin` `{"pin"}`, `POST /api/board/send` `{"pin", "rows", "game"?}`: need the header `X-Board: 1`
  and an Origin of this site. 8 wrong PINs from one address, or 40 from everyone, in 15 minutes and sending waits.
