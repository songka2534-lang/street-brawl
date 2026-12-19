/* Item icons drawn on canvas: used by the HTML panels (data URLs) and the 3D bubbles (textures) */
const C = (x, c, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(c[0], c[1], r, 0, 7); x.fill(); };
const E = (x, cx, cy, rx, ry, col, rot = 0) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); };
const P = (x, d, col, stroke) => { const p = new Path2D(d); if (stroke) { x.strokeStyle = col; x.lineWidth = stroke; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(p); } else { x.fillStyle = col; x.fill(p); } };
const R = (x, a, b, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const shine = (x, a, b, r) => C(x, [a, b], r, 'rgba(255,255,255,.55)');

const DRAW = {
  wheat(x) { for (const d of [-12, 0, 12]) { P(x, `M${32 + d} 58 L${32 + d * .6} 22`, '#c9952c', 3); for (let i = 0; i < 4; i++) { E(x, 32 + d * .6 - 4, 22 + i * 7, 3.5, 6, '#f2c043', -.5); E(x, 32 + d * .6 + 4, 22 + i * 7, 3.5, 6, '#f6cd57', .5); } E(x, 32 + d * .6, 15, 3, 6, '#f6cd57'); } },
  carrot(x) { P(x, 'M30 18 C22 4 18 8 20 14 M34 18 C36 4 44 4 42 12 M32 18 L32 6', '#4e9e4a', 5); P(x, 'M20 20 Q32 14 44 20 L34 58 Q32 62 30 58 Z', '#ff8a2e'); P(x, 'M25 30 h7 M28 40 h6 M30 49 h4', '#d96a1a', 2); shine(x, 27, 26, 3); },
  corn(x) { P(x, 'M18 58 C14 40 20 22 26 14 C24 30 26 44 30 58 Z M46 58 C50 40 44 22 38 14 C40 30 38 44 34 58 Z', '#5fae45'); E(x, 32, 32, 9, 22, '#ffd54d'); for (let r = 0; r < 6; r++) for (let c = -1; c <= 1; c++) C(x, [32 + c * 5, 16 + r * 6], 2.2, '#f0b62a'); P(x, 'M20 58 C18 44 24 34 30 30 M44 58 C46 44 40 34 34 30', '#4a9a3c', 5); },
  tomato(x) { C(x, [32, 36], 21, '#e8483a'); C(x, [26, 38], 14, '#f25c48'); P(x, 'M32 18 l-9 -4 7 7 -8 3 10 0 0 7 4 -7 9 1 -7 -4 6 -6z', '#3f8a3a'); shine(x, 23, 30, 5); },
  cabbage(x) { C(x, [32, 36], 22, '#5fae45'); C(x, [32, 36], 16, '#8fd463'); C(x, [31, 34], 10, '#c4ef96'); P(x, 'M14 34 Q22 26 30 34 M34 34 Q42 26 50 34 M24 50 Q32 44 40 50', '#4a8f37', 2.5); },
  strawberry(x) { P(x, 'M14 26 Q32 14 50 26 Q50 46 32 60 Q14 46 14 26Z', '#e8364f'); P(x, 'M18 22 l6 -8 4 6 4 -8 4 8 4 -6 6 8 -14 4z', '#4e9e4a'); for (const [a, b] of [[22, 32], [32, 30], [42, 32], [27, 42], [37, 42], [32, 51]]) E(x, a, b, 1.6, 2.4, '#ffe08a'); shine(x, 22, 28, 4); },
  pumpkin(x) { E(x, 20, 38, 12, 18, '#e8822a'); E(x, 44, 38, 12, 18, '#e8822a'); E(x, 32, 38, 13, 20, '#f59a3a'); P(x, 'M32 20 Q34 12 38 10', '#6b4a2a', 4); shine(x, 26, 30, 4); },
  orange(x) { C(x, [32, 36], 21, '#ff962e'); C(x, [28, 32], 14, '#ffa84a'); P(x, 'M32 16 Q40 8 48 12 Q40 18 32 16Z', '#4e9e4a'); shine(x, 24, 28, 5); for (const [a, b] of [[38, 40], [30, 46], [42, 30]]) C(x, [a, b], 1, '#e07a1a'); },
  egg(x) { E(x, 32, 36, 16, 21, '#fff6e6'); E(x, 30, 38, 12, 16, '#fffdf7'); E(x, 25, 28, 4, 6, 'rgba(255,255,255,.9)', -.4); x.strokeStyle = '#e8d6b4'; x.lineWidth = 2; x.beginPath(); x.ellipse(32, 36, 16, 21, 0, 0, 7); x.stroke(); },
  milk(x) { P(x, 'M22 24 L26 14 L38 14 L42 24 L42 58 Q42 60 40 60 L24 60 Q22 60 22 58Z', '#f8fbff'); R(x, 24, 8, 16, 7, 2, '#5ca8e6'); R(x, 22, 32, 20, 14, 2, '#5ca8e6'); C(x, [32, 39], 4, '#fff'); P(x, 'M26 24 L26 56', 'rgba(255,255,255,.9)', 3); },
  cfeed(x) { P(x, 'M16 22 Q32 14 48 22 L50 58 L14 58Z', '#e8cf9a'); P(x, 'M16 22 Q32 30 48 22', '#c9a86a', 3); C(x, [32, 42], 9, '#ffe36b'); P(x, 'M27 42 l4 4 7 -8', '#c98a1c', 2.5); },
  wfeed(x) { P(x, 'M16 22 Q32 14 48 22 L50 58 L14 58Z', '#cfe3b0'); P(x, 'M16 22 Q32 30 48 22', '#8fb86a', 3); P(x, 'M26 50 L32 34 L38 50 M29 44 h6', '#4e9e4a', 3); },
  bread(x) { P(x, 'M10 44 Q8 24 32 22 Q56 24 54 44 Q54 52 46 52 L18 52 Q10 52 10 44Z', '#d9913f'); P(x, 'M14 40 Q14 28 32 27 Q50 28 50 40', '#eab060'); P(x, 'M22 30 l-3 8 M32 28 l-2 9 M42 30 l-2 8', '#b8742a', 2.5); },
  cheese(x) { P(x, 'M10 42 L42 20 L54 30 L54 50 L10 50Z', '#ffd54d'); P(x, 'M10 42 L54 42 L54 50 L10 50Z', '#f0bb2a'); P(x, 'M10 42 L42 20 L54 30 L54 42Z', '#ffe27a'); for (const [a, b, r] of [[30, 34, 4], [44, 32, 3], [20, 46, 2.5], [40, 46, 3]]) C(x, [a, b], r, '#e8a91e'); },
  cream(x) { P(x, 'M18 34 L46 34 L42 58 L22 58Z', '#ff9fb8'); P(x, 'M16 34 Q14 26 22 26 Q22 16 32 16 Q42 16 42 26 Q50 26 48 34Z', '#fffaf0'); C(x, [32, 14], 4, '#e8364f'); shine(x, 26, 24, 4); },
  ojuice(x) { P(x, 'M20 18 L44 18 L40 58 L24 58Z', 'rgba(255,255,255,.7)'); P(x, 'M22 28 L42 28 L39 56 L25 56Z', '#ffa02e'); C(x, [44, 20], 7, '#ffbf4a'); P(x, 'M36 10 L32 40', '#ff6b8f', 3); },
  salad(x) { P(x, 'M8 34 Q32 64 56 34Z', '#f8f2e4'); C(x, [22, 32], 9, '#7fc657'); C(x, [36, 30], 9, '#5fae45'); C(x, [44, 34], 6, '#e8483a'); C(x, [28, 36], 5, '#ff8a2e'); C(x, [32, 34], 5, '#e8483a'); P(x, 'M8 34 Q32 64 56 34', '#e0d4bc', 2); },
  cake(x) { R(x, 12, 30, 40, 24, 5, '#f2c07a'); R(x, 12, 30, 40, 8, 4, '#fffaf0'); P(x, 'M12 46 h40', '#d98f3a', 3); for (const a of [20, 32, 44]) { E(x, a, 27, 3, 5, '#ff8a2e'); P(x, `M${a} 22 l0 -4`, '#4e9e4a', 2.5); } },
  smoothie(x) { P(x, 'M18 20 L46 20 L40 58 L24 58Z', '#ff8fb3'); P(x, 'M16 20 Q32 10 48 20Z', '#fffaf0'); C(x, [40, 14], 6, '#e8364f'); P(x, 'M28 6 L34 40', '#7fd6c2', 3); shine(x, 26, 28, 4); },
  pie(x) { E(x, 32, 40, 24, 13, '#d9913f'); E(x, 32, 37, 20, 10, '#f08a2a'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; P(x, `M32 37 L${32 + Math.cos(a) * 19} ${37 + Math.sin(a) * 9.5}`, '#e0761a', 1.5); } shine(x, 24, 34, 3); }
};
const cache = {};
export function iconCanvas(id, size = 64) {
  const k = id + size; if (cache[k]) return cache[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d');
  x.scale(size / 64, size / 64); (DRAW[id] || (() => C(x, [32, 32], 20, '#ccc')))(x); cache[k] = cv; return cv;
}
const urls = {};
export const iconURL = id => urls[id] || (urls[id] = iconCanvas(id, 96).toDataURL());
export const iconImg = (id, s = 28) => `<img src="${iconURL(id)}" alt="" style="width:${s}px;height:${s}px">`;
