# 桌游场景图 · 第三版（夜里的桌子，实拍感）

第二版的问题：盒子和配件都很好看，但整张图像是「插画 + 3D 渲染 + 一块饱和的纯色背景」，AI 味很重，放在我们深色、夜空、实拍照片的网站里像一页商品目录。

第三版换一个方向：**像在家里夜里实拍的照片**。和「收藏」里那些照片同一种感觉：真的木头桌面，一盏暖色台灯从左上方打下来，背后只有一点这盒游戏颜色的环境光，四周暗下去，最后几乎融进网页的黑色。不要纯色背景布，不要完美对称，**卡牌上不要有数字**（只有 Flip 7、dnup、UNO 无情版这三盒本来就是数字游戏），要有一点真实的不完美：卡牌边角磨过、摆得不整齐、桌上有点灰、镜头景深浅、有颗粒。

## 怎么生成

1. 打开 ChatGPT，上传**这盒第一版的盒子图**（`site/game-art/<id>.png`，只用来认盒子长什么样），粘贴下面这盒的提示词。
2. 尺寸选**横版 3:2**（1536 × 1024）。盒子和配件在右边三分之二，左边三分之一是暗下去的桌面和夜色（网页横幅的字放那里）。
3. 保存为 PNG，放进 `site/game-art/night/`，文件名 `<id>.png`。第二版还留在 `scene/` 里，不会被覆盖。
4. **先只做 3 盒试试**（建议：情书、奶酪大盗、Ticket to Ride），发给我放上网站看看合不合适，再做剩下的。

### 如果还是太「AI」，追加一句

- 卡牌上冒出了数字（除了 Flip 7、dnup、UNO 无情版这三盒，别的都不该有数字）：
  > Remove every number from the cards and tokens. These cards have no numbers at all: only the picture inside a plain border, no corner values, no digits anywhere. Dice show dots only.

- 太干净、太完美：
  > Make it look like a candid photo taken at home at night with a good camera, not a product render: a bit messier, imperfect card edges, slight dust, real wood grain, natural lens falloff.
- 背景颜色太亮、太饱和：
  > Keep the background almost black; the colour should only be a faint glow behind the box, not a coloured wall.
- 盒子画得像插画：
  > The box must look like a real printed cardboard box photographed in the room, with real paper texture, slightly worn corners and real reflections.

### 另外两种可以试的感觉（把提示词里的 Setting 一段换掉）

