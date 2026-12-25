# 桌游场景图 · 第二版（盒子 + 配件）

在第一版（一盒一图）的基础上，每盒加上它的配件：卡牌、token、棋盘、骰子……像 CMYK 详情页那样摆在盒子旁边。盒子、角度、灯光、背景色都和第一版一样，网站的颜色不用变。

## 怎么生成

1. 打开 ChatGPT，上传**这盒第一版的成品**（`site/game-art/<id>.png`），粘贴下面这盒的提示词。第一版就是盒子的标准，所以每盒都会一样。
2. 图片尺寸选**横版 3:2**（1536 × 1024）。
3. 盒子要在画面右边三分之二，左边三分之一空着：网页上大横幅的文字放在左边，方块小图从右边裁出来。如果它把盒子放在正中间，就说一句：
   > Move the box and the pieces to the right two-thirds of the frame; keep the left third empty backdrop.
4. 保存为 PNG，放进 `site/game-art/scene/`，文件名 `<id>.png`（例如 `site/game-art/scene/cheesethief.png`）。放几张都行，告诉我，我来接上：有场景图的那盒，横幅用整张，方块用右边裁出来的部分；没有的继续用第一版。

## 一览

| 文件 | 游戏 | 背景色 | 配件 |
|---|---|---|---|
| `scene/loveletter.png` | 情书 | #3B1220 wine red | a small fan of tall slim illustrated character cards (a princess… |
| `scene/roachroyal.png` | 皇家蟑螂 | #10204A royal blue | a loose spread of square critter cards (a crowned cockroach king… |
| `scene/mogelmotte.png` | 作弊飞蛾 | #2B1745 deep violet | a messy pile of illustrated bug cards (moths… |
| `scene/memewar.png` | 战斗吧！表情包 | #1A1A22 charcoal | a spread of square meme cards… |
| `scene/catwar3.png` | 第三次猫咪大战 | #1F3A3A deep teal | a spread of doodle-style cards with cartoon cats drawn in thick black ink… |
| `scene/werewolf.png` | 狼人杀 | #17143A midnight indigo | a row of role cards face up (a werewolf… |
| `scene/cheesethief.png` | 奶酪大盗 | #0F2A3F night blue | a big yellow cheese wedge with holes… |
| `scene/tickettoride.png` | Ticket to Ride | #3A1A12 oxblood brown | a corner of a folded vintage railway map board… |
| `scene/quoridorpac.png` | 步步为营 · 吃豆人版 | #0B1640 arcade navy | a square wooden grid board with dark grooves… |
| `scene/steps.png` | Steps | #2A0E0E dark crimson | a stack of small natural-wood step blocks balanced on a round wooden platform… |
| `scene/avalon.png` | 阿瓦隆 · 赛博朋克版 | #0E1E2A cyber steel blue | character cards with cyberpunk knights (one with a red visor)… |
| `scene/quest.png` | 亚瑟传奇 | #1C2436 dusk slate | character cards with medieval figures… |
| `scene/coup.png` | 政变 | #3A1414 deep red | five character cards fanned out (a duke… |
| `scene/mascarade.png` | 化妆舞会 | #3A2A0E dark umber gold | character cards with Venetian masks (a queen… |
| `scene/saboteur.png` | 矮人掘金 | #121A3A navy | tunnel path cards laid in a winding line… |
| `scene/coerceo.png` | Coerceo | #26262B graphite | a few loose hexagonal board tiles and white and black translucent pyramid pieces scattered on them… |
| `scene/ludo.png` | 飞行棋 | #3A2410 burnt sienna | a cross-shaped ludo board with four coloured corners… |
| `scene/orangutan.png` | 猩猩相惜 | #173A1C deep green | square cards with cheeky cartoon gorillas… |
| `scene/9upper.png` | 瞎掰王 | #3A300C dark mustard | question cards… |
| `scene/shenmadongxi.png` | 神马东西 | #3A1020 berry | picture cards showing random everyday objects (a teapot… |
| `scene/haini.png` | 害你在心口难开 | #3A2A08 amber brown | a few word cards… |
| `scene/wingspan.png` | 展翅翱翔 | #183536 muted teal | a fan of bird cards with pastel watercolour birds… |
| `scene/magicalathlete.png` | 胡闹运动会 | #3A2C06 dark ochre | a stretch of race-track board… |
| `scene/dnup.png` | dnup | #0E2A16 dark green | a spread of neon number cards (pink… |
| `scene/unonomercy.png` | UNO 无情版 | #2A0808 black red | a messy fan of red and black cards… |
| `scene/infinitygauntlet.png` | 灭霸的情书 | #2A1638 cosmic purple | cards with cosmic heroes… |
| `scene/flip7.png` | Flip 7 | #0E3036 deep teal | a fan of retro number cards (0 to 12) with a big 7 on top… |
| `scene/sanguosha.png` | 三国杀 | #2A1A10 ink brown | character cards with ink-wash Three Kingdoms generals… |
| `scene/sanguoshadoudizhu.png` | 三国杀 · 斗地主 | #3A0E0E dark vermilion | character cards with ink-wash generals and a small landlord token (a red wooden plaque with a gold character)… |
| `scene/sanguoshaduijue.png` | 三国杀 · 对决 | #101A2A ink navy | two character cards of rival generals placed face to face… |

