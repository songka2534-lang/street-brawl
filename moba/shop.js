/* HOK-style shop: 46 items, code-drawn icons, buy / sell / build-from-parts, quick buy */
const CAT = {
  atk: { n: 'โจมตี', c: '#ff5a3c' }, mag: { n: 'เวท', c: '#a66bff' }, def: { n: 'ป้องกัน', c: '#3f9bff' },
  boot: { n: 'รองเท้า', c: '#38d39f' }, jg: { n: 'ป่า', c: '#ff9a2e' }, sup: { n: 'ซัพพอร์ต', c: '#ffd54a' } };
const TIER = ['ธรรมดา', 'ขั้นกลาง', 'ขั้นสูง'], TIERC = ['#d39a6a', '#d6dee6', '#ffd66a'];
/* [cat, name, tier, price, stats, ability, from[], glyph, tint] */
const RAW = [
  ['atk', 'ดาบเหล็ก', 0, 250, '+20 พลังโจมตี', '', [], 'sword'],
  ['atk', 'มีดสั้นคล่อง', 0, 300, '+12% ความเร็วโจมตี', '', [], 'dagger'],
  ['atk', 'ถุงมือนักล่า', 0, 350, '+8% คริติคอล', '', [], 'glove'],
  ['atk', 'ขวานศึก', 1, 900, '+45 พลังโจมตี · +10% ลดคูลดาวน์', '', ['ดาบเหล็ก'], 'axe'],
  ['atk', 'กรงเล็บพายุ', 1, 1000, '+25% ความเร็วโจมตี · +10 พลังโจมตี', '', ['มีดสั้นคล่อง'], 'claw'],
  ['atk', 'ดาบราชันย์', 2, 2200, '+100 พลังโจมตี · +20% คริติคอล', 'ติดตัว: คริติคอลแรงขึ้น 50%', ['ขวานศึก', 'ถุงมือนักล่า'], 'king'],
  ['atk', 'ธนูสายฟ้า', 2, 2000, '+30% ความเร็วโจมตี · +15% คริติคอล', 'ติดตัว: ตีครั้งที่ 3 ปล่อยสายฟ้า 120 ดาเมจ', ['มีดสั้นคล่อง', 'ถุงมือนักล่า'], 'bow'],
  ['atk', 'หอกทะลวงเกราะ', 2, 2100, '+80 พลังโจมตี · เจาะเกราะ 30%', '', ['ขวานศึก'], 'spear'],
  ['atk', 'ดาบดูดเลือด', 2, 2100, '+70 พลังโจมตี · ดูดเลือด 15%', 'ติดตัว: HP ต่ำกว่า 30% ดูดเลือดเป็น 2 เท่า', ['ขวานศึก', 'อัญมณีชีวิต'], 'vamp'],
  ['atk', 'ค้อนยักษ์ทลาย', 2, 2300, '+90 พลังโจมตี · +400 HP', 'ติดตัว: ตีครั้งแรกหลังใช้สกิลแรงขึ้น 150%', ['ขวานศึก', 'อัญมณีชีวิต'], 'hammer'],
  ['mag', 'คัมภีร์เวท', 0, 300, '+40 พลังเวท', '', [], 'book'],
  ['mag', 'คริสตัลมานา', 0, 250, '+300 MP', '', [], 'crystal'],
  ['mag', 'คทาเพลิง', 1, 950, '+90 พลังเวท', '', ['คัมภีร์เวท'], 'staff', 'fire'],
  ['mag', 'แหวนอาคม', 1, 800, '+60 พลังเวท · +10% ลดคูลดาวน์', '', ['คัมภีร์เวท'], 'ring'],
  ['mag', 'มงกุฎปราชญ์', 2, 2300, '+180 พลังเวท · +20% ลดคูลดาวน์', 'ติดตัว: พลังเวทรวม +25%', ['คทาเพลิง', 'คริสตัลมานา'], 'crown'],
  ['mag', 'ลูกแก้วทะลวงจิต', 2, 2100, '+140 พลังเวท · เจาะเวท 35%', '', ['คทาเพลิง'], 'orb', 'void'],
  ['mag', 'หน้ากากเพลิงนรก', 2, 2000, '+120 พลังเวท · +600 HP', 'ติดตัว: สกิลเผาศัตรู 3% HP ต่อวิ', ['คัมภีร์เวท', 'อัญมณีชีวิต'], 'mask'],
  ['mag', 'คทาน้ำแข็ง', 2, 2100, '+130 พลังเวท · +400 HP', 'ติดตัว: สกิลทำให้ศัตรูช้าลง 25% นาน 1 วิ', ['คทาเพลิง', 'อัญมณีชีวิต'], 'staff', 'ice'],
  ['mag', 'นาฬิกาทรายกาลเวลา', 2, 2200, '+120 พลังเวท · +30 เกราะ', 'กดใช้: หยุดเวลาตัวเอง 2 วิ ไม่โดนดาเมจแต่ขยับไม่ได้', ['แหวนอาคม', 'เสื้อหนัง'], 'hourglass'],
  ['def', 'เสื้อหนัง', 0, 250, '+20 เกราะ', '', [], 'vest'],
  ['def', 'ผ้าคลุมกันเวท', 0, 250, '+20 ต้านเวท', '', [], 'cloak'],
  ['def', 'อัญมณีชีวิต', 0, 300, '+300 HP', '', [], 'gem'],
  ['def', 'สนับแขนเหล็ก', 1, 750, '+35 เกราะ · +200 HP', '', ['เสื้อหนัง'], 'bracer'],
  ['def', 'เกราะหนาม', 2, 2100, '+80 เกราะ · +600 HP', 'ติดตัว: สะท้อนดาเมจกายภาพ 25%', ['เสื้อหนัง', 'อัญมณีชีวิต'], 'vest', 'spike'],
  ['def', 'โล่ราชสีห์', 2, 2200, '+1200 HP · +40 ต้านเวท', 'ติดตัว: HP ต่ำกว่า 30% ได้โล่ 500', ['ผ้าคลุมกันเวท', 'อัญมณีชีวิต'], 'shield'],
  ['def', 'หัวใจยักษ์', 2, 2400, '+2000 HP', 'ติดตัว: ฟื้น HP 2% ต่อวิ ตอนไม่ได้สู้', ['อัญมณีชีวิต'], 'heart'],
  ['def', 'เกราะน้ำแข็ง', 2, 2000, '+60 เกราะ · +400 HP', 'ติดตัว: ศัตรูที่ตีเรา ความเร็วโจมตีลด 20%', ['สนับแขนเหล็ก', 'อัญมณีชีวิต'], 'vest', 'ice'],
  ['def', 'หมวกศักดิ์สิทธิ์', 2, 2200, '+60 ต้านเวท · +800 HP', 'ติดตัว: โดนเวทแล้วฟื้น HP เร็วขึ้น 3 วิ', ['ผ้าคลุมกันเวท', 'อัญมณีชีวิต'], 'helmet'],
  ['boot', 'รองเท้าเดินทาง', 0, 250, '+30 ความเร็วเคลื่อนที่', '', [], 'boot', 'leather'],
  ['boot', 'รองเท้านักรบ', 1, 700, '+60 ความเร็ว · +20 เกราะ', '', ['รองเท้าเดินทาง'], 'boot', 'steel'],
  ['boot', 'รองเท้านักเวท', 1, 700, '+60 ความเร็ว · เจาะเวท 75', '', ['รองเท้าเดินทาง'], 'boot', 'arcane'],
  ['boot', 'รองเท้าลม', 1, 700, '+60 ความเร็ว · +20% ความเร็วโจมตี', '', ['รองเท้าเดินทาง'], 'boot', 'wind'],
  ['boot', 'รองเท้าผู้พิทักษ์', 1, 700, '+60 ความเร็ว · +20 ต้านเวท', '', ['รองเท้าเดินทาง'], 'boot', 'guard'],
  ['boot', 'รองเท้าเงา', 1, 700, '+60 ความเร็ว · +10% ลดคูลดาวน์', '', ['รองเท้าเดินทาง'], 'boot', 'shadow'],
  ['boot', 'รองเท้าทองคำ', 1, 750, '+70 ความเร็ว · ได้ทองเพิ่ม 10%', '', ['รองเท้าเดินทาง'], 'boot', 'gold'],
  ['jg', 'มีดล่าสัตว์', 0, 250, 'ตีมอนสเตอร์ป่าแรงขึ้น 30%', 'ใช้ได้เมื่อมีสกิลลงโทษ', [], 'knife'],
  ['jg', 'มีดล่าเพลิง', 1, 900, 'ตีมอนสเตอร์แรงขึ้น 40% · เผาศัตรู', 'ติดตัว: ตีแล้วเผาศัตรู 30 ดาเมจต่อวิ', ['มีดล่าสัตว์'], 'knife', 'fire'],
  ['jg', 'ดาบล่าเงา', 2, 1800, '+60 พลังโจมตี · +10% ลดคูลดาวน์', 'ติดตัว: ฆ่ามอนสเตอร์ได้ทองเพิ่ม 50%', ['มีดล่าสัตว์', 'ดาบเหล็ก'], 'sword', 'shadow'],
  ['jg', 'เขี้ยวอสูร', 2, 1900, '+40 พลังโจมตี · +500 HP', 'ติดตัว: ใช้ลงโทษกับฮีโร่ศัตรูทำให้ช้าลง 40%', ['มีดล่าเพลิง', 'อัญมณีชีวิต'], 'fang'],
  ['jg', 'โทเท็มป่า', 2, 2000, '+80 พลังเวท · +400 HP', 'ติดตัว: ลงโทษทำดาเมจเวทเพิ่ม 300', ['มีดล่าสัตว์', 'คัมภีร์เวท'], 'totem'],
  ['sup', 'จี้ศักดิ์สิทธิ์', 0, 300, '+150 HP · +5 ฟื้นมานา', 'ติดตัว: ได้ทองเมื่อเพื่อนฆ่าครีปใกล้ ๆ', [], 'pendant'],
  ['sup', 'ตะเกียงตาทิพย์', 1, 800, '+200 HP · +5 ฟื้นมานา', 'กดใช้: วางตาเห็นในพุ่มหญ้า 60 วิ', ['จี้ศักดิ์สิทธิ์'], 'lantern'],
  ['sup', 'ม้วนคำอธิษฐาน', 2, 1900, '+600 HP · +10% ลดคูลดาวน์', 'ติดตัว: ฮีลและโล่แรงขึ้น 20%', ['จี้ศักดิ์สิทธิ์', 'อัญมณีชีวิต'], 'scroll'],
  ['sup', 'ธงแห่งรุ่งอรุณ', 2, 2000, '+40 เกราะ · +40 ต้านเวท', 'ติดตัว: เพื่อนรอบตัววิ่งเร็วขึ้น 10%', ['เสื้อหนัง', 'ผ้าคลุมกันเวท'], 'banner'],
  ['sup', 'ลูกแก้วเยียวยา', 2, 2000, '+100 พลังเวท · +10% ลดคูลดาวน์', 'ติดตัว: ฮีลเพื่อนรอบตัว 3% HP ทุก 5 วิ', ['จี้ศักดิ์สิทธิ์', 'คัมภีร์เวท'], 'orb', 'heal'],
  ['sup', 'ระฆังผู้พิทักษ์', 2, 2100, '+500 HP · +30 เกราะ', 'กดใช้: ให้โล่เพื่อนรอบตัว 300 นาน 3 วิ', ['ตะเกียงตาทิพย์', 'เสื้อหนัง'], 'bell']];
