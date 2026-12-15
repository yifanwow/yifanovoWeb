// 桌游 covers drawn in the page's own hand: a box in thin warm lines, the one thing each game is about drawn
// inside it, and the name set in the site's serif. Inline SVG, so the strokes take the page's colours (currentColor
// is the ink; .acc is the accent) and the type is the page's type.
const frame = (cn, en) => `
  <g class="ln-box">
    <path d="M40 46 L58 32 H270 L252 46 Z"/>
    <path d="M252 46 L270 32 V362 L252 376 Z"/>
    <rect x="40" y="46" width="212" height="330" rx="2"/>
    <rect class="ln-faint" x="52" y="58" width="188" height="306" rx="1"/>
  </g>
  <text class="ln-cn" x="146" y="326" text-anchor="middle">${cn}</text>
  <text class="ln-en" x="146" y="348" text-anchor="middle">${en}</text>`;

const svg = (body, label) => `<svg class="ln" viewBox="0 0 300 400" role="img" aria-label="${label}">${body}</svg>`;

export const LINES = {
  // A king of cockroaches, seen from above: crown, cape, six legs, and a card held close.
  roachroyal: svg(`${frame('皇家蟑螂', 'COCKROACH POKER ROYAL')}
    <g class="ln-art">
      <path class="ln-faint" d="M121 182 C98 232 104 282 118 300 Q146 290 174 300 C188 282 194 232 171 182"/>
      <ellipse cx="146" cy="228" rx="29" ry="47"/>
      <path d="M146 192 V272"/>
      <ellipse cx="146" cy="181" rx="25" ry="15"/>
      <ellipse cx="146" cy="161" rx="11" ry="8.5"/>
      <path class="acc" d="M133 154 L132 137 L139 146 L146 132 L153 146 L160 137 L159 154 Z"/>
      <path d="M141 155 C122 124 100 112 78 100 M151 155 C170 124 192 112 214 100"/>
      <path d="M120 194 L97 181 L84 190 M117 220 L89 219 L76 232 M121 249 L98 266 L92 286"/>
      <path d="M172 194 L195 181 L206 172 M175 220 L203 219 L216 232 M171 249 L194 266 L200 286"/>
      <g transform="rotate(16 214 168)"><rect class="acc" x="200" y="148" width="28" height="40" rx="3"/><path class="acc" d="M214 160 l-5 7 l5 7 l5 -7 Z"/></g>
    </g>`, '皇家蟑螂'),

  // A moth with an eye on each wing, and the cards it is hiding under them.
  mogelmotte: svg(`${frame('作弊飞蛾', 'CHEATING MOTH')}
    <g class="ln-art">
      <g class="acc" transform="rotate(-24 82 276)"><rect x="70" y="258" width="22" height="31" rx="2"/></g>
      <g class="acc" transform="rotate(20 210 278)"><rect x="199" y="261" width="22" height="31" rx="2"/></g>
      <path d="M140 196 C112 158 72 146 52 166 C46 194 80 224 140 224 Z"/>
      <path d="M152 196 C180 158 220 146 240 166 C246 194 212 224 152 224 Z"/>
      <path d="M141 228 C111 232 80 252 90 280 C107 292 133 270 142 246 Z"/>
      <path d="M151 228 C181 232 212 252 202 280 C185 292 159 270 150 246 Z"/>
      <circle cx="94" cy="186" r="10"/><circle class="acc" cx="96" cy="187" r="3.5"/>
      <circle cx="198" cy="186" r="10"/><circle class="acc" cx="196" cy="187" r="3.5"/>
      <path class="ln-faint" d="M70 170 C92 176 116 190 136 208 M222 170 C200 176 176 190 156 208"/>
      <ellipse cx="146" cy="222" rx="7" ry="37"/>
      <circle cx="146" cy="180" r="7"/>
      <path d="M142 175 C132 152 120 141 104 134 M150 175 C160 152 172 141 188 134"/>
      <path class="ln-faint" d="M131 154 l-6 -2 M124 146 l-6 -1 M116 140 l-5 0 M161 154 l6 -2 M168 146 l6 -1 M176 140 l5 0"/>
      <path class="ln-faint" d="M140 236 h12 M140 248 h12 M141 260 h10"/>
    </g>`, '作弊飞蛾'),

  // A letter sealed with wax, and a rose laid across it.
  loveletter: svg(`${frame('情书', 'LOVE LETTER')}
    <g class="ln-art">
      <rect x="78" y="148" width="136" height="94" rx="3"/>
      <path d="M78 150 L146 204 L214 150"/>
      <path class="ln-faint" d="M78 242 L128 199 M214 242 L164 199"/>
      <circle class="acc" cx="146" cy="204" r="17"/>
      <path class="acc" d="M146 212 C134 203 136 194 141 194 C143.5 194 145.5 196 146 198 C146.5 196 148.5 194 151 194 C156 194 158 203 146 212 Z"/>
      <path class="ln-faint" d="M131 219 l-6 12 l7 -3 l3 7 M161 219 l6 12 l-7 -3 l-3 7"/>
      <path d="M200 236 C206 256 208 276 202 298"/>
      <path d="M204 262 C214 254 224 256 228 262 C220 268 210 268 204 262 Z"/>
      <path class="acc" d="M199 238 C188 236 184 226 190 219 C196 212 208 214 210 222 C212 230 204 234 200 230 C196 226 199 220 203 222"/>
      <path class="ln-faint" d="M96 132 C120 118 172 118 196 132"/>
      <path class="ln-faint" d="M92 270 C120 282 150 282 172 274"/>
    </g>`, '情书'),
};