## 每盒的提示词

### 01 · 情书 → `scene/loveletter.png`

上传：`site/game-art/loveletter.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a small fan of tall slim illustrated character cards (a princess, a guard with a spear, a priest, a countess), a few small red wooden heart tokens, and a sealed envelope with a red wax heart seal.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3B1220 wine red, lighter glow behind the box, darker toward the corners.
```

### 02 · 皇家蟑螂 → `scene/roachroyal.png`

上传：`site/game-art/roachroyal.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a loose spread of square critter cards (a crowned cockroach king, a rat, a toad, a bat, a fly, a stink bug), two cards face down, one card held half-hidden under another.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #10204A royal blue, lighter glow behind the box, darker toward the corners.
```

### 03 · 作弊飞蛾 → `scene/mogelmotte.png`

上传：`site/game-art/mogelmotte.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a messy pile of illustrated bug cards (moths, ladybirds, mosquitoes), one card sneakily tucked under the edge of the box, and a small wooden bedbug guard figure watching.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #2B1745 deep violet, lighter glow behind the box, darker toward the corners.
```

### 04 · 战斗吧！表情包 → `scene/memewar.png`

上传：`site/game-art/memewar.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a spread of square meme cards, each a different round panda-head face with a different expression (smug, crying, shocked, laughing), on bright flat colours.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #1A1A22 charcoal, lighter glow behind the box, darker toward the corners.
```

### 05 · 第三次猫咪大战 → `scene/catwar3.png`

上传：`site/game-art/catwar3.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a spread of doodle-style cards with cartoon cats drawn in thick black ink, one card showing a cat with a rainbow unicorn horn, a couple of cards face down.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #1F3A3A deep teal, lighter glow behind the box, darker toward the corners.
```

### 06 · 狼人杀 → `scene/werewolf.png`

上传：`site/game-art/werewolf.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a row of role cards face up (a werewolf, a seer with a crystal ball, a witch with a potion, a hunter, a plain villager), a small round full-moon token, and a closed eye-mask.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #17143A midnight indigo, lighter glow behind the box, darker toward the corners.
```

### 07 · 奶酪大盗 → `scene/cheesethief.png`

上传：`site/game-art/cheesethief.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a big yellow cheese wedge with holes, small wooden dice, and three or four little dice cups, one tipped over with a die showing.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #0F2A3F night blue, lighter glow behind the box, darker toward the corners.
```

### 08 · Ticket to Ride → `scene/tickettoride.png`

上传：`site/game-art/tickettoride.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a corner of a folded vintage railway map board, short rows of little coloured plastic train carriages, and a small fan of colourful train cards.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A1A12 oxblood brown, lighter glow behind the box, darker toward the corners.
```