export const ITEMS = RAW.map(([cat, n, tier, price, st, ab, from, g, tint], id) => ({ id, cat, n, tier, price, st, ab, from, g, tint }));
const BY = Object.fromEntries(ITEMS.map(it => [it.n, it]));
ITEMS.forEach(it => { it.into = ITEMS.filter(o => o.from.includes(it.n)).map(o => o.n); });
export const SETS = [
  ['รองเท้านักรบ', 'โล่ราชสีห์', 'เกราะหนาม', 'เกราะน้ำแข็ง', 'หมวกศักดิ์สิทธิ์', 'หัวใจยักษ์'],
  ['รองเท้านักรบ', 'ค้อนยักษ์ทลาย', 'ดาบดูดเลือด', 'หอกทะลวงเกราะ', 'เกราะน้ำแข็ง', 'หัวใจยักษ์'],
  ['รองเท้าเงา', 'ดาบล่าเงา', 'ดาบราชันย์', 'หอกทะลวงเกราะ', 'ดาบดูดเลือด', 'หมวกศักดิ์สิทธิ์'],
  ['รองเท้านักเวท', 'มงกุฎปราชญ์', 'หน้ากากเพลิงนรก', 'ลูกแก้วทะลวงจิต', 'คทาน้ำแข็ง', 'นาฬิกาทรายกาลเวลา'],
  ['รองเท้าลม', 'ธนูสายฟ้า', 'ดาบราชันย์', 'หอกทะลวงเกราะ', 'ดาบดูดเลือด', 'โล่ราชสีห์'],
  ['รองเท้าผู้พิทักษ์', 'ระฆังผู้พิทักษ์', 'ม้วนคำอธิษฐาน', 'ลูกแก้วเยียวยา', 'ธงแห่งรุ่งอรุณ', 'หมวกศักดิ์สิทธิ์'],
  ['รองเท้านักรบ', 'เกราะหนาม', 'โล่ราชสีห์', 'หัวใจยักษ์', 'เกราะน้ำแข็ง', 'หมวกศักดิ์สิทธิ์'],
  ['รองเท้านักเวท', 'หน้ากากเพลิงนรก', 'มงกุฎปราชญ์', 'คทาน้ำแข็ง', 'ลูกแก้วทะลวงจิต', 'นาฬิกาทรายกาลเวลา'],
  ['รองเท้าเงา', 'ดาบล่าเงา', 'หอกทะลวงเกราะ', 'ดาบราชันย์', 'ดาบดูดเลือด', 'หมวกศักดิ์สิทธิ์'],
  ['รองเท้าลม', 'ธนูสายฟ้า', 'หอกทะลวงเกราะ', 'ดาบราชันย์', 'ดาบดูดเลือด', 'โล่ราชสีห์'],
  ['รองเท้านักรบ', 'หัวใจยักษ์', 'เกราะน้ำแข็ง', 'เกราะหนาม', 'หมวกศักดิ์สิทธิ์', 'โล่ราชสีห์'],
  ['รองเท้าเงา', 'ดาบดูดเลือด', 'ดาบล่าเงา', 'หอกทะลวงเกราะ', 'ดาบราชันย์', 'หมวกศักดิ์สิทธิ์'],
  ['รองเท้านักรบ', 'ค้อนยักษ์ทลาย', 'ดาบดูดเลือด', 'เกราะน้ำแข็ง', 'หอกทะลวงเกราะ', 'หัวใจยักษ์']];