- **暗房棚拍**（最接近 CMYK，但是黑底）：
  > Setting: a dark photo studio, the box and pieces on a matte near-black surface (#0B0C11), one soft key light from the upper left and a faint coloured rim light from behind, everything outside the light falls into pure darkness. Clean but real, like a premium product photo for a dark website.
- **书架/柜子上**（更像「收藏」）：
  > Setting: on a dark wooden shelf in a living room at night, other board-game boxes softly out of focus in the background, a small warm lamp and the faint glow of a TV or LED strip in the game's colour behind.

## 一览

| 文件 | 游戏 | 背后那一点环境光 |
|---|---|---|
| `night/loveletter.png` | 情书 | wine red (#3B1220) |
| `night/roachroyal.png` | 皇家蟑螂 | royal blue (#10204A) |
| `night/mogelmotte.png` | 作弊飞蛾 | deep violet (#2B1745) |
| `night/memewar.png` | 战斗吧！表情包 | charcoal (#1A1A22) |
| `night/catwar3.png` | 第三次猫咪大战 | deep teal (#1F3A3A) |
| `night/werewolf.png` | 狼人杀 | midnight indigo (#17143A) |
| `night/cheesethief.png` | 奶酪大盗 | night blue (#0F2A3F) |
| `night/tickettoride.png` | Ticket to Ride | oxblood brown (#3A1A12) |
| `night/quoridorpac.png` | 步步为营 · 吃豆人版 | arcade navy (#0B1640) |
| `night/steps.png` | Steps | dark crimson (#2A0E0E) |
| `night/avalon.png` | 阿瓦隆 · 赛博朋克版 | cyber steel blue (#0E1E2A) |
| `night/quest.png` | 亚瑟传奇 | dusk slate (#1C2436) |
| `night/coup.png` | 政变 | deep red (#3A1414) |
| `night/mascarade.png` | 化妆舞会 | dark umber gold (#3A2A0E) |
| `night/saboteur.png` | 矮人掘金 | navy (#121A3A) |
| `night/coerceo.png` | Coerceo | graphite (#26262B) |
| `night/ludo.png` | 飞行棋 | burnt sienna (#3A2410) |
| `night/orangutan.png` | 猩猩相惜 | deep green (#173A1C) |
| `night/9upper.png` | 瞎掰王 | dark mustard (#3A300C) |
| `night/shenmadongxi.png` | 神马东西 | berry (#3A1020) |
| `night/haini.png` | 害你在心口难开 | amber brown (#3A2A08) |
| `night/wingspan.png` | 展翅翱翔 | muted teal (#183536) |
| `night/magicalathlete.png` | 胡闹运动会 | dark ochre (#3A2C06) |
| `night/dnup.png` | dnup | dark green (#0E2A16) |
| `night/unonomercy.png` | UNO 无情版 | black red (#2A0808) |
| `night/infinitygauntlet.png` | 灭霸的情书 | cosmic purple (#2A1638) |
| `night/flip7.png` | Flip 7 | deep teal (#0E3036) |
| `night/sanguosha.png` | 三国杀 | ink brown (#2A1A10) |
| `night/sanguoshadoudizhu.png` | 三国杀 · 斗地主 | dark vermilion (#3A0E0E) |
| `night/sanguoshaduijue.png` | 三国杀 · 对决 | ink navy (#101A2A) |

## 每盒的提示词

### 01 · 情书 → `night/loveletter.png`

上传：`site/game-art/loveletter.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint wine red glow (#3B1220) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a small fan of tall slim illustrated character cards (a princess, a guard with a spear, a priest, a countess), a few small red wooden heart tokens, and a sealed envelope with a red wax heart seal.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 02 · 皇家蟑螂 → `night/roachroyal.png`

上传：`site/game-art/roachroyal.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint royal blue glow (#10204A) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a loose spread of square critter cards (a crowned cockroach king, a rat, a toad, a bat, a fly, a stink bug), two cards face down, one card held half-hidden under another.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 03 · 作弊飞蛾 → `night/mogelmotte.png`

上传：`site/game-art/mogelmotte.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint deep violet glow (#2B1745) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a messy pile of illustrated bug cards (moths, ladybirds, mosquitoes), one card sneakily tucked under the edge of the box, and a small wooden bedbug guard figure watching.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 04 · 战斗吧！表情包 → `night/memewar.png`

上传：`site/game-art/memewar.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint charcoal glow (#1A1A22) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a spread of square meme cards, each a different round panda-head face with a different expression (smug, crying, shocked, laughing), on bright flat colours.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 05 · 第三次猫咪大战 → `night/catwar3.png`

上传：`site/game-art/catwar3.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint deep teal glow (#1F3A3A) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a spread of doodle-style cards with cartoon cats drawn in thick black ink, one card showing a cat with a rainbow unicorn horn, a couple of cards face down.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 06 · 狼人杀 → `night/werewolf.png`

上传：`site/game-art/werewolf.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint midnight indigo glow (#17143A) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a row of role cards face up (a werewolf, a seer with a crystal ball, a witch with a potion, a hunter, a plain villager), a small round full-moon token, and a closed eye-mask.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 07 · 奶酪大盗 → `night/cheesethief.png`

上传：`site/game-art/cheesethief.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint night blue glow (#0F2A3F) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a big yellow cheese wedge with holes, small wooden dice, and three or four little dice cups, one tipped over with a die showing.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 08 · Ticket to Ride → `night/tickettoride.png`

上传：`site/game-art/tickettoride.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint oxblood brown glow (#3A1A12) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a corner of a folded vintage railway map board, short rows of little coloured plastic train carriages, and a small fan of colourful train cards.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 09 · 步步为营 · 吃豆人版 → `night/quoridorpac.png`

上传：`site/game-art/quoridorpac.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint arcade navy glow (#0B1640) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a square wooden grid board with dark grooves, a few slim wooden wall pieces standing in the grooves, a round yellow chomping pawn and four little ghost-shaped pawns (red, pink, cyan, orange).
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 10 · Steps → `night/steps.png`

上传：`site/game-art/steps.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dark crimson glow (#2A0E0E) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a stack of small natural-wood step blocks balanced on a round wooden platform, a few loose blocks lying nearby, and one wooden die.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 11 · 阿瓦隆 · 赛博朋克版 → `night/avalon.png`

上传：`site/game-art/avalon.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint cyber steel blue glow (#0E1E2A) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: character cards with cyberpunk knights (one with a red visor), round blue and red quest tokens, a few approve and reject vote tokens, and a small crown leader token.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 12 · 亚瑟传奇 → `night/quest.png`

上传：`site/game-art/quest.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dusk slate glow (#1C2436) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: character cards with medieval figures, a few round amulet tokens, a small sword-shaped leader marker, and blue and red quest tokens.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 13 · 政变 → `night/coup.png`

上传：`site/game-art/coup.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint deep red glow (#3A1414) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: five character cards fanned out (a duke, an assassin, a captain, an ambassador, a countess) and a small heap of gold coins.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 14 · 化妆舞会 → `night/mascarade.png`

上传：`site/game-art/mascarade.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dark umber gold glow (#3A2A0E) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: character cards with Venetian masks (a queen, a king, a judge, a bishop), a scattered heap of gold coins, and a small folded courthouse card.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 15 · 矮人掘金 → `night/saboteur.png`

上传：`site/game-art/saboteur.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint navy glow (#121A3A) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: tunnel path cards laid in a winding line, a face-up gold nugget card, a broken-pickaxe card, a small lantern, and a few real-looking gold nuggets.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 16 · Coerceo → `night/coerceo.png`

上传：`site/game-art/coerceo.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint graphite glow (#26262B) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a few loose hexagonal board tiles and white and black translucent pyramid pieces scattered on them.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 17 · 飞行棋 → `night/ludo.png`

上传：`site/game-art/ludo.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint burnt sienna glow (#3A2410) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a cross-shaped ludo board with four coloured corners, little airplane pawns in red, yellow, blue and green, and one white die.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 18 · 猩猩相惜 → `night/orangutan.png`

上传：`site/game-art/orangutan.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint deep green glow (#173A1C) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: square cards with cheeky cartoon gorillas, a yellow sun hat token, a few small banana tokens.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 19 · 瞎掰王 → `night/9upper.png`

上传：`site/game-art/9upper.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dark mustard glow (#3A300C) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: question cards, little character cards (a pig, a dog in sunglasses, a cat), and a few small round wooden tokens.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 20 · 神马东西 → `night/shenmadongxi.png`

上传：`site/game-art/shenmadongxi.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint berry glow (#3A1020) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: picture cards showing random everyday objects (a teapot, a sneaker, an alarm clock), a small sand timer, and a pencil.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 21 · 害你在心口难开 → `night/haini.png`

上传：`site/game-art/haini.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint amber brown glow (#3A2A08) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a few word cards, one folded into a paper headband, a small sand timer, and a couple of laughing-face tokens.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 22 · 展翅翱翔 → `night/wingspan.png`

上传：`site/game-art/wingspan.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint muted teal glow (#183536) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a fan of bird cards with pastel watercolour birds, a few small speckled pastel eggs, little food tokens (seeds, berries, a fish), and a small wooden birdhouse dice tower.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 23 · 胡闹运动会 → `night/magicalathlete.png`

上传：`site/game-art/magicalathlete.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dark ochre glow (#3A2C06) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a stretch of race-track board, a group of little cardboard standee racers (a banana man, an elephant, a snail, a hippo), and a die.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 24 · dnup → `night/dnup.png`

上传：`site/game-art/dnup.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dark green glow (#0E2A16) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a spread of neon number cards (pink, green, yellow on black) that read the same upside down, one card mid-flip.
Numbers: this is a number game, so numbers belong only on the number cards described above (big and clear); tokens and everything else carry no digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, readable text except the box's own title and the numbers on the number cards.
```

### 25 · UNO 无情版 → `night/unonomercy.png`

上传：`site/game-art/unonomercy.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint black red glow (#2A0808) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a messy fan of red and black cards, the top ones showing huge "+10" and "+6", and a small skull token.
Numbers: this is a number game, so numbers belong only on the number cards described above (big and clear); tokens and everything else carry no digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, readable text except the box's own title and the numbers on the number cards.
```

### 26 · 灭霸的情书 → `night/infinitygauntlet.png`

上传：`site/game-art/infinitygauntlet.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint cosmic purple glow (#2A1638) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: cards with cosmic heroes, six glowing gem tokens (blue, yellow, red, purple, green, orange), and a small golden fist-shaped token (no logos).
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 27 · Flip 7 → `night/flip7.png`

上传：`site/game-art/flip7.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint deep teal glow (#0E3036) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: a fan of retro number cards (0 to 12) with a big 7 on top, a couple of "+4" and "x2" modifier cards, and a card mid-flip.
Numbers: this is a number game, so numbers belong only on the number cards described above (big and clear); tokens and everything else carry no digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, readable text except the box's own title and the numbers on the number cards.
```

### 28 · 三国杀 → `night/sanguosha.png`

上传：`site/game-art/sanguosha.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint ink brown glow (#2A1A10) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: character cards with ink-wash Three Kingdoms generals, small health-bar cards, and a red seal stamp lying beside them.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 29 · 三国杀 · 斗地主 → `night/sanguoshadoudizhu.png`

上传：`site/game-art/sanguoshadoudizhu.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint dark vermilion glow (#3A0E0E) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: character cards with ink-wash generals and a small landlord token (a red wooden plaque with a gold character), cards fanned in a hand of three.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```

### 30 · 三国杀 · 对决 → `night/sanguoshaduijue.png`

上传：`site/game-art/sanguoshaduijue.png`

```text
A real photograph, landscape 3:2 (1536 x 1024), taken at home at night.
Subject: the card-game box from image 1 (same box, same artwork on its front, same side text), as a real printed cardboard box with matte paper texture and slightly worn corners, standing on a table with its game pieces around it.
Setting: a dark, old wooden tabletop with visible grain and a few faint scratches, in a dim room at night. One warm desk lamp (about 2700K) from the upper left lights the box and the pieces; behind them only a faint ink navy glow (#101A2A) like distant light in the room, out of focus. The rest falls off into deep shadow, almost black (#0B0C11) at the edges and corners, with no visible wall or backdrop.
Composition: the box stands at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 50% of the frame, seen from slightly above at a natural eye level, as if sitting at the table. The pieces lie in front of it and to its sides, casually and a bit unevenly, the way they are left after a game. Everything fits inside the right two-thirds of the image. The left third is just dark tabletop fading into the night (it will hold text).
Pieces: two character cards of rival generals placed face to face, a few weapon cards, and a red seal stamp.
No numbers: no card or token in this game shows any number, digit, value, score or corner index. Each card shows only its picture inside a plain border, like a tarot or picture card. Dice show dots, never digits.
Pieces look real and used: matte printed cards with soft worn edges, real wood or cardboard tokens, natural shadows under each one, a little dust on the table.
Camera: 50mm lens at f/2.8, focus on the front of the box, the far pieces and background gently out of focus, natural vignetting, fine film grain, true-to-life colour, warm highlights and deep shadows.
Avoid: illustration, 3D render or CGI look, glossy plastic, perfectly arranged flat-lay, symmetry, a coloured paper backdrop, bright saturated background, logos or real brand names, any numbers or digits on cards or tokens, any readable text except the box's own title.
```