### 09 · 步步为营 · 吃豆人版 → `scene/quoridorpac.png`

上传：`site/game-art/quoridorpac.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a square wooden grid board with dark grooves, a few slim wooden wall pieces standing in the grooves, a round yellow chomping pawn and four little ghost-shaped pawns (red, pink, cyan, orange).
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #0B1640 arcade navy, lighter glow behind the box, darker toward the corners.
```

### 10 · Steps → `scene/steps.png`

上传：`site/game-art/steps.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a stack of small natural-wood step blocks balanced on a round wooden platform, a few loose blocks lying nearby, and one wooden die.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #2A0E0E dark crimson, lighter glow behind the box, darker toward the corners.
```

### 11 · 阿瓦隆 · 赛博朋克版 → `scene/avalon.png`

上传：`site/game-art/avalon.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: character cards with cyberpunk knights (one with a red visor), round blue and red quest tokens, a few approve and reject vote tokens, and a small crown leader token.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #0E1E2A cyber steel blue, lighter glow behind the box, darker toward the corners.
```

### 12 · 亚瑟传奇 → `scene/quest.png`

上传：`site/game-art/quest.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: character cards with medieval figures, a few round amulet tokens, a small sword-shaped leader marker, and blue and red quest tokens.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #1C2436 dusk slate, lighter glow behind the box, darker toward the corners.
```

### 13 · 政变 → `scene/coup.png`

上传：`site/game-art/coup.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: five character cards fanned out (a duke, an assassin, a captain, an ambassador, a countess) and a small heap of gold coins.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A1414 deep red, lighter glow behind the box, darker toward the corners.
```

### 14 · 化妆舞会 → `scene/mascarade.png`

上传：`site/game-art/mascarade.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: character cards with Venetian masks (a queen, a king, a judge, a bishop), a scattered heap of gold coins, and a small folded courthouse card.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A2A0E dark umber gold, lighter glow behind the box, darker toward the corners.
```

### 15 · 矮人掘金 → `scene/saboteur.png`

上传：`site/game-art/saboteur.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: tunnel path cards laid in a winding line, a face-up gold nugget card, a broken-pickaxe card, a small lantern, and a few real-looking gold nuggets.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #121A3A navy, lighter glow behind the box, darker toward the corners.
```

### 16 · Coerceo → `scene/coerceo.png`

上传：`site/game-art/coerceo.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a few loose hexagonal board tiles and white and black translucent pyramid pieces scattered on them.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #26262B graphite, lighter glow behind the box, darker toward the corners.
```

### 17 · 飞行棋 → `scene/ludo.png`

上传：`site/game-art/ludo.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a cross-shaped ludo board with four coloured corners, little airplane pawns in red, yellow, blue and green, and one white die.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A2410 burnt sienna, lighter glow behind the box, darker toward the corners.
```

### 18 · 猩猩相惜 → `scene/orangutan.png`

上传：`site/game-art/orangutan.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: square cards with cheeky cartoon gorillas, a yellow sun hat token, a few small banana tokens.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #173A1C deep green, lighter glow behind the box, darker toward the corners.
```

### 19 · 瞎掰王 → `scene/9upper.png`

上传：`site/game-art/9upper.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: question cards, little character cards (a pig, a dog in sunglasses, a cat), and a few small round wooden tokens.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A300C dark mustard, lighter glow behind the box, darker toward the corners.
```

### 20 · 神马东西 → `scene/shenmadongxi.png`

上传：`site/game-art/shenmadongxi.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: picture cards showing random everyday objects (a teapot, a sneaker, an alarm clock), a small sand timer, and a pencil.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A1020 berry, lighter glow behind the box, darker toward the corners.
```

### 21 · 害你在心口难开 → `scene/haini.png`

上传：`site/game-art/haini.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a few word cards, one folded into a paper headband, a small sand timer, and a couple of laughing-face tokens.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A2A08 amber brown, lighter glow behind the box, darker toward the corners.
```