/* ---------- icons: object with light and shadow, glow by line, frame by tier ---------- */
const P = {
  steel: ['#cfd8e0', '#f6fbff', '#6d7a88'], gold: ['#e6be5a', '#fff1b8', '#8a6418'], wood: ['#8c5a30', '#b88250', '#4c2e14'],
  leather: ['#9a6238', '#c48a58', '#5a3418'], red: ['#d8343a', '#ff8a7a', '#6e1016'], purple: ['#8a4fd8', '#c9a2ff', '#3e1d70'],
  blue: ['#3f7fd8', '#9cc8ff', '#173a72'], ice: ['#8fdcff', '#e6f9ff', '#2c7aa8'], fire: ['#ff7a1a', '#ffd27a', '#8a2a06'],
  green: ['#3fbf6a', '#a8f0b8', '#14562e'], ivory: ['#efe6cf', '#ffffff', '#9a8a68'], dark: ['#4a3a6a', '#8a7ab8', '#1e1430'], white: ['#f2f2f2', '#ffffff', '#9aa4ae'] };
const OL = 'stroke="#140c04" stroke-width="1.6" stroke-linejoin="round"';
const f3 = (c, d, hi) => `<path d="${d}" fill="${c[0]}" ${OL}/>${hi ? `<path d="${hi}" fill="${c[1]}" opacity=".75"/>` : ''}`;
function swordG(bl, gd, gr = P.wood, big = false) { const w = big ? 6.5 : 5;
  return `<g transform="rotate(45 32 32)">${f3(bl, `M32 5 L${32 + w} 12 L${32 + w} 40 L${32 - w} 40 L${32 - w} 12 Z`, `M32 7 L32 40 L${32 - w + 1} 40 L${32 - w + 1} 12.5 Z`)}
  <rect x="${big ? 17 : 21}" y="39" width="${big ? 30 : 22}" height="5" rx="2" fill="${gd[0]}" ${OL}/><rect x="29.5" y="44" width="5" height="9" fill="${gr[0]}" ${OL}/><circle cx="32" cy="55.5" r="3.4" fill="${gd[0]}" ${OL}/>${big ? `<path d="M32 38 l3 3 -3 3 -3 -3z" fill="#ff4a5a" ${OL}/>` : ''}</g>`; }