### 22 · 展翅翱翔 → `scene/wingspan.png`

上传：`site/game-art/wingspan.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a fan of bird cards with pastel watercolour birds, a few small speckled pastel eggs, little food tokens (seeds, berries, a fish), and a small wooden birdhouse dice tower.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #183536 muted teal, lighter glow behind the box, darker toward the corners.
```

### 23 · 胡闹运动会 → `scene/magicalathlete.png`

上传：`site/game-art/magicalathlete.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a stretch of race-track board, a group of little cardboard standee racers (a banana man, an elephant, a snail, a hippo), and a die.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A2C06 dark ochre, lighter glow behind the box, darker toward the corners.
```

### 24 · dnup → `scene/dnup.png`

上传：`site/game-art/dnup.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a spread of neon number cards (pink, green, yellow on black) that read the same upside down, one card mid-flip.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #0E2A16 dark green, lighter glow behind the box, darker toward the corners.
```

### 25 · UNO 无情版 → `scene/unonomercy.png`

上传：`site/game-art/unonomercy.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a messy fan of red and black cards, the top ones showing huge "+10" and "+6", and a small skull token.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #2A0808 black red, lighter glow behind the box, darker toward the corners.
```

### 26 · 灭霸的情书 → `scene/infinitygauntlet.png`

上传：`site/game-art/infinitygauntlet.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: cards with cosmic heroes, six glowing gem tokens (blue, yellow, red, purple, green, orange), and a small golden fist-shaped token (no logos).
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #2A1638 cosmic purple, lighter glow behind the box, darker toward the corners.
```

### 27 · Flip 7 → `scene/flip7.png`

上传：`site/game-art/flip7.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: a fan of retro number cards (0 to 12) with a big 7 on top, a couple of "+4" and "x2" modifier cards, and a card mid-flip.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #0E3036 deep teal, lighter glow behind the box, darker toward the corners.
```

### 28 · 三国杀 → `scene/sanguosha.png`

上传：`site/game-art/sanguosha.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: character cards with ink-wash Three Kingdoms generals, small health-bar cards, and a red seal stamp lying beside them.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #2A1A10 ink brown, lighter glow behind the box, darker toward the corners.
```

### 29 · 三国杀 · 斗地主 → `scene/sanguoshadoudizhu.png`

上传：`site/game-art/sanguoshadoudizhu.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: character cards with ink-wash generals and a small landlord token (a red wooden plaque with a gold character), cards fanned in a hand of three.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #3A0E0E dark vermilion, lighter glow behind the box, darker toward the corners.
```

### 30 · 三国杀 · 对决 → `scene/sanguoshaduijue.png`

上传：`site/game-art/sanguoshaduijue.png`

```text
Studio product photograph, landscape 3:2 (1536 x 1024).
Subject: the ivory card-game box from image 1 (same box, same window illustration, same side text, same camera angle and light), now with its game pieces laid out around it.
Composition: the box stands upright at about two-thirds of the way across the frame (centre of the box at about 66% from the left), its height about 55% of the frame. The pieces lie on the floor in front of it and to its sides, slightly overlapping, casually arranged like a flat-lay on a table seen from slightly above. Everything (box and pieces) fits inside the right two-thirds of the image. The left third is calm, empty backdrop with only soft light (it will hold text).
Pieces: two character cards of rival generals placed face to face, a few weapon cards, and a red seal stamp.
Style of the pieces: real physical components (matte printed cards, wooden or cardboard tokens), with their artwork in the same flat screen-print / risograph style as the box window: bold simple shapes, 3 to 4 colours plus ivory, slight grain. No logos, no real brand names, no readable text except numbers on cards.
Light: the same soft studio key light from the upper left, soft contact shadows under every piece.
Backdrop: the same seamless dark backdrop as image 1, one colour: #101A2A ink navy, lighter glow behind the box, darker toward the corners.
```