const G = {
  sword: t => swordG(t === 'shadow' ? P.dark : P.steel, t === 'shadow' ? P.purple : P.gold),
  dagger: () => `<g transform="translate(32 32) scale(.82) translate(-32 -32)">${swordG(P.steel, P.steel, P.leather)}</g>`,
  king: () => swordG(P.steel, P.gold, P.red, true) + `<path d="M14 18 l4 -6 3 4 3 -6 3 6 3 -4 2 6z" fill="#ffd66a" ${OL} transform="translate(-4 -2) scale(.9)"/>`,
  vamp: () => swordG(P.red, P.dark, P.dark) + `<path d="M48 46 q4 6 0 9 q-4 -3 0 -9z" fill="#ff3040" ${OL}/>`,
  glove: () => `<rect x="19" y="27" width="25" height="20" rx="7" fill="${P.leather[0]}" ${OL}/>${[20.5, 26.5, 32.5, 38.5].map((x, i) => `<rect x="${x}" y="${14 + (i === 0 || i === 3 ? 3 : 0)}" width="5" height="16" rx="2.5" fill="${P.leather[0]}" ${OL}/>`).join('')}
    <ellipse cx="17" cy="35" rx="4" ry="7" transform="rotate(-25 17 35)" fill="${P.leather[0]}" ${OL}/><rect x="21" y="29" width="5" height="16" rx="2" fill="${P.leather[1]}" opacity=".6"/><rect x="18" y="45" width="27" height="8" rx="2" fill="${P.red[0]}" ${OL}/><path d="M27 34 l4 4 4 -4" stroke="#ffd66a" stroke-width="2" fill="none"/>`,
  axe: () => `<rect x="30" y="8" width="4.5" height="48" rx="2" fill="${P.wood[0]}" ${OL} transform="rotate(28 32 32)"/><g transform="rotate(28 32 32)">${f3(P.steel, 'M34 11 Q55 13 54 33 Q45 29 34 31 Z', 'M35 13 Q50 15 51 29 Q44 27 35 28 Z')}${f3(P.steel, 'M30 15 Q20 18 20 28 Q25 26 30 26 Z')}</g>`,
  claw: () => [0, 7, 14].map(o => `<path d="M${16 + o} 52 Q${18 + o} 30 ${34 + o} 10" stroke="#140c04" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M${16 + o} 52 Q${18 + o} 30 ${34 + o} 10" stroke="${P.steel[0]}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M${15 + o} 50 Q${17 + o} 30 ${32 + o} 12" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>`).join('') + `<rect x="12" y="46" width="34" height="9" rx="3" fill="${P.blue[0]}" ${OL}/><path d="M24 48 l3 -2 -1 3 3 0 -4 4 1 -3 -3 0z" fill="#ffe36a"/>`,
  bow: () => `<path d="M24 8 Q52 32 24 56" stroke="#140c04" stroke-width="7" fill="none"/><path d="M24 8 Q52 32 24 56" stroke="${P.wood[1]}" stroke-width="4" fill="none"/><line x1="24" y1="8" x2="24" y2="56" stroke="#eee" stroke-width="1.2"/>
    <line x1="10" y1="32" x2="44" y2="32" stroke="#140c04" stroke-width="3.5"/><line x1="10" y1="32" x2="44" y2="32" stroke="${P.steel[0]}" stroke-width="1.6"/><path d="M50 32 l-7 -4 0 8z" fill="${P.steel[0]}" ${OL}/><path d="M40 12 l-6 10 4 0 -5 9 10 -12 -4 0 4 -7z" fill="#ffe36a" ${OL}/>`,
  spear: () => `<g transform="rotate(45 32 32)"><rect x="30.3" y="18" width="3.4" height="42" rx="1.5" fill="${P.wood[0]}" ${OL}/>${f3(P.steel, 'M32 3 L38 16 L32 24 L26 16 Z', 'M32 5 L32 23 L27 16 Z')}<rect x="27" y="24" width="10" height="3.5" rx="1" fill="${P.gold[0]}" ${OL}/><path d="M33 28 q8 4 6 12 q-5 -5 -6 -12z" fill="${P.red[0]}" ${OL}/></g>`,
  hammer: () => `<rect x="29.5" y="20" width="5" height="38" rx="2" fill="${P.wood[0]}" ${OL} transform="rotate(-30 32 38)"/><g transform="rotate(-30 32 22)">${f3(P.steel, 'M14 10 H50 V30 H14 Z', 'M15 11 H49 V16 H15 Z')}<rect x="26" y="10" width="12" height="20" fill="${P.gold[0]}" ${OL}/><circle cx="32" cy="20" r="3.5" fill="${P.red[0]}" ${OL}/></g>`,
  book: () => `<rect x="15" y="12" width="34" height="42" rx="3" fill="${P.purple[0]}" ${OL}/><rect x="44" y="14" width="6" height="38" fill="#f3e6c4" ${OL}/><rect x="16.5" y="13.5" width="5" height="39" fill="${P.purple[1]}" opacity=".5"/>
    <circle cx="31" cy="33" r="8" fill="none" stroke="#ffd66a" stroke-width="2.4"/><path d="M31 25 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#ffd66a"/><rect x="15" y="12" width="34" height="5" fill="${P.gold[0]}" ${OL}/><rect x="15" y="49" width="34" height="5" fill="${P.gold[0]}" ${OL}/>`,
  crystal: () => `<path d="M32 6 L45 20 L41 54 L23 54 L19 20 Z" fill="${P.blue[0]}" ${OL}/><path d="M32 6 L32 54 L23 54 L19 20 Z" fill="${P.ice[1]}" opacity=".55"/><path d="M19 20 L32 26 L45 20 M32 26 L32 54" stroke="#173a72" stroke-width="1" fill="none"/><path d="M26 14 l2 0 -3 8z" fill="#fff"/>`,
  staff: t => { const c = t === 'ice' ? P.ice : P.fire;
    return `<rect x="30" y="20" width="4" height="40" rx="2" fill="${P.wood[0]}" ${OL} transform="rotate(30 32 40)"/><circle cx="40" cy="18" r="13" fill="${c[0]}" opacity=".3"/><path d="M30 26 Q32 10 40 6 Q50 10 50 22" stroke="${P.gold[0]}" stroke-width="3" fill="none"/>
    <circle cx="40" cy="18" r="8" fill="${c[0]}" ${OL}/><circle cx="37.5" cy="15.5" r="3" fill="${c[1]}"/>${t === 'ice' ? `<path d="M40 8 v20 M31 18 h18 M34 12 l12 12 M46 12 l-12 12" stroke="#fff" stroke-width="1.2" opacity=".8"/>` : `<path d="M36 14 q4 -10 6 -2 q3 -6 2 4" fill="#ffe08a"/>`}`; },
  ring: () => `<circle cx="32" cy="38" r="15" fill="none" stroke="#140c04" stroke-width="9"/><circle cx="32" cy="38" r="15" fill="none" stroke="${P.gold[0]}" stroke-width="6"/><path d="M20 30 a15 15 0 0 1 12 -7" stroke="${P.gold[1]}" stroke-width="2" fill="none"/>
    <path d="M32 9 L40 18 L32 27 L24 18 Z" fill="${P.purple[0]}" ${OL}/><path d="M32 9 L32 27 L24 18 Z" fill="${P.purple[1]}" opacity=".7"/>`,
  crown: () => `<path d="M12 46 L16 20 L25 33 L32 14 L39 33 L48 20 L52 46 Z" fill="${P.gold[0]}" ${OL}/><path d="M12 46 L16 20 L25 33 L32 14 L32 46 Z" fill="${P.gold[1]}" opacity=".45"/><rect x="11" y="44" width="42" height="8" rx="2" fill="${P.gold[2]}" ${OL}/>
    ${[[16, 20], [32, 14], [48, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#9cc8ff" ${OL}/>`).join('')}<circle cx="32" cy="48" r="3" fill="#ff4a5a" ${OL}/><circle cx="22" cy="48" r="2.2" fill="#a66bff"/><circle cx="42" cy="48" r="2.2" fill="#a66bff"/>`,
  orb: t => { const c = t === 'heal' ? P.green : P.purple;
    return `<path d="M20 54 L44 54 L40 46 L24 46 Z" fill="${P.gold[0]}" ${OL}/><circle cx="32" cy="28" r="20" fill="${c[0]}" opacity=".25"/><circle cx="32" cy="28" r="16" fill="${c[0]}" ${OL}/>
    <path d="M22 22 Q32 32 42 22 Q36 40 32 44 Q28 40 22 22" fill="${c[2]}" opacity=".45"/><ellipse cx="26" cy="21" rx="5" ry="3.5" fill="${c[1]}" transform="rotate(-30 26 21)"/>${t === 'heal' ? '<path d="M29 24 h6 v-6 h4 v6 h6 v4 h-6 v6 h-4 v-6 h-6z" transform="translate(-5 4) scale(.85)" fill="#fff"/>' : ''}`; },
  mask: () => `<path d="M20 20 q-4 -12 4 -14 q0 8 6 6 q2 -8 8 -6 q-2 6 4 8 q6 -6 6 2" fill="${P.fire[0]}" ${OL}/><path d="M14 20 Q32 10 50 20 Q50 44 32 56 Q14 44 14 20 Z" fill="${P.red[0]}" ${OL}/><path d="M14 20 Q32 10 32 13 L32 56 Q14 44 14 20 Z" fill="${P.red[1]}" opacity=".35"/>
    <path d="M19 28 L29 31 L27 36 L20 34 Z M45 28 L35 31 L37 36 L44 34 Z" fill="#ffd34a" ${OL}/><path d="M26 46 Q32 50 38 46" stroke="#140c04" stroke-width="2.4" fill="none"/>`,
  hourglass: () => `<rect x="16" y="8" width="32" height="6" rx="2" fill="${P.gold[0]}" ${OL}/><rect x="16" y="50" width="32" height="6" rx="2" fill="${P.gold[0]}" ${OL}/><path d="M20 14 L44 14 L33 32 L44 50 L20 50 L31 32 Z" fill="#cfefff" opacity=".85" ${OL}/>
    <path d="M24 18 L40 18 L32 30 Z" fill="#ffd66a"/><path d="M23 49 L41 49 L32 40 Z" fill="#ffd66a"/><line x1="32" y1="30" x2="32" y2="44" stroke="#ffd66a" stroke-width="1.4"/><rect x="18" y="14" width="3" height="36" fill="${P.gold[2]}"/><rect x="43" y="14" width="3" height="36" fill="${P.gold[2]}"/>`,
  vest: t => { const c = t === 'ice' ? P.ice : t === 'spike' ? P.steel : P.leather;
    return `${t === 'spike' ? `<path d="M14 22 l-6 -8 9 3z M50 22 l6 -8 -9 3z M18 34 l-9 2 9 3z M46 34 l9 2 -9 3z" fill="${P.steel[1]}" ${OL}/>` : ''}<path d="M20 12 L27 17 L37 17 L44 12 L52 22 L47 30 L47 54 L17 54 L17 30 L12 22 Z" fill="${c[0]}" ${OL}/><path d="M20 12 L27 17 L32 17 L32 54 L17 54 L17 30 L12 22 Z" fill="${c[1]}" opacity=".45"/>
    <path d="M27 17 L32 26 L37 17" stroke="#140c04" stroke-width="1.6" fill="${c[2]}"/><rect x="17" y="40" width="30" height="5" fill="${t === 'ice' ? '#fff' : P.gold[0]}" ${OL}/>${t === 'spike' ? `<path d="M24 30 l2 -6 2 6z M36 30 l2 -6 2 6z" fill="${P.steel[1]}" ${OL}/>` : ''}${t === 'ice' ? `<path d="M32 30 v8 M28 34 h8" stroke="#fff" stroke-width="2"/>` : ''}`; },
  cloak: () => `<path d="M32 9 Q46 12 50 55 L14 55 Q18 12 32 9 Z" fill="${P.blue[0]}" ${OL}/><path d="M32 9 Q18 12 14 55 L28 55 Q26 26 32 9Z" fill="${P.blue[1]}" opacity=".4"/><path d="M32 16 Q36 34 34 55" stroke="${P.blue[2]}" stroke-width="1.5" fill="none"/>
    <circle cx="32" cy="16" r="4.5" fill="${P.gold[0]}" ${OL}/><path d="M22 40 l4 -4 4 4 -4 4z M38 34 l3 -3 3 3 -3 3z" fill="#cfe6ff" opacity=".8"/>`,
  gem: () => `<path d="M20 12 L44 12 L52 24 L32 56 L12 24 Z" fill="${P.red[0]}" ${OL}/><path d="M12 24 L52 24 M20 12 L26 24 L32 56 M44 12 L38 24 L32 56 M26 24 L32 12 L38 24" stroke="#6e1016" stroke-width="1.1" fill="none"/>
    <path d="M20 12 L32 12 L26 24 L12 24 Z" fill="${P.red[1]}" opacity=".8"/><path d="M26 24 L32 56 L12 24Z" fill="#ff5a64" opacity=".5"/><path d="M22 16 l3 0 -4 6z" fill="#fff"/>`,
  bracer: () => `<path d="M18 16 Q32 10 46 16 L44 50 Q32 56 20 50 Z" fill="${P.steel[0]}" ${OL}/><path d="M18 16 Q24 13 28 12 L27 53 Q22 52 20 50Z" fill="${P.steel[1]}" opacity=".7"/>
    <path d="M19 24 Q32 19 45 24 M19.5 42 Q32 37 44.5 42" stroke="${P.gold[0]}" stroke-width="3.5" fill="none"/><circle cx="32" cy="32" r="4" fill="${P.blue[0]}" ${OL}/>`,
  shield: () => `<path d="M14 12 L50 12 L50 30 Q50 47 32 56 Q14 47 14 30 Z" fill="${P.gold[0]}" ${OL}/><path d="M18 16 L46 16 L46 30 Q46 44 32 51 Q18 44 18 30 Z" fill="${P.blue[0]}"/><path d="M18 16 L32 16 L32 51 Q18 44 18 30 Z" fill="${P.blue[1]}" opacity=".4"/>
    <circle cx="32" cy="31" r="8" fill="#e8a33a" ${OL}/><circle cx="32" cy="31" r="4.5" fill="#ffd66a"/><path d="M29 30 h1.5 M33.5 30 h1.5 M30 34 q2 1.5 4 0" stroke="#5a3408" stroke-width="1.2" fill="none"/>`,
  heart: () => `<path d="M32 54 C10 40 8 22 18 15 C25 10 31 15 32 20 C33 15 39 10 46 15 C56 22 54 40 32 54 Z" fill="${P.red[0]}" ${OL}/><path d="M32 54 C10 40 8 22 18 15 C25 10 31 15 32 20 Z" fill="${P.red[1]}" opacity=".4"/>
    <ellipse cx="21" cy="22" rx="4" ry="2.6" fill="#fff" opacity=".8" transform="rotate(-35 21 22)"/><path d="M22 34 h6 l3 -6 4 12 3 -6 h6" stroke="#fff3c4" stroke-width="2" fill="none"/>`,
  helmet: () => `<path d="M16 42 Q16 12 32 12 Q48 12 48 42 L44 50 L20 50 Z" fill="${P.steel[0]}" ${OL}/><path d="M16 42 Q16 12 32 12 L32 50 L20 50Z" fill="${P.steel[1]}" opacity=".55"/><rect x="21" y="30" width="22" height="5" rx="1.5" fill="#1b2230"/>
    <path d="M32 12 v38" stroke="${P.gold[0]}" stroke-width="3.5"/><path d="M15 42 L49 42" stroke="${P.gold[0]}" stroke-width="3.5"/><path d="M32 4 q10 2 12 12 q-6 -4 -12 -4z" fill="#ffffff" ${OL}/>`,
  boot: t => { const c = { leather: P.leather, steel: P.steel, arcane: P.purple, wind: P.ice, guard: P.blue, shadow: P.dark, gold: P.gold }[t] || P.leather;
    return `<path d="M22 10 L38 10 L38 36 L50 42 Q55 48 50 54 L18 54 L20 36 Z" fill="${c[0]}" ${OL}/><path d="M22 10 L29 10 L29 36 L26 54 L18 54 L20 36Z" fill="${c[1]}" opacity=".5"/><rect x="20" y="10" width="20" height="7" rx="2" fill="${t === 'gold' ? '#fff1b8' : P.gold[0]}" ${OL}/><rect x="17" y="51" width="35" height="4" rx="1.5" fill="#2a1a0c"/>
    ${t === 'wind' ? `<path d="M38 22 q10 -8 18 -4 q-8 2 -10 6 q6 -2 10 2 q-8 0 -18 4z" fill="#fff" ${OL}/>` : t === 'arcane' ? `<circle cx="30" cy="30" r="4" fill="#ffd66a" ${OL}/>` : t === 'guard' ? `<path d="M26 24 h8 v6 q0 5 -4 7 q-4 -2 -4 -7z" fill="#ffd66a" ${OL}/>` : t === 'shadow' ? `<path d="M40 30 q8 -2 12 4 q-6 -1 -8 2z M8 44 q6 -4 12 -2" fill="#a07ae0" opacity=".9"/>` : t === 'gold' ? `<circle cx="30" cy="30" r="5" fill="#ffe680" ${OL}/><path d="M30 27 v6" stroke="#8a6418" stroke-width="1.6"/>` : t === 'steel' ? `<path d="M22 26 h16 M22 34 h16" stroke="${P.steel[2]}" stroke-width="2"/>` : ''}`; },
  knife: t => { const c = t === 'fire' ? P.fire : P.steel;
    return `<g transform="rotate(40 32 32)"><path d="M28 6 Q42 18 36 40 L28 40 Z" fill="${c[0]}" ${OL}/><path d="M28 8 Q34 20 32 40 L28 40Z" fill="${c[1]}" opacity=".7"/><rect x="24" y="39" width="16" height="4" rx="1.5" fill="${P.gold[2]}" ${OL}/><rect x="28.5" y="43" width="6" height="13" rx="2" fill="${P.wood[0]}" ${OL}/></g>${t === 'fire' ? `<path d="M40 18 q2 -10 8 -12 q-2 6 2 10 q2 -4 4 -2 q0 8 -8 10z" fill="#ffd27a" ${OL}/>` : `<path d="M12 50 l6 -2 -2 6z" fill="#6a9a3a"/>`}`; },
  fang: () => `<path d="M18 12 Q44 10 46 22 Q40 44 22 56 Q30 36 18 12 Z" fill="${P.ivory[0]}" ${OL}/><path d="M18 12 Q30 14 32 22 Q30 36 22 56 Q30 36 18 12Z" fill="#fff" opacity=".6"/><path d="M18 12 Q30 8 46 22" stroke="${P.red[0]}" stroke-width="5" fill="none"/><path d="M36 30 q-3 4 -2 8" stroke="#9a8a68" stroke-width="1.4" fill="none"/>`,
  totem: () => `<rect x="20" y="16" width="24" height="40" rx="3" fill="${P.wood[0]}" ${OL}/><rect x="21.5" y="17.5" width="6" height="37" fill="${P.wood[1]}" opacity=".6"/><path d="M24 26 h6 v4 h-6z M34 26 h6 v4 h-6z" fill="#ffd66a" ${OL}/><path d="M26 38 h12 v4 h-12z" fill="#ff7a4a" ${OL}/>
    <path d="M20 48 h24" stroke="#ffd66a" stroke-width="2.5"/><path d="M26 16 q-6 -10 -2 -12 q2 6 6 8z M38 16 q6 -10 2 -12 q-2 6 -6 8z M32 15 q0 -10 3 -12 q0 6 -3 12" fill="${P.green[0]}" ${OL}/>`,
  pendant: () => `<path d="M16 8 Q32 30 48 8" stroke="${P.gold[0]}" stroke-width="2.4" fill="none"/><circle cx="32" cy="38" r="16" fill="#fff6c8" opacity=".25"/><path d="M32 22 Q44 34 40 46 Q36 54 32 54 Q28 54 24 46 Q20 34 32 22 Z" fill="${P.gold[0]}" ${OL}/>
    <path d="M32 27 Q40 36 37 45 Q34 50 32 50 Q30 50 27 45 Q24 36 32 27Z" fill="#fff8d8"/><circle cx="32" cy="22" r="3" fill="${P.gold[0]}" ${OL}/><path d="M32 33 v12 M27 39 h10" stroke="#e0a520" stroke-width="2"/>`,
  lantern: () => `<path d="M26 10 Q32 2 38 10" stroke="#140c04" stroke-width="3" fill="none"/><rect x="22" y="10" width="20" height="6" rx="2" fill="${P.gold[0]}" ${OL}/><circle cx="32" cy="32" r="18" fill="#ffd66a" opacity=".22"/><path d="M22 16 L42 16 L44 46 L20 46 Z" fill="#ffe9a0" ${OL}/>
    <path d="M32 18 v28 M22 30 h20" stroke="${P.gold[2]}" stroke-width="1.6"/><ellipse cx="32" cy="34" rx="5" ry="7" fill="#fff" opacity=".9"/><circle cx="32" cy="34" r="2.3" fill="#3f9bff"/><rect x="18" y="46" width="28" height="7" rx="2" fill="${P.gold[0]}" ${OL}/>`,
  scroll: () => `<rect x="18" y="14" width="28" height="36" fill="#f3e2b8" ${OL}/><path d="M23 22 h18 M23 28 h18 M23 34 h14 M23 40 h16" stroke="#a07a40" stroke-width="1.6"/><rect x="14" y="8" width="36" height="8" rx="4" fill="${P.wood[0]}" ${OL}/><rect x="14" y="48" width="36" height="8" rx="4" fill="${P.wood[0]}" ${OL}/>
    <circle cx="44" cy="44" r="5" fill="${P.red[0]}" ${OL}/><path d="M14 10 h36" stroke="${P.wood[1]}" stroke-width="1.5"/>`,
  banner: () => `<rect x="16" y="6" width="4" height="52" rx="1.5" fill="${P.wood[0]}" ${OL}/><circle cx="18" cy="6" r="3" fill="${P.gold[0]}" ${OL}/><path d="M20 10 L50 10 L44 22 L50 34 L20 34 Z" fill="#fff4d6" ${OL}/><path d="M20 10 L50 10 L48 14 L20 14 Z" fill="${P.gold[0]}"/>
    <circle cx="33" cy="23" r="5" fill="#ffc23a" ${OL}/><path d="M33 14 v3 M33 29 v3 M24 23 h3 M39 23 h3 M27 17 l2 2 M39 17 l-2 2" stroke="#ffc23a" stroke-width="1.6"/>`,
  bell: () => `<path d="M32 6 v6" stroke="${P.gold[2]}" stroke-width="3"/><path d="M16 46 Q18 40 20 30 Q20 12 32 12 Q44 12 44 30 Q46 40 48 46 Z" fill="${P.gold[0]}" ${OL}/><path d="M16 46 Q18 40 20 30 Q20 12 32 12 L28 46Z" fill="${P.gold[1]}" opacity=".5"/>
    <rect x="13" y="45" width="38" height="6" rx="3" fill="${P.gold[2]}" ${OL}/><circle cx="32" cy="54" r="4" fill="${P.gold[0]}" ${OL}/><path d="M24 28 h16" stroke="${P.gold[2]}" stroke-width="1.6"/><path d="M8 26 q-3 6 0 12 M56 26 q3 6 0 12" stroke="#fff3c4" stroke-width="2" fill="none"/>` };
let uid = 0;
export function iconSVG(it, size = 56) {
  const c = CAT[it.cat].c, k = 'i' + (uid++), fr = TIERC[it.tier];
  const frame = it.tier === 0 ? `<rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="#7a4424" stroke-width="5"/><rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="${fr}" stroke-width="2.2"/>`
    : it.tier === 1 ? `<rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="#5a6672" stroke-width="5"/><rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="${fr}" stroke-width="2.4"/>${[[7, 7], [57, 7], [7, 57], [57, 57]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#eef4fa" stroke="#3a4450" stroke-width="1"/>`).join('')}`
    : `<rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="#ffcf4a" stroke-width="7" opacity=".35"/><rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="#7a5a10" stroke-width="5"/><rect x="2.5" y="2.5" width="59" height="59" rx="9" fill="none" stroke="${fr}" stroke-width="2.6"/>
       <path d="M32 0.5 l5 5 -5 5 -5 -5z" fill="${c}" stroke="#3a2a04" stroke-width="1.2"/><path d="M32 0.5 l0 10 -5 -5z" fill="#fff" opacity=".5"/>${[[52, 14, 1], [12, 50, .8], [54, 48, .6]].map(([x, y, s]) => `<path d="M${x} ${y - 4 * s} q${s} ${3 * s} ${4 * s} ${4 * s} q${-3 * s} ${s} ${-4 * s} ${4 * s} q${-s} ${-3 * s} ${-4 * s} ${-4 * s} q${3 * s} ${-s} ${4 * s} ${-4 * s}z" fill="#fff6c8"/>`).join('')}`;
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><defs><radialGradient id="${k}" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".55" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="#0a0f22" stop-opacity="0"/></radialGradient></defs>
  <rect x="3" y="3" width="58" height="58" rx="9" fill="#0b1124"/><rect x="3" y="3" width="58" height="58" rx="9" fill="url(#${k})"/><g transform="translate(32 33) scale(.9) translate(-32 -32)">${G[it.g](it.tint)}</g>${frame}</svg>`;
}

/* ---------- shop logic + UI ---------- */
const CSS = `
.shp{position:fixed;inset:0;display:none;align-items:center;justify-content:center;z-index:60;background:rgba(4,8,20,.55);font-family:inherit}
.shp.on{display:flex}
.shp *{box-sizing:border-box}
.spn{width:min(1000px,97vw);height:min(600px,94vh);background:#0c1530;border:2px solid #d4ab4e;border-radius:14px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;color:#e6ecfa;overflow:hidden;box-shadow:0 0 0 1px #000,0 0 0 4px rgba(212,171,78,.18),0 24px 60px rgba(0,0,0,.6)}
.shd{display:flex;align-items:center;gap:12px;padding:8px 12px;background:linear-gradient(#f0cf72,#b08a32);color:#2a1a04;border-bottom:2px solid #6e5110}
.shd h2{margin:0;font-size:18px;font-weight:700;letter-spacing:.5px}
.sgold{display:flex;align-items:center;gap:6px;background:#2a1a04;color:#ffd66a;border-radius:20px;padding:3px 12px 3px 4px;font-weight:700;font-size:16px;font-variant-numeric:tabular-nums}
.coin{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3b0,#f2c14e 45%,#a87412);border:1.5px solid #6e4a08;display:inline-block;flex:none}
.coin.s{width:13px;height:13px;border-width:1px}
.shd .sp{flex:1}
.shd button{min-height:34px;border-radius:8px;border:1.5px solid #6e5110;background:#2a1a04;color:#ffe6a0;font:inherit;font-size:13px;padding:0 10px;cursor:pointer}
.shd .x{width:36px;font-size:18px;padding:0}
.sbd{display:grid;grid-template-columns:118px minmax(0,1fr) 280px;min-height:0}
.scat{display:flex;flex-direction:column;gap:4px;padding:8px;background:#081026;border-right:1px solid #22305a;overflow-y:auto}
.scat button{min-height:38px;border-radius:8px;border:1px solid transparent;background:transparent;color:#aab6d6;font:inherit;font-size:14px;text-align:left;padding:0 10px;cursor:pointer;display:flex;align-items:center;gap:8px}
.scat button i{width:9px;height:9px;border-radius:50%;flex:none}
.scat button.on{background:linear-gradient(90deg,rgba(212,171,78,.28),rgba(212,171,78,.05));border-color:#d4ab4e;color:#ffe6a0}
.sgrid{overflow-y:auto;padding:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;align-content:start}
.sgrid h3{grid-column:1/-1;margin:6px 0 0;font-size:13px;font-weight:500;color:#8a97ba}
.sit{border:1px solid #22305a;border-radius:10px;background:#101b3a;padding:6px 4px 5px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;color:inherit;font:inherit;position:relative}
.sit:hover{border-color:#5a6ea8}.sit.on{border-color:#ffd66a;background:#1a2550;box-shadow:0 0 0 1px #ffd66a inset}
.sit .nm{font-size:12px;line-height:1.25;text-align:center;min-height:30px;display:flex;align-items:center}
.sit .pr{font-size:12px;color:#ffd66a;display:flex;align-items:center;gap:3px;font-variant-numeric:tabular-nums}
.sit.poor .pr{color:#8a7a5a}.sit.poor svg{filter:saturate(.55) brightness(.75)}
.sit .own{position:absolute;top:3px;right:3px;background:#2e7d3a;color:#eaffea;font-size:11px;border-radius:6px;padding:0 5px}
.sit .rk{position:absolute;top:3px;left:4px;color:#ffd66a;font-size:11px;font-weight:700}
.sdt{border-left:1px solid #22305a;background:#0a1430;padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:8px}
.sdt .dx{display:none}.sdt .top{display:flex;gap:10px;align-items:center}
.sdt .t1{font-size:17px;font-weight:700;margin:0}
.sdt .t2{font-size:12px;margin:2px 0 0}
.sst{margin:0;padding:0;list-style:none;font-size:14px;color:#7dff9a;display:flex;flex-direction:column;gap:2px}
.sab{border:1px solid #9a7a2a;background:rgba(212,171,78,.1);border-radius:8px;padding:7px 9px;font-size:13px;color:#ffe6a0;line-height:1.45}
.sbp{font-size:12px;color:#8a97ba;margin:2px 0 0}
.stree{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.stree button{border:0;background:none;padding:0;cursor:pointer;position:relative;line-height:0}
.stree button.have::after{content:'มีแล้ว';position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);background:#2e7d3a;color:#fff;font-size:10px;line-height:14px;border-radius:4px;padding:0 3px;white-space:nowrap}
.stree .ar{color:#8a97ba;font-size:16px}
.sbuy{margin-top:auto;min-height:46px;border-radius:10px;border:2px solid #6e5110;background:linear-gradient(#f6d67a,#c39535);color:#2a1a04;font:inherit;font-size:16px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
.sbuy.no{background:#3a3428;color:#9a8e70;border-color:#4a4232}
.sft{display:flex;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid #22305a;background:#081026}
.sft .lb{font-size:13px;color:#8a97ba;margin-right:4px}
.slot{width:54px;height:54px;border-radius:10px;border:1.5px dashed #33447a;background:#0d1838;display:grid;place-items:center;cursor:pointer;padding:0;line-height:0}
.slot.f{border-style:solid;border-color:#33447a}.slot.on{border-color:#ffd66a;box-shadow:0 0 0 2px rgba(255,214,106,.35)}
.ssell{min-height:40px;border-radius:8px;border:1.5px solid #8a3a2a;background:#3a1a14;color:#ffb8a8;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}
.smsg{margin-left:auto;font-size:13px;color:#ffd66a;min-height:18px;text-align:right}
.qb{display:flex;align-items:center;gap:8px;border:2px solid #d4ab4e;background:rgba(12,21,48,.92);border-radius:12px;padding:5px 10px 5px 5px;color:#ffe6a0;font:inherit;cursor:pointer;line-height:1.2;text-align:left}
.qb.no{border-color:#5a5040;color:#9a8e70}.qb.no svg{filter:saturate(.5) brightness(.7)}
.qb small{display:block;font-size:11px;color:#9aa6c6}.qb b{font-size:13px;display:flex;align-items:center;gap:3px}
@media (max-width:760px),(max-height:470px){.sbd{grid-template-columns:92px minmax(0,1fr) 210px}.scat button{min-height:32px;font-size:12px;padding:0 6px;gap:5px}.sgrid{grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:5px;padding:6px}
 .sit .nm{font-size:11px;min-height:26px}.sdt{padding:8px;gap:5px}.sdt .t1{font-size:14px}.sst{font-size:12px}.sab{font-size:12px;padding:5px 7px}.sbuy{min-height:38px;font-size:14px}.slot{width:42px;height:42px}.sft{padding:5px 8px;gap:5px}.shd{padding:4px 8px}.shd h2{font-size:15px}}
@media (max-width:560px){.sbd{grid-template-columns:76px minmax(0,1fr)}.sdt{display:none}.sdt.mob{display:flex;position:absolute;inset:auto 6px 6px 6px;max-height:70%;border:1.5px solid #d4ab4e;border-radius:12px;z-index:3}.sdt.mob .dx{display:block;align-self:flex-end;min-height:30px;border:0;background:none;color:#ffe6a0;font-size:18px}.spn{position:relative}}
`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function createShop(opt = {}) {
  if (!document.getElementById('shopCss')) { const st = document.createElement('style'); st.id = 'shopCss'; st.textContent = CSS; document.head.appendChild(st); }
  const S = { gold: opt.gold ?? 300, inv: [], hero: opt.hero || 0, cat: 'rec', sel: null, slot: -1, msgT: 0, open: false, rate: opt.rate ?? 4, acc: 0 };
  const root = document.createElement('div'); root.className = 'shp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'ร้านค้า');
  root.innerHTML = `<div class="spn"><div class="shd"><h2>ร้านค้า</h2><span class="sgold"><i class="coin"></i><span data-g>0</span></span><span class="sp"></span>${opt.test !== false ? '<button data-add>+1000 ทอง (ทดสอบ)</button>' : ''}<button class="x" data-close aria-label="ปิดร้านค้า">✕</button></div>
    <div class="sbd"><nav class="scat"></nav><div class="sgrid"></div><aside class="sdt"></aside></div>
    <div class="sft"><span class="lb">ช่องไอเทม</span><div data-slots style="display:flex;gap:6px"></div><button class="ssell" data-sell hidden></button><span class="smsg"></span></div></div>`;
  (opt.mount || document.body).appendChild(root);
  const $ = s => root.querySelector(s), gridE = $('.sgrid'), catE = $('.scat'), dtE = $('.sdt'), slotsE = $('[data-slots]'), msgE = $('.smsg'), sellE = $('[data-sell]');
  const qb = document.createElement('button'); qb.className = 'qb'; qb.type = 'button';
  const has = n => S.inv.some(it => it.n === n);
  /* discount from owned parts: each owned part pays its full price and is used up; missing parts are resolved deeper */
  function plan(it, pool = S.inv.map(x => x.n)) { let off = 0; const used = [];
    for (const c of it.from) { const k = pool.indexOf(c); if (k >= 0) { pool.splice(k, 1); off += BY[c].price; used.push(c); } else { const sub = plan(BY[c], pool); off += sub.off; used.push(...sub.used); } }
    return { off, used, cost: it.price - off }; }
  const isBoot = it => it.cat === 'boot';
  function check(it) { const p = plan(it); const left = S.inv.length - p.used.length;
    if (isBoot(it) && S.inv.some(x => isBoot(x) && !p.used.includes(x.n))) return { ok: false, why: 'มีรองเท้าแล้ว 1 คู่', p };
    if (left >= 6) return { ok: false, why: 'ช่องไอเทมเต็ม', p };
    if (S.gold < p.cost) return { ok: false, why: `ทองไม่พอ ขาดอีก ${Math.ceil(p.cost - S.gold)}`, p };
    return { ok: true, p }; }
  function msg(t) { msgE.textContent = t; S.msgT = 3; }
  function buy(it) { const c = check(it); if (!c.ok) { msg(c.why); return false; }
    for (const n of c.p.used) S.inv.splice(S.inv.findIndex(x => x.n === n), 1);
    S.gold -= c.p.cost; S.inv.push(it); msg(`ซื้อ ${it.n} แล้ว` + (c.p.used.length ? ` (รวมจาก ${c.p.used.join(' + ')})` : '')); S.slot = -1; render(); opt.onChange && opt.onChange(api); return true; }
  function sell(i) { const it = S.inv[i]; if (!it) return; const v = Math.floor(it.price * .6); S.inv.splice(i, 1); S.gold += v; S.slot = -1; msg(`ขาย ${it.n} ได้ ${v} ทอง`); render(); opt.onChange && opt.onChange(api); }
  function nextBuy() { const set = SETS[S.hero] || []; const tgt = set.map(n => BY[n]).find(it => !has(it.n)); if (!tgt) return null;
    if (check(tgt).p.cost <= S.gold) return tgt;
    const parts = []; const walk = it => it.from.forEach(c => { if (!has(c)) { parts.push(BY[c]); walk(BY[c]); } }); walk(tgt);
    const cand = parts.filter(p => check(p).ok).sort((a, b) => b.price - a.price)[0] || parts.sort((a, b) => a.price - b.price)[0];
    return cand || tgt; }
  const CATS = [['rec', 'แนะนำ', '#ffd66a'], ['all', 'ทั้งหมด', '#aab6d6'], ...Object.entries(CAT).map(([k, v]) => [k, v.n, v.c])];
  function cell(it, rank) { const c = check(it), own = S.inv.filter(x => x.n === it.n).length;
    return `<button class="sit${S.sel === it ? ' on' : ''}${c.p.cost > S.gold ? ' poor' : ''}" data-it="${it.id}">${rank ? `<span class="rk">${rank}</span>` : ''}${own ? `<span class="own">มี${own > 1 ? ' ×' + own : ''}</span>` : ''}${iconSVG(it, 52)}<span class="nm">${esc(it.n)}</span><span class="pr"><i class="coin s"></i>${c.p.cost}</span></button>`; }
  function renderGrid() {
    if (S.cat === 'rec') { gridE.innerHTML = `<h3>ชุดแนะนำของ ${esc(opt.heroNames ? opt.heroNames[S.hero] : 'ฮีโร่')} · ซื้อเรียงจาก 1 ถึง 6</h3>` + (SETS[S.hero] || SETS[0]).map((n, i) => cell(BY[n], i + 1)).join(''); return; }
    const list = ITEMS.filter(it => S.cat === 'all' || it.cat === S.cat);
    gridE.innerHTML = [0, 1, 2].map(t => { const l = list.filter(it => it.tier === t); return l.length ? `<h3>${TIER[t]}</h3>` + l.map(it => cell(it)).join('') : ''; }).join(''); }
  function renderDetail() { const it = S.sel; if (!it) { dtE.innerHTML = '<p class="sbp">แตะไอเทมเพื่อดูรายละเอียด</p>'; return; }
    const c = check(it);
    dtE.innerHTML = `<button class="dx" data-dclose aria-label="ปิดรายละเอียด">✕</button><div class="top">${iconSVG(it, 84)}<div><p class="t1">${esc(it.n)}</p><p class="t2" style="color:${TIERC[it.tier]}">${TIER[it.tier]} · <span style="color:${CAT[it.cat].c}">${CAT[it.cat].n}</span></p>
      <p class="t2" style="color:#ffd66a;display:flex;align-items:center;gap:4px"><i class="coin s"></i>${it.price}${c.p.off ? ` <span style="color:#7dff9a">· จ่ายจริง ${c.p.cost}</span>` : ''}</p></div></div>
      <ul class="sst">${it.st.split(' · ').map(s => `<li>${esc(s)}</li>`).join('')}</ul>${it.ab ? `<div class="sab">${esc(it.ab)}</div>` : ''}
      ${it.from.length ? `<p class="sbp">ทางสร้าง</p><div class="stree">${it.from.map(n => `<button class="${has(n) ? 'have' : ''}" data-it="${BY[n].id}" aria-label="${esc(n)}">${iconSVG(BY[n], 40)}</button>`).join('<span class="ar">+</span>')}<span class="ar">→</span>${iconSVG(it, 40)}</div>` : ''}
      ${it.into.length ? `<p class="sbp">สร้างต่อเป็น</p><div class="stree">${it.into.map(n => `<button data-it="${BY[n].id}" aria-label="${esc(n)}">${iconSVG(BY[n], 36)}</button>`).join('')}</div>` : ''}
      <button class="sbuy${c.ok ? '' : ' no'}" data-buy><i class="coin"></i>${c.ok ? `ซื้อ ${c.p.cost}` : esc(c.why)}</button>`;
  }
  function renderSlots() { slotsE.innerHTML = Array.from({ length: 6 }, (_, i) => { const it = S.inv[i]; return `<button class="slot${it ? ' f' : ''}${S.slot === i ? ' on' : ''}" data-slot="${i}" aria-label="${it ? esc(it.n) : 'ช่องว่าง'}">${it ? iconSVG(it, 44) : ''}</button>`; }).join('');
    const it = S.inv[S.slot]; sellE.hidden = !it; if (it) sellE.textContent = `ขาย ${it.n} ได้ ${Math.floor(it.price * .6)}`; }
  function renderQB() { const it = nextBuy(); if (!it) { qb.hidden = true; return; } qb.hidden = false; const c = check(it);
    qb.classList.toggle('no', !c.ok); qb.innerHTML = `${iconSVG(it, 40)}<span><small>ซื้อด่วน</small><b>${esc(it.n)}</b><b style="color:#ffd66a"><i class="coin s"></i>${c.p.cost}</b></span>`; qb.dataset.it = it.id; }
  function render() { $('[data-g]').textContent = Math.floor(S.gold); catE.innerHTML = CATS.map(([k, n, c]) => `<button class="${S.cat === k ? 'on' : ''}" data-cat="${k}"><i style="background:${c}"></i>${n}</button>`).join('');
    renderGrid(); renderDetail(); renderSlots(); renderQB(); }
  root.addEventListener('click', e => { const t = e.target;
    if (t === root || t.closest('[data-close]')) { api.close(); return; }
    if (t.closest('[data-add]')) { S.gold += 1000; render(); return; }
    const ct = t.closest('[data-cat]'); if (ct) { S.cat = ct.dataset.cat; render(); return; }
    const b = t.closest('[data-it]'); if (b) { S.sel = ITEMS[+b.dataset.it]; renderGrid(); renderDetail(); dtE.classList.add('mob'); if (e.detail === 2) buy(S.sel); return; }
    if (t.closest('[data-dclose]')) { dtE.classList.remove('mob'); return; }
    if (t.closest('[data-buy]') && S.sel) { buy(S.sel); return; }
    const sl = t.closest('[data-slot]'); if (sl) { const i = +sl.dataset.slot; S.slot = S.slot === i || !S.inv[i] ? -1 : i; if (S.inv[i]) { S.sel = S.inv[i]; renderDetail(); } renderSlots(); return; }
    if (t.closest('[data-sell]')) sell(S.slot); });
  addEventListener('keydown', e => { if (S.open && e.key === 'Escape') api.close(); });
  qb.addEventListener('click', () => { const it = ITEMS[+qb.dataset.it]; if (it && !buy(it)) { renderQB(); qb.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); } });
  let gShown = -1, qSig = '', aSig = '';
  const api = { el: root, qb, S, ITEMS, buy, sell,
    open() { S.open = true; root.classList.add('on'); if (!S.sel) S.sel = BY[(SETS[S.hero] || SETS[0])[0]]; render(); },
    close() { S.open = false; root.classList.remove('on'); dtE.classList.remove('mob'); opt.onClose && opt.onClose(); },
    toggle() { S.open ? api.close() : api.open(); },
    setHero(i) { S.hero = i; S.sel = null; render(); },
    addGold(v) { S.gold += v; },
    tick(dt) { S.gold += S.rate * dt * (S.inv.some(x => x.n === 'รองเท้าทองคำ') ? 1.1 : 1); if (S.msgT > 0 && (S.msgT -= dt) <= 0) msgE.textContent = '';
      const g = Math.floor(S.gold); if (g === gShown) return; gShown = g; $('[data-g]').textContent = g;
      const q = nextBuy(), qs = q ? q.id + ':' + check(q).ok : '-'; if (qs !== qSig) { qSig = qs; renderQB(); }
      if (S.open) { const sg = ITEMS.map(it => plan(it).cost <= S.gold ? 1 : 0).join('') + (S.sel ? check(S.sel).ok : ''); if (sg !== aSig) { aSig = sg; renderGrid(); renderDetail(); } } } };
  render(); return api;
}
