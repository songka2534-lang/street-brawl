/* Asni Wars — game data for the human race (step 2). Costs are starting values, to be balanced later. */

export const START = { gold: 500, wood: 150, peasants: 5 };
export const CARRY = 10;           // per trip, gold and wood
export const TREE_WOOD = 50;       // per tree, trees never grow back
export const POP_MAX = 500;

/* size = footprint edge in world units (multiple of 2). model = KayKit file stem (team colour added at load). */
export const BUILDINGS = {
  hall:      { name: 'ศาลากลาง', key: 'T', gold: 385, wood: 205, time: 60, size: 20, hp: 1500, armor: 5, model: 'barracks', pop: 12, drop: ['gold', 'wood'], tier: 1, vision: 55, trains: ['peasant'], upgrades: [{ to: 'keep', key: 'U', gold: 315, wood: 190, time: 60, req: 'barracks' }], desc: 'ผลิตชาวนา รับทองและไม้ ให้ประชากร +12' },
  keep:      { name: 'ป้อมปราการ', gold: 700, wood: 395, time: 60, size: 20, hp: 2000, armor: 5, model: 'castle', pop: 12, drop: ['gold', 'wood'], tier: 2, vision: 60, trains: ['peasant'], upgrades: [{ to: 'castle', key: 'U', gold: 325, wood: 230, time: 70, req: 'church' }], desc: 'Tier 2 · ปลดล็อกโบสถ์ โรงจักรกล หอปืนใหญ่ หอเวท' },
  castle:    { name: 'ปราสาท', gold: 1025, wood: 625, time: 70, size: 20, hp: 2500, armor: 6, model: 'castle', corners: true, pop: 12, drop: ['gold', 'wood'], tier: 3, vision: 65, trains: ['peasant'], desc: 'Tier 3 · ปลดล็อกอัศวินและรังกริฟฟอน' },
  house:     { name: 'บ้าน', key: 'F', gold: 80, wood: 20, time: 25, size: 8, hp: 500, armor: 5, model: ['home_A', 'home_B'], pop: 30, tier: 1, vision: 18, desc: 'เพิ่มประชากร +6' },
  barracks:  { name: 'ค่ายทหาร', key: 'B', gold: 160, wood: 60, time: 45, size: 14, hp: 1200, armor: 5, model: 'archeryrange', tier: 1, vision: 26, trains: ['footman', 'archer', 'knight'], desc: 'ผลิตทหารราบและนักธนู' },
  lumber:    { name: 'โรงเลื่อย', key: 'L', gold: 120, wood: 0, time: 40, size: 12, hp: 900, armor: 5, model: 'lumbermill', drop: ['wood'], tier: 1, vision: 24, research: [{ id: 'lumber', name: 'ขวานคม', key: 'L', desc: 'คนงานแบกไม้ได้เพิ่ม +2 ต่อรอบ', levels: [{ gold: 100, wood: 0, time: 40 }, { gold: 175, wood: 0, time: 55, tier: 2 }] }], desc: 'จุดส่งไม้ใกล้ป่า · วิจัยขวานคม' },
  smith:     { name: 'โรงตีเหล็ก', key: 'S', gold: 140, wood: 60, time: 45, size: 12, hp: 1000, armor: 5, model: 'blacksmith', tier: 1, vision: 24, research: [
    { id: 'weapon', name: 'อาวุธ', key: 'W', desc: 'ทหารทุกตัวตีแรงขึ้น 12% ต่อระดับ', levels: [{ gold: 100, wood: 50, time: 40 }, { gold: 175, wood: 175, time: 55, tier: 2 }, { gold: 250, wood: 300, time: 70, tier: 3 }] },
    { id: 'armor', name: 'เกราะ', key: 'A', desc: 'ทหารทุกตัวเกราะ +2 ต่อระดับ', levels: [{ gold: 100, wood: 50, time: 40 }, { gold: 175, wood: 175, time: 55, tier: 2 }, { gold: 250, wood: 300, time: 70, tier: 3 }] }], desc: 'วิจัยอาวุธและเกราะ' },
  tower:     { name: 'หอสังเกต', key: 'O', gold: 30, wood: 20, time: 20, size: 6, hp: 500, armor: 5, model: 'tower_base', tier: 1, vision: 50, upgrades: [{ to: 'guard', key: 'G', gold: 70, wood: 50, time: 25 }, { to: 'cannon', key: 'C', gold: 170, wood: 100, time: 35, tier: 2 }, { to: 'arcane', key: 'R', gold: 100, wood: 50, time: 30, tier: 2 }], desc: 'มองเห็นไกล · ยกระดับเป็นหอโจมตีได้ 3 แบบ' },
  cannon:    { name: 'หอปืนใหญ่', gold: 200, wood: 120, time: 35, size: 6, hp: 800, armor: 5, model: 'tower_catapult', tier: 2, vision: 46, attack: { dmg: [40, 46], range: 30, cd: 2.6, missile: 'rock', splash: 6, ground: true }, desc: 'ยิงลูกระเบิดวงกว้าง ตีหน่วยบินไม่ได้' },
  arcane:    { name: 'หอเวท', gold: 130, wood: 70, time: 30, size: 6, hp: 600, armor: 5, model: 'tower_B', tier: 2, vision: 60, attack: { dmg: [14, 16], range: 32, cd: .9, missile: 'orbP' }, desc: 'ยิงเวทเร็ว มองเห็นไกลมาก' },
  guard:     { name: 'หอธนู', gold: 100, wood: 70, time: 25, size: 6, hp: 650, armor: 5, model: 'tower_A', tier: 1, vision: 50, attack: { dmg: [20, 24], range: 34, cd: 1.1, missile: 'arrow' }, desc: 'ยิงศัตรูที่เข้ามาในระยะ' },
  altar:     { name: 'แท่นบูชา', key: 'A', gold: 180, wood: 50, time: 45, size: 12, hp: 900, armor: 5, model: 'well', tier: 1, vision: 24, trains: ['paladin', 'archmage', 'mking'], desc: 'เรียกฮีโร่และชุบชีวิตฮีโร่ที่ตาย · มีฮีโร่ได้ตาม Tier (1/2/3 ตัว)' },
  shop:      { name: 'ร้านค้า', key: 'V', gold: 130, wood: 30, time: 40, size: 12, hp: 800, armor: 5, model: 'market', tier: 1, vision: 24, shop: true, desc: 'ขายไอเทมให้ฮีโร่ที่ยืนใกล้ร้าน' },
  church:    { name: 'โบสถ์', key: 'C', gold: 150, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, model: 'church', tier: 2, vision: 24, trains: ['priest', 'mage'], desc: 'ผลิตนักบวช (ฮีล) และจอมเวท (เวทโจมตี + ทำให้ช้า)' },
  workshop:  { name: 'โรงจักรกล', key: 'W', gold: 140, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, model: 'tavern', tier: 2, vision: 24, trains: ['catapult'], desc: 'ผลิตเครื่องยิงหิน ทุบอาคารจากระยะไกล' },
  aviary:    { name: 'รังกริฟฟอน', key: 'G', gold: 140, wood: 150, time: 60, size: 12, hp: 1000, armor: 5, model: 'windmill', tier: 3, vision: 30, trains: ['gryphon'], desc: 'ผลิตกริฟฟอน หน่วยบินตีแรง' }
};
export const HALLS = ['hall', 'keep', 'castle', 'greathall', 'stronghold', 'fortress', 'necropolis', 'halls', 'citadel', 'treelife', 'treeages', 'treeeternity'];
export const BUILD_MENU = ['hall', 'house', 'barracks', 'lumber', 'smith', 'tower', 'altar', 'shop', 'church', 'workshop', 'aviary'];

/* attack: dmg range [min,max], range (edge to edge), cd seconds, hit = seconds into the swing when damage lands */
export const UNITS = {
  peasant: { name: 'ชาวนา', height: 2.05, key: 'P', gold: 75, wood: 0, time: 15, pop: 1, hp: 220, armor: 0, speed: 11, vision: 22, radius: 1.5, worker: true, role: 'peasant',
    attack: { dmg: [5, 6], range: 1.2, cd: 2, hit: .35, anim: 'Sword_Regular_A' }, desc: 'ขุดทอง ตัดไม้ สร้างและซ่อมอาคาร' },
  footman: { name: 'ทหารราบ', height: 2.9, key: 'F', gold: 135, wood: 0, time: 20, pop: 2, hp: 420, armor: 2, speed: 10, vision: 26, radius: 1.7, role: 'footman',
    attack: { dmg: [12, 13], range: 1.4, cd: 1.35, hit: .38, anim: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'] }, desc: 'ทหารประชิด เลือดหนา มีโล่' },
  archer:  { name: 'นักธนู', height: 2.8, key: 'A', gold: 195, wood: 20, time: 22, pop: 2, hp: 280, armor: 0, speed: 10, vision: 30, radius: 1.6, role: 'archer',
    attack: { dmg: [16, 18], range: 26, cd: 1.5, hit: .3, anim: 'Punch_Jab', missile: 'arrow' }, desc: 'ยิงธนูระยะไกล' },
  knight:  { name: 'อัศวิน', key: 'K', gold: 245, wood: 60, time: 30, pop: 4, hp: 800, armor: 5, speed: 12.5, vision: 28, radius: 1.9, role: 'knight', tier: 3, req: 'smith', height: 3.35,
    attack: { dmg: [26, 30], range: 1.6, cd: 1.4, hit: .38, anim: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'] }, desc: 'นักรบเกราะเหล็กเต็มตัว ตีแรง เลือดหนา' },
  priest:  { name: 'นักบวช', height: 2.8, key: 'P', gold: 135, wood: 10, time: 22, pop: 2, hp: 260, armor: 0, speed: 10, vision: 28, radius: 1.6, role: 'priest', tier: 2,
    attack: { dmg: [8, 10], range: 18, cd: 1.8, hit: .35, anim: 'Punch_Jab', missile: 'orbW' }, heal: { amt: 40, range: 28, cd: 1.5 }, desc: 'ฮีลพวกเดียวกันที่บาดเจ็บอัตโนมัติ' },
  mage:    { name: 'จอมเวท', height: 2.7, key: 'M', gold: 155, wood: 20, time: 24, pop: 2, hp: 260, armor: 0, speed: 10, vision: 30, radius: 1.6, role: 'mage', tier: 2,
    attack: { dmg: [12, 14], range: 22, cd: 1.7, hit: .35, anim: 'Punch_Jab', missile: 'orbP' }, slow: { range: 24, cd: 6, dur: 8 }, desc: 'ยิงเวท และสาปศัตรูให้ช้าลงครึ่งหนึ่ง' },
  catapult:{ name: 'เครื่องยิงหิน', key: 'C', gold: 230, wood: 60, time: 35, pop: 3, hp: 450, armor: 2, speed: 6, vision: 26, radius: 2.6, siege: true, tier: 2,
    attack: { dmg: [60, 70], range: 46, cd: 4, hit: .55, missile: 'rock', splash: 5, bld: 2.5, ground: true }, desc: 'ยิงหินไกลมาก แรงกับอาคาร 2.5 เท่า' },
  gryphon: { name: 'กริฟฟอน', key: 'G', gold: 280, wood: 70, time: 35, pop: 4, hp: 750, armor: 1, speed: 16, vision: 34, radius: 2.4, flying: true, tier: 3,
    attack: { dmg: [40, 48], range: 4, cd: 2.2, hit: .4 }, desc: 'สัตว์บินยักษ์ ตีแรง ทหารประชิดตีไม่ถึง' },
  scout:   { name: 'เหยี่ยวสอดแนม', hp: 100, armor: 0, speed: 26, vision: 42, radius: 1.5, flying: true, pop: 0, desc: 'หน่วยทดสอบ บินข้ามป่าและแม่น้ำได้' }
};
export const MILITIA = { dmg: [11, 12], armor: 4, range: 1.3, cd: 1.2, hit: .35, anim: 'Sword_Regular_B', time: 45 };

/* Warcraft-style armour: each point cuts damage by about 6% (diminishing) */
export const armorCut = a => a >= 0 ? (a * .06) / (1 + a * .06) : 0;

/* ---------- heroes (Warcraft 3 style): level 1-10, mana, 4 abilities (R = ultimate at level 6) ---------- */
const HERO = { gold: 425, wood: 100, time: 50, pop: 5, hero: true, radius: 1.8, height: 6.4 };
Object.assign(UNITS, {
  paladin:  { ...HERO, name: 'ราชสีห์เหล็ก', key: 'P', role: 'paladin', kay: 'tank', passive: 'ironhide', hp: 720, armor: 5, speed: 10.5, vision: 32, mana: 240, regen: .6,
    grow: { hp: 115, mana: 40, dmg: 3, armor: .35 }, attack: { dmg: [24, 34], range: 1.8, cd: 1.6, hit: .4, anim: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },
    abilities: ['lcharge', 'fortress', 'lchain', 'lslam', 'lroar'], desc: 'แทงค์ ยั่วศัตรูมาตี เกี่ยวและสตั้นวงกว้าง · ติดตัว: เลือดต่ำกว่า 30% ได้โล่ 15% (ทุก 60 วิ)' },
  archmage: { ...HERO, name: 'นางพญาเพลิง', key: 'R', role: 'archmage', kay: 'mage', passive: 'blaze', hp: 450, armor: 1, speed: 10.5, vision: 34, mana: 300, regen: .9,
    grow: { hp: 70, mana: 60, dmg: 2.5, armor: .2 }, attack: { dmg: [20, 26], range: 24, cd: 1.7, hit: .35, anim: 'Ranged_Magic_Shoot', missile: 'orbF' },
    abilities: ['fball', 'fwall', 'phoenix', 'frain', 'sunburst'], desc: 'เวทไฟวงกว้าง ยิงไกล · ติดตัว: ทุกสกิลทำให้ศัตรูไหม้ 3 วิ' },
  mking:    { ...HERO, name: 'ขวานพายุ', key: 'M', role: 'mking', kay: 'fighter', passive: 'warblood', hp: 700, armor: 2, speed: 10.5, vision: 30, mana: 225, regen: .5,
    grow: { hp: 110, mana: 40, dmg: 3.5, armor: .3 }, attack: { dmg: [26, 36], range: 1.8, cd: 1.6, hit: .4, anim: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice', 'Melee_2H_Attack_Spin'] },
    abilities: ['axespin', 'axeleap', 'boomer', 'stormcut', 'tornado'], desc: 'นักสู้ประชิด ฟันรอบตัว กระโจน ขว้างขวาน · ติดตัว: ยิ่งเลือดน้อยยิ่งตีแรง สูงสุด +30%' }
});
export const HERO_XP = [0, 200, 500, 900, 1400, 2000, 2700, 3500, 4400, 5400];
/* target: 'ally' | 'enemy' | 'point' | 'self' | 'passive' */
export const ABILITIES = {
  /* ---- MOBA heroes (human race) — same skills as Asni Valley; R learns at level 6, T (second ultimate) at level 10 ---- */
  axespin:  { name: 'ขวานหมุน', key: 'Q', target: 'self', mana: 70, cd: 8, radius: 8, dmg: [45, 75, 105], desc: 'หมุนตัวฟันรอบตัว 3 รอบ รอบละ 45/75/105' },
  axeleap:  { name: 'กระโจนฟาด', key: 'W', target: 'point', range: 28, mana: 80, cd: 11, radius: 8, dmg: [90, 160, 230], desc: 'กระโดดไปจุดที่เลือก ฟาดพื้น 90/160/230 ศัตรูช้าลง 2 วิ' },
  boomer:   { name: 'ขวานบูมเมอแรง', key: 'E', target: 'point', range: 32, mana: 75, cd: 9, dmg: [70, 120, 170], desc: 'ขว้างขวานหมุนไปแล้วกลับมา โดนได้ 2 ครั้ง ครั้งละ 70/120/170 และทำให้ช้า' },
  stormcut: { name: 'ฟันสะบั้นพายุ', key: 'R', target: 'point', ult: true, range: 50, mana: 150, cd: 80, dmg: [420], desc: 'ฟันปล่อยคลื่นพายุพุ่งไกล ดาเมจ 420 ทุกตัวในแนว' },
  tornado:  { name: 'พายุคลั่ง', key: 'T', target: 'self', ult2: true, mana: 175, cd: 120, radius: 10, dur: [6], dmg: [40], desc: 'กลายเป็นทอร์นาโด 6 วิ วิ่งเร็ว ดูดศัตรูเข้ามา ฟันรัว ดูดเลือด 25% (เรียนได้เลเวล 10)' },
  fball:    { name: 'ลูกไฟ', key: 'Q', target: 'point', range: 36, mana: 70, cd: 5, radius: 6, dmg: [90, 160, 230], desc: 'ยิงลูกไฟ ระเบิดเป็นวงตอนโดนเป้า 90/160/230' },
  fwall:    { name: 'กำแพงไฟ', key: 'W', target: 'point', range: 34, mana: 90, cd: 14, dur: 5, dmg: [25, 40, 55], desc: 'กำแพงไฟยาว 20 นาน 5 วิ ศัตรูที่เดินผ่านไหม้ 25/40/55 ต่อวิ และช้าลง' },
  phoenix:  { name: 'หงส์เพลิง', key: 'E', target: 'point', range: 40, mana: 90, cd: 12, dmg: [100, 170, 240], desc: 'หงส์ไฟพุ่งทะลุเป็นเส้นตรง 100/170/240 ทิ้งทางไฟไหม้ 3 วิ' },
  frain:    { name: 'ฝนอุกกาบาต', key: 'R', target: 'point', ult: true, range: 40, mana: 175, cd: 90, radius: 13, dmg: [55], desc: 'อุกกาบาต 12 ลูกตกถล่มพื้นที่กว้าง 3 วิ ลูกละ 55 (ทำลายอาคารได้)' },
  sunburst: { name: 'สุริยะดับสูญ', key: 'T', target: 'point', ult2: true, range: 36, mana: 200, cd: 120, radius: 15, dmg: [480], desc: 'เรียกดวงอาทิตย์จิ๋ว ดูดศัตรูเข้าจุดกลาง 1.5 วิ แล้วระเบิด 480 (เรียนได้เลเวล 10)' },
  lcharge:  { name: 'พุ่งชนสิงห์', key: 'Q', target: 'point', range: 24, mana: 60, cd: 8, dmg: [80, 140, 200], desc: 'พุ่งไปข้างหน้า ชนศัตรู 80/140/200 กระเด็นถอยหลัง' },
  fortress: { name: 'โล่ป้อมปราการ', key: 'W', target: 'self', mana: 70, cd: 15, radius: 14, dur: [3, 4, 5], desc: 'ลดดาเมจที่รับ 40% นาน 3/4/5 วิ และยั่วศัตรูรอบตัวให้มาตีตัวเอง' },
  lchain:   { name: 'โซ่ตรวนสิงห์', key: 'E', target: 'point', range: 30, mana: 75, cd: 12, dmg: [60, 110, 160], stun: [.75, 1, 1.25], desc: 'เหวี่ยงโซ่ เกี่ยวศัตรูตัวแรกดึงมาหาตัว 60/110/160 แล้วสตั้น 0.75/1/1.25 วิ' },
  lslam:    { name: 'ทุบปฐพี', key: 'R', target: 'self', ult: true, mana: 150, cd: 90, radius: 13, dmg: [260], stun: [1.5], desc: 'กระโดดทุบพื้น คลื่นกระแทก 260 สตั้นศัตรูวงกว้าง 1.5 วิ' },
  lroar:    { name: 'คำรามราชสีห์', key: 'T', target: 'self', ult2: true, mana: 175, cd: 120, radius: 16, dmg: [300], dur: [6], desc: 'คำรามคลื่นหัวสิงห์ทอง 300 ศัตรูรอบตัวลอยขึ้น 1 วิ ตัวเองรับดาเมจน้อยลง 30% นาน 6 วิ (เรียนได้เลเวล 10)' },
  holy:      { name: 'แสงศักดิ์สิทธิ์', key: 'Q', target: 'ally', range: 30, mana: 65, cd: 5, heal: [200, 400, 600], desc: 'ฮีลพวกเดียวกัน 200/400/600' },
  shield:    { name: 'โล่ศักดิ์สิทธิ์', key: 'W', target: 'self', mana: 25, cd: 35, dur: [10, 15, 20], desc: 'อมตะ 10/15/20 วิ' },
  devotion:  { name: 'ออร่าศรัทธา', key: 'E', target: 'passive', radius: 30, armor: [2, 4, 6], desc: 'พวกเดียวกันรอบตัวเกราะ +2/4/6' },
  resurrect: { name: 'ปลุกชีพ', key: 'R', target: 'self', ult: true, mana: 200, cd: 150, radius: 40, count: 6, desc: 'ชุบชีวิตทหารที่เพิ่งตายรอบตัว 6 ตัว' },
  blizzard:  { name: 'พายุหิมะ', key: 'Q', target: 'point', range: 40, mana: 75, cd: 6, radius: 9, waves: [4, 5, 6], dmg: [30, 40, 50], desc: 'หิมะตกเป็นวง 4/5/6 ระลอก ระลอกละ 30/40/50' },
  nova:      { name: 'ระเบิดน้ำแข็ง', key: 'W', target: 'enemy', range: 30, mana: 100, cd: 8, dmg: [70, 110, 150], radius: 7, dur: [4, 6, 8], desc: 'ระเบิดใส่เป้าหมายและรอบข้าง ทำให้ช้า' },
  brilliance:{ name: 'ออร่าปัญญา', key: 'E', target: 'passive', radius: 30, regen: [.75, 1.5, 2.25], desc: 'ฮีโร่และนักเวทรอบตัวฟื้นมานาเร็วขึ้น' },
  meteor:    { name: 'อุกกาบาต', key: 'R', target: 'point', ult: true, range: 40, mana: 200, cd: 90, radius: 12, dmg: [320], desc: 'อุกกาบาตตกใส่ 320 และสตัน 2 วิ (ทำลายอาคารได้)' },
  bolt:      { name: 'ค้อนสายฟ้า', key: 'Q', target: 'enemy', range: 24, mana: 75, cd: 9, dmg: [100, 225, 350], stun: [3, 4, 5], desc: 'ขว้างค้อน ดาเมจ 100/225/350 สตัน 3/4/5 วิ' },
  clap:      { name: 'ทุบแผ่นดิน', key: 'W', target: 'self', mana: 90, cd: 6, radius: [12, 13, 14], dmg: [60, 100, 140], dur: [5, 5, 6], desc: 'ทุบพื้นรอบตัว ดาเมจ + ทำให้ช้า' },
  bash:      { name: 'ทุบมึน', key: 'E', target: 'passive', chance: [.2, .3, .4], stun: 1.5, bonus: 25, desc: 'โอกาส 20/30/40% ตีแล้วสตัน 1.5 วิ +25 ดาเมจ' },
  avatar:    { name: 'ร่างยักษ์', key: 'R', target: 'self', ult: true, mana: 150, cd: 120, dur: [45], desc: 'ตัวใหญ่ขึ้น เกราะ +5 เลือด +500 ตี +20 นาน 45 วิ' }
};
export const ITEMS = {
  potion: { name: 'ยาฟื้นพลัง', gold: 150, use: { heal: 300 }, color: '#e05050', desc: 'ฟื้นเลือด 300' },
  mpot:   { name: 'ยามานา', gold: 120, use: { mana: 150 }, color: '#4a7ae0', desc: 'ฟื้นมานา 150' },
  tp:     { name: 'คัมภีร์กลับเมือง', gold: 300, use: { tp: true }, color: '#e8d8a0', desc: 'วาร์ปฮีโร่และทหารรอบตัวกลับศาลากลาง' },
  claws:  { name: 'กรงเล็บ +8', gold: 400, dmg: 8, color: '#c89b48', desc: 'ตีแรง +8' },
  ring:   { name: 'แหวนป้องกัน +3', gold: 300, armor: 3, color: '#a0c0d0', desc: 'เกราะ +3' },
  boots:  { name: 'รองเท้าเร็ว', gold: 250, speed: 2.5, color: '#8a6a44', desc: 'เดินเร็วขึ้น' },
  amulet: { name: 'จี้พลังชีวิต', gold: 350, hp: 250, color: '#60c080', desc: 'เลือดสูงสุด +250' },
  crown:  { name: 'มงกุฎอัสนี', gold: 0, hp: 300, armor: 3, dmg: 10, color: '#c9a2ff', desc: 'ของจากบอส: เลือด +300 เกราะ +3 ตี +10', loot: true }
};
export const SHOP_ITEMS = ['potion', 'mpot', 'tp', 'claws', 'ring', 'boots', 'amulet'];

/* ---------- neutral creeps and the boss ---------- */
Object.assign(UNITS, {
  bandit:  { name: 'โจรป่า', role: 'bandit', hp: 340, armor: 1, speed: 9, vision: 24, radius: 1.6, creep: true, bounty: 18, xp: 40,
    attack: { dmg: [11, 14], range: 1.4, cd: 1.4, hit: .38, anim: ['Sword_Regular_A', 'Sword_Regular_B'] } },
  banditA: { name: 'โจรนักธนู', role: 'banditA', hp: 260, armor: 0, speed: 9, vision: 26, radius: 1.6, creep: true, bounty: 18, xp: 40,
    attack: { dmg: [12, 15], range: 22, cd: 1.6, hit: .3, anim: 'Punch_Jab', missile: 'arrow' } },
  ogre:    { name: 'ยักษ์ป่า', role: 'ogre', hp: 1100, armor: 3, speed: 9, vision: 26, radius: 2.4, creep: true, bounty: 60, xp: 140, height: 8.6,
    attack: { dmg: [34, 42], range: 2, cd: 1.8, hit: .42, anim: ['Sword_Regular_A', 'Sword_Regular_C'] } },
  bat:     { name: 'ค้างคาวยักษ์', role: 'bat', hp: 320, armor: 0, speed: 11, vision: 24, radius: 1.7, creep: true, bounty: 18, xp: 40, creature: 'bat', csize: 4.2, cby: 'len', hover: 2.6, tint: '#8a62b8',
    attack: { dmg: [11, 15], range: 1.8, cd: 1.1, hit: .3 }, desc: 'ค้างคาวยักษ์บินต่ำ กัดเร็ว' },
  whelp:   { name: 'ลูกมังกรไฟ', role: 'whelp', hp: 1050, armor: 3, speed: 10, vision: 28, radius: 2.6, creep: true, bounty: 60, xp: 140, creature: 'dragon', csize: 7.5, cby: 'len', hover: 3.2, tint: '#ff7a3a',
    attack: { dmg: [30, 38], range: 16, cd: 1.9, hit: .45, missile: 'orbF', splash: 3 }, desc: 'ลูกมังกรพ่นลูกไฟ ระเบิดเป็นวง' },
  golem:   { name: 'มังกรอัสนี (บอส)', hp: 4800, armor: 6, speed: 8, vision: 32, radius: 5, creep: true, boss: true, bounty: 400, xp: 900,
    creature: 'dragon', csize: 26, cby: 'len', hover: 5.5, tint: '#8a4cff', breath: { dmg: 70, len: 24, width: 5, cd: 9 },   /* Dec 2026: the boss is a great storm dragon that circles its island */
    attack: { dmg: [70, 90], range: 12, cd: 2.2, hit: .5, splash: 6, missile: 'orbF' }, desc: 'มังกรยักษ์เฝ้าเกาะกลาง พ่นไฟเป็นแนวยาว' }
});
/* neutral camps (Dec 2026): giant bats, and a fire whelp leading bats at the bigger camps (they hover, but stay hittable by melee) */
export const CAMP_UNITS = { 2: ['bat', 'bat', 'bat'], 3: ['whelp', 'bat', 'bat'] };

/* ================= ORCS ================= */
const SMITH_RES = BUILDINGS.smith.research, LUMBER_RES = BUILDINGS.lumber.research;
Object.assign(BUILDINGS, {
  greathall:  { name: 'โถงใหญ่', key: 'T', gold: 385, wood: 185, time: 60, size: 20, hp: 1500, armor: 5, orc: true, pop: 12, drop: ['gold', 'wood'], tier: 1, vision: 55, trains: ['peon'], upgrades: [{ to: 'stronghold', key: 'U', gold: 315, wood: 190, time: 60, req: 'obarracks' }], desc: 'ผลิตพีออน รับทองและไม้ ให้ประชากร +12' },
  stronghold: { name: 'ป้อมออร์ค', gold: 700, wood: 375, time: 60, size: 20, hp: 2000, armor: 5, orc: true, pop: 12, drop: ['gold', 'wood'], tier: 2, vision: 60, trains: ['peon'], upgrades: [{ to: 'fortress', key: 'U', gold: 325, wood: 230, time: 70, req: 'lodge' }], desc: 'Tier 2 · ปลดล็อกกระท่อมวิญญาณ โรงจักรกล' },
  fortress:   { name: 'ป้อมปราการออร์ค', gold: 1025, wood: 605, time: 70, size: 20, hp: 2500, armor: 6, orc: true, pop: 12, drop: ['gold', 'wood'], tier: 3, vision: 65, trains: ['peon'], desc: 'Tier 3 · ปลดล็อกเทารีนและรังไวเวิร์น' },
  burrow:     { name: 'โพรงออร์ค', key: 'F', gold: 140, wood: 40, time: 30, size: 10, hp: 700, armor: 5, orc: true, pop: 30, tier: 1, vision: 20, attack: { dmg: [8, 10], range: 20, cd: 2, missile: 'spear' }, desc: 'เพิ่มประชากร +10 · ยิงหอกป้องกันตัวได้' },
  obarracks:  { name: 'ค่ายนักรบ', key: 'B', gold: 180, wood: 50, time: 45, size: 14, hp: 1200, armor: 5, orc: true, tier: 1, vision: 26, trains: ['grunt', 'headhunter', 'tauren'], desc: 'ผลิตกรันท์ โทรลล่าหัว และเทารีน' },
  warmill:    { name: 'โรงไม้สงคราม', key: 'L', gold: 120, wood: 0, time: 40, size: 12, hp: 900, armor: 5, orc: true, drop: ['wood'], tier: 1, vision: 24, research: LUMBER_RES, desc: 'จุดส่งไม้ · วิจัยขวานคม' },
  forge:      { name: 'โรงหลอมศึก', key: 'S', gold: 140, wood: 60, time: 45, size: 12, hp: 1000, armor: 5, orc: true, tier: 1, vision: 24, research: SMITH_RES, desc: 'วิจัยอาวุธและเกราะ' },
  otower:     { name: 'หอเฝ้าระวัง', key: 'O', gold: 110, wood: 80, time: 30, size: 6, hp: 600, armor: 5, orc: true, tier: 1, vision: 52, attack: { dmg: [18, 22], range: 32, cd: 1.1, missile: 'spear' }, desc: 'หอยิงหอกในตัว' },
  oaltar:     { name: 'แท่นพายุ', key: 'A', gold: 180, wood: 50, time: 45, size: 12, hp: 900, armor: 5, orc: true, tier: 1, vision: 24, trains: ['blademaster', 'farseer', 'chieftain'], desc: 'เรียกฮีโร่ออร์คและชุบชีวิต' },
  voodoo:     { name: 'ร้านวูดู', key: 'V', gold: 130, wood: 30, time: 40, size: 12, hp: 800, armor: 5, orc: true, tier: 1, vision: 24, shop: true, desc: 'ขายไอเทมให้ฮีโร่ที่ยืนใกล้ร้าน' },
  lodge:      { name: 'กระท่อมวิญญาณ', key: 'C', gold: 150, wood: 150, time: 55, size: 12, hp: 1000, armor: 5, orc: true, tier: 2, vision: 24, trains: ['witch', 'shaman'], desc: 'ผลิตหมอผี (ฮีล) และชาแมน (บัฟกระหายเลือด)' },
  siegeworks: { name: 'โรงจักรกลออร์ค', key: 'W', gold: 140, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, orc: true, tier: 2, vision: 24, trains: ['demolisher'], desc: 'ผลิตเครื่องทุบ ทำลายอาคาร' },
  roost:      { name: 'รังไวเวิร์น', key: 'G', gold: 150, wood: 140, time: 60, size: 12, hp: 1000, armor: 5, orc: true, tier: 3, vision: 30, trains: ['wyvern'], desc: 'ผลิตไวเวิร์น สัตว์บินขว้างหอก' }
});
Object.assign(UNITS, {
  peon:       { ...UNITS.peasant, height: 2.05, name: 'พีออน', role: 'peon', hp: 250, desc: 'คนงานออร์ค ขุดทอง ตัดไม้ สร้างอาคาร' },
  grunt:      { name: 'กรันท์', key: 'G', gold: 190, wood: 0, time: 24, pop: 3, hp: 640, armor: 1, speed: 10, vision: 26, radius: 1.8, role: 'grunt', height: 6,
    attack: { dmg: [17, 20], range: 1.5, cd: 1.5, hit: .4, anim: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'] }, desc: 'นักรบออร์คเลือดหนา ตีแรง' },
  headhunter: { name: 'โทรลล่าหัว', key: 'H', gold: 150, wood: 25, time: 22, pop: 2, hp: 320, armor: 0, speed: 10, vision: 30, radius: 1.6, role: 'headhunter', height: 6.2,
    attack: { dmg: [20, 24], range: 24, cd: 1.6, hit: .3, anim: 'Punch_Jab', missile: 'spear' }, desc: 'โทรลขว้างหอก ยิงไกล ตีบินได้' },
  tauren:     { name: 'เทารีน', key: 'T', gold: 280, wood: 80, time: 34, pop: 5, hp: 1150, armor: 3, speed: 10.5, vision: 28, radius: 2.3, role: 'tauren', tier: 3, req: 'forge', height: 8,
    attack: { dmg: [32, 38], range: 2, cd: 1.9, hit: .42, anim: ['Sword_Regular_A', 'Sword_Regular_C'], splash: 3 }, desc: 'ยักษ์วัว ฟาดโดนหลายตัว' },
  witch:      { name: 'หมอผีโทรล', key: 'D', gold: 140, wood: 20, time: 22, pop: 2, hp: 260, armor: 0, speed: 10, vision: 28, radius: 1.6, role: 'witch', tier: 2,
    attack: { dmg: [9, 11], range: 18, cd: 1.8, hit: .35, anim: 'Punch_Jab', missile: 'orbG' }, heal: { amt: 40, range: 28, cd: 1.5 }, desc: 'ฮีลพวกเดียวกันอัตโนมัติ' },
  shaman:     { name: 'ชาแมน', key: 'S', gold: 140, wood: 25, time: 24, pop: 2, hp: 300, armor: 0, speed: 10, vision: 30, radius: 1.7, role: 'shaman', tier: 2,
    attack: { dmg: [11, 13], range: 22, cd: 1.7, hit: .35, anim: 'Punch_Jab', missile: 'orbB' }, lust: { range: 24, cd: 7, dur: 20 }, desc: 'ร่ายกระหายเลือดให้พวกที่กำลังสู้: ตีเร็ว +40% เดินเร็วขึ้น' },
  demolisher: { ...UNITS.catapult, name: 'เครื่องทุบออร์ค', key: 'C', tier: 2, desc: 'ยิงไฟระยะไกล แรงกับอาคาร 2.5 เท่า' },
  wyvern:     { name: 'ไวเวิร์น', key: 'W', gold: 265, wood: 40, time: 32, pop: 4, hp: 600, armor: 0, speed: 16, vision: 34, radius: 2.4, flying: true, tier: 3, creature: 'dragon', csize: 9,
    attack: { dmg: [30, 36], range: 18, cd: 1.8, hit: .35, missile: 'spear' }, desc: 'สัตว์บินขว้างหอก ตีได้ทั้งพื้นและอากาศ' },
  spiritwolf: { name: 'สัตว์วิญญาณ', hp: 260, armor: 0, speed: 13, vision: 26, radius: 1.6, pop: 0, summon: true, creature: 'raptor', csize: 3.2, ghost: '#5a9aff',
    attack: { dmg: [12, 15], range: 1.4, cd: 1.3, hit: .35 }, desc: 'อัญเชิญชั่วคราว 60 วิ' },
  blademaster:{ ...HERO, name: 'จอมดาบ', key: 'B', role: 'blademaster', kay: 'orcblade', voice: 'fighter', passive: 'warblood', hp: 680, armor: 3, speed: 11, vision: 32, mana: 225, regen: .5,
    grow: { hp: 105, mana: 40, dmg: 3.6, armor: .35 }, attack: { dmg: [27, 36], range: 1.8, cd: 1.5, hit: .4, anim: ['Melee_2H_Attack_Slice', 'Melee_2H_Attack_Chop', 'Melee_2H_Attack_Spin'] },
    abilities: ['bmspin', 'bmdash', 'bmwind', 'bmstorm', 'bmomni'], desc: 'นักดาบประชิด หมุนดาบ พุ่งทะลวง หายตัว · ติดตัว: ยิ่งเลือดน้อยยิ่งตีแรง สูงสุด +30%' },
  farseer:    { ...HERO, name: 'ผู้หยั่งรู้', key: 'F', role: 'farseer', kay: 'orcseer', voice: 'mage', passive: 'blaze', hp: 470, armor: 1, speed: 10.5, vision: 34, mana: 300, regen: .9,
    grow: { hp: 72, mana: 58, dmg: 2.5, armor: .2 }, attack: { dmg: [21, 27], range: 24, cd: 1.7, hit: .35, anim: 'Ranged_Magic_Shoot', missile: 'orbB' },
    abilities: ['fsbolt', 'fsring', 'fsdrain', 'fsquake', 'fsstorm'], desc: 'จอมเวทสายฟ้าและแผ่นดิน ยิงไกล วงกว้าง · ติดตัว: ทุกสกิลทำให้ศัตรูไหม้ 3 วิ' },
  chieftain:  { ...HERO, name: 'หัวหน้าเทารีน', key: 'C', role: 'chieftain', kay: 'orcchief', voice: 'tank', passive: 'ironhide', hp: 780, armor: 5, speed: 10.5, vision: 30, mana: 230, regen: .6, height: 7.6, radius: 2.2,
    grow: { hp: 120, mana: 38, dmg: 3.2, armor: .35 }, attack: { dmg: [26, 36], range: 2, cd: 1.7, hit: .42, anim: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },
    abilities: ['tccharge', 'tcroar', 'tcshock', 'tcstomp', 'tcrage'], desc: 'แทงค์ยักษ์วัว พุ่งชน ยั่วศัตรู คลื่นกระแทก กระทืบพื้น · ติดตัว: เลือดต่ำกว่า 30% ได้โล่ 15% (ทุก 60 วิ)' }
});
Object.assign(ABILITIES, {
  windwalk:   { name: 'ก้าวลม', key: 'Q', target: 'self', mana: 75, cd: 5, dur: [12, 18, 24], bonus: [40, 70, 100], desc: 'ล่องหน เดินเร็วขึ้น ฟันครั้งแรกแรงขึ้น 40/70/100' },
  crit:       { name: 'ฟันคริติคอล', key: 'W', target: 'passive', chance: .15, mult: [2, 3, 4], desc: 'โอกาส 15% ฟันแรง x2/x3/x4' },
  evasion:    { name: 'หลบหลีก', key: 'E', target: 'passive', chance: [.1, .15, .2], desc: 'โอกาส 10/15/20% หลบการโจมตี' },
  bladestorm: { name: 'พายุใบมีด', key: 'R', target: 'self', ult: true, mana: 200, cd: 120, dur: [6], dmg: [55], radius: 8, desc: 'หมุนดาบ 6 วิ ฟันทุกตัวรอบตัว และไม่โดนเวท' },
  chain:      { name: 'สายฟ้าโซ่', key: 'Q', target: 'enemy', range: 30, mana: 120, cd: 9, dmg: [85, 125, 180], bounce: 4, desc: 'สายฟ้ากระโดดใส่ศัตรู 5 ตัว' },
  wolves:     { name: 'อัญเชิญสัตว์วิญญาณ', key: 'W', target: 'self', mana: 100, cd: 30, count: [1, 2, 3], life: 60, desc: 'เรียกสัตว์วิญญาณ 1/2/3 ตัว อยู่ 60 วิ' },
  farsight:   { name: 'ตาทิพย์', key: 'E', target: 'point', range: 9999, mana: 50, cd: 15, radius: [40, 55, 70], dur: 8, desc: 'มองเห็นพื้นที่ใดก็ได้ 8 วิ' },
  quake:      { name: 'แผ่นดินไหว', key: 'R', target: 'point', ult: true, range: 40, mana: 150, cd: 90, radius: 15, waves: [12], dmg: [12], desc: 'พื้นสั่น 12 วิ ทำให้ช้าและพังอาคาร' },
  shockwave:  { name: 'คลื่นกระแทก', key: 'Q', target: 'point', range: 32, mana: 100, cd: 8, dmg: [75, 130, 200], desc: 'คลื่นพุ่งเป็นแนวตรง ดาเมจ 75/130/200' },
  stomp:      { name: 'กระทืบสะเทือน', key: 'W', target: 'self', mana: 90, cd: 8, radius: [10, 11, 12], dmg: [40, 70, 100], stun: [2, 3, 4], desc: 'กระทืบพื้น ดาเมจ + สตัน 2/3/4 วิ' },
  endurance:  { name: 'ออร่าอดทน', key: 'E', target: 'passive', radius: 30, as: [.1, .2, .3], ms: [.05, .1, .15], desc: 'พวกเดียวกันรอบตัวตีเร็ว +10/20/30% เดินเร็วขึ้น' },
  reincarnate:{ name: 'คืนชีพ', key: 'R', target: 'passive', ult: true, cd: 240, desc: 'ตายแล้วฟื้นที่เดิมหลัง 5 วิ (ทุก 240 วิ)' }
});

/* ================= DEMONS (undead legion) ================= */
Object.assign(BUILDINGS, {
  necropolis: { name: 'นครมรณะ', key: 'T', gold: 385, wood: 185, time: 60, size: 20, hp: 1500, armor: 5, demon: true, pop: 12, drop: ['gold', 'wood'], tier: 1, vision: 55, trains: ['acolyte'], upgrades: [{ to: 'halls', key: 'U', gold: 315, wood: 190, time: 60, req: 'crypt' }], desc: 'ผลิตสาวกลัทธิ รับทองและไม้ ให้ประชากร +12' },
  halls:      { name: 'โถงแห่งความตาย', gold: 700, wood: 375, time: 60, size: 20, hp: 2000, armor: 5, demon: true, pop: 12, drop: ['gold', 'wood'], tier: 2, vision: 60, trains: ['acolyte'], upgrades: [{ to: 'citadel', key: 'U', gold: 325, wood: 230, time: 70, req: 'temple' }], desc: 'Tier 2 · ปลดล็อกวิหารมืดและโรงเชือด' },
  citadel:    { name: 'ป้อมทมิฬ', gold: 1025, wood: 605, time: 70, size: 20, hp: 2500, armor: 6, demon: true, pop: 12, drop: ['gold', 'wood'], tier: 3, vision: 65, trains: ['acolyte'], desc: 'Tier 3 · ปลดล็อกอสูรเย็บและสุสานมังกร' },
  ziggurat:   { name: 'ซิกกูแรต', key: 'F', gold: 150, wood: 50, time: 30, size: 10, hp: 650, armor: 5, demon: true, pop: 30, tier: 1, vision: 26, desc: 'เพิ่มประชากร +10' },
  crypt:      { name: 'สุสานใต้ดิน', key: 'B', gold: 200, wood: 50, time: 45, size: 14, hp: 1200, armor: 5, demon: true, tier: 1, vision: 26, trains: ['skeleton', 'cultist', 'abom'], desc: 'ผลิตทหารโครงกระดูก นักธนูลัทธิ และอสูรเย็บ' },
  graveyard:  { name: 'ลานหลุมศพ', key: 'L', gold: 120, wood: 0, time: 40, size: 12, hp: 900, armor: 5, demon: true, drop: ['wood'], tier: 1, vision: 24, research: LUMBER_RES, desc: 'จุดส่งไม้ · วิจัยขวานคม' },
  dforge:     { name: 'เตาหลอมวิญญาณ', key: 'S', gold: 140, wood: 60, time: 45, size: 12, hp: 1000, armor: 5, demon: true, tier: 1, vision: 24, research: SMITH_RES, desc: 'วิจัยอาวุธและเกราะ' },
  dtower:     { name: 'หอวิญญาณ', key: 'O', gold: 120, wood: 80, time: 30, size: 6, hp: 600, armor: 5, demon: true, tier: 1, vision: 52, attack: { dmg: [17, 21], range: 32, cd: 1.1, missile: 'orbP' }, desc: 'หอยิงลูกวิญญาณ' },
  daltar:     { name: 'แท่นทมิฬ', key: 'A', gold: 180, wood: 50, time: 45, size: 12, hp: 900, armor: 5, demon: true, tier: 1, vision: 24, trains: ['deathknight', 'lich', 'dreadlord'], desc: 'เรียกฮีโร่ปีศาจและชุบชีวิต' },
  tomb:       { name: 'สุสานโบราณ', key: 'V', gold: 130, wood: 30, time: 40, size: 12, hp: 800, armor: 5, demon: true, tier: 1, vision: 24, shop: true, desc: 'ขายไอเทมให้ฮีโร่ที่ยืนใกล้ร้าน' },
  temple:     { name: 'วิหารมืด', key: 'C', gold: 155, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, demon: true, tier: 2, vision: 24, trains: ['necro', 'banshee'], desc: 'ผลิตเนโครแมนเซอร์ (ปลุกศพ) และแบนชี (สาปให้ช้า)' },
  slaughter:  { name: 'โรงเชือด', key: 'W', gold: 140, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, demon: true, tier: 2, vision: 24, trains: ['wagon'], desc: 'ผลิตรถขนศพ ขว้างศพทุบอาคาร' },
  boneyard:   { name: 'สุสานมังกร', key: 'G', gold: 150, wood: 150, time: 60, size: 12, hp: 1000, armor: 5, demon: true, tier: 3, vision: 30, trains: ['wyrm'], desc: 'ผลิตมังกรน้ำแข็ง พ่นลมเย็นวงกว้าง' }
});
Object.assign(UNITS, {
  acolyte:  { ...UNITS.peasant, height: 2.05, name: 'สาวกลัทธิ', role: 'acolyte', hp: 220, desc: 'คนงานปีศาจ ขุดทอง ตัดไม้ สร้างอาคาร' },
  skeleton: { name: 'ทหารโครงกระดูก', key: 'K', gold: 130, wood: 0, time: 18, pop: 2, hp: 400, armor: 1, speed: 11.5, vision: 26, radius: 1.6, creature: 'skeleton', csize: 2.8,
    attack: { dmg: [12, 14], range: 1.4, cd: 1.2, hit: .4 }, desc: 'นักรบกระดูก ถูก เร็ว ตีถี่' },
  cultist:  { name: 'นักธนูลัทธิมืด', height: 2.8, key: 'R', gold: 165, wood: 30, time: 22, pop: 2, hp: 300, armor: 0, speed: 10, vision: 30, radius: 1.6, role: 'cultist',
    attack: { dmg: [18, 22], range: 26, cd: 1.5, hit: .3, anim: 'Punch_Jab', missile: 'orbP' }, desc: 'ยิงลูกธนูมืดระยะไกล ตีบินได้' },
  abom:     { name: 'อสูรเย็บ', key: 'A', gold: 260, wood: 70, time: 32, pop: 4, hp: 1100, armor: 2, speed: 10, vision: 26, radius: 2.4, role: 'abom', tier: 3, req: 'dforge', height: 3.7,
    attack: { dmg: [30, 36], range: 2, cd: 1.8, hit: .42, anim: ['Sword_Regular_A', 'Sword_Regular_C'], splash: 3 }, desc: 'ยักษ์ศพเย็บ ฟาดโดนหลายตัว' },
  necro:    { name: 'เนโครแมนเซอร์', height: 2.8, key: 'N', gold: 145, wood: 15, time: 22, pop: 2, hp: 260, armor: 0, speed: 10, vision: 28, radius: 1.6, role: 'necro', tier: 2,
    attack: { dmg: [9, 11], range: 20, cd: 1.8, hit: .35, anim: 'Punch_Jab', missile: 'orbG' }, raise: { range: 26, cd: 9, count: 2, life: 45 }, desc: 'ปลุกศพรอบตัวเป็นโครงกระดูก 2 ตัวอัตโนมัติ' },
  banshee:  { name: 'แบนชี', height: 2.85, key: 'B', gold: 145, wood: 20, time: 22, pop: 2, hp: 260, armor: 0, speed: 11, vision: 30, radius: 1.6, role: 'banshee', tier: 2,
    attack: { dmg: [11, 13], range: 22, cd: 1.7, hit: .35, anim: 'Punch_Jab', missile: 'orbB' }, slow: { range: 24, cd: 6, dur: 8 }, desc: 'สาปศัตรูให้ช้าลงครึ่งหนึ่ง' },
  wagon:    { ...UNITS.catapult, name: 'รถขนศพ', key: 'M', tier: 2, desc: 'ขว้างศพไกลมาก แรงกับอาคาร 2.5 เท่า' },
  wyrm:     { name: 'มังกรน้ำแข็ง', key: 'F', gold: 360, wood: 100, time: 40, pop: 6, hp: 1100, armor: 1, speed: 13, vision: 34, radius: 2.8, flying: true, tier: 3, creature: 'dragon', csize: 12, tint: '#bfe4ff',
    attack: { dmg: [60, 70], range: 16, cd: 2.4, hit: .4, missile: 'orbB', splash: 4, chill: 4 }, desc: 'พ่นลมเย็นวงกว้าง ทำให้ช้า' },
  skelsum:  { name: 'โครงกระดูกคืนชีพ', hp: 220, armor: 0, speed: 11, vision: 24, radius: 1.5, pop: 0, summon: true, creature: 'skeleton', csize: 2.6, attack: { dmg: [10, 12], range: 1.4, cd: 1.3, hit: .4 }, desc: 'อยู่ชั่วคราว 45 วิ' },
  deathknight:{ ...HERO, name: 'ขุนศึกกระดูก', key: 'D', role: 'deathknight', kay: 'skwar', voice: 'tank', passive: 'undying', hp: 720, armor: 5, speed: 10.5, vision: 32, mana: 240, regen: .6,
    grow: { hp: 115, mana: 40, dmg: 3, armor: .35 }, attack: { dmg: [24, 34], range: 1.8, cd: 1.5, hit: .38, anim: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal'] },
    abilities: ['skbash', 'skscream', 'skhook', 'sksoul', 'skking'], desc: 'แทงค์โครงกระดูก พุ่งชน เกี่ยวศัตรู ทุบลอย · ติดตัว: เลือดหมดครั้งแรกทุก 90 วิ ฟื้นขึ้นมาพร้อมเลือด 25%' },
  lich:     { ...HERO, name: 'จอมเวทกระดูก', key: 'L', role: 'lich', kay: 'skmage', voice: 'fighter', passive: 'curse', hp: 450, armor: 1, speed: 10.5, vision: 34, mana: 300, regen: .9,
    grow: { hp: 70, mana: 60, dmg: 2.5, armor: .2 }, attack: { dmg: [20, 26], range: 24, cd: 1.7, hit: .35, anim: 'Ranged_Magic_Shoot', missile: 'orbG' },
    abilities: ['skskull', 'skcircle', 'skdrain', 'skhands', 'sksouls'], desc: 'เวทคำสาปและพิษ ยิงไกล · ติดตัว: ทุกสกิลทำให้ศัตรูติดพิษสะสม' },
  dreadlord:{ ...HERO, name: 'เงามรณะ', key: 'R', role: 'dreadlord', kay: 'skrogue', voice: 'marksman', passive: 'backstab', hp: 560, armor: 2, speed: 11.5, vision: 32, mana: 240, regen: .6,
    grow: { hp: 90, mana: 40, dmg: 3.5, armor: .3 }, attack: { dmg: [24, 32], range: 1.7, cd: 1.3, hit: .32, anim: ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'] },
    abilities: ['skpierce', 'sksmoke', 'skknives', 'skmark', 'skshadow'], desc: 'นักฆ่าลอบกัด ล่องหน พุ่งแทง ประทับตรา · ติดตัว: ตีจากด้านหลังแรงขึ้น 25%' }
});
Object.assign(ABILITIES, {
  skbash:   { name: 'โล่กระแทก', key: 'Q', target: 'point', range: 20, mana: 60, cd: 8, dmg: [70, 120, 170], stun: [.8, .9, 1], desc: 'พุ่งชนด้วยโล่ ศัตรูในแนว 70/120/170 สตั้น 0.8/0.9/1 วิ' },
  skscream: { name: 'เสียงคำรามสยอง', key: 'W', target: 'self', mana: 70, cd: 12, radius: 13, dmg: [50, 90, 130], dur: [3, 3.5, 4], desc: 'ศัตรูรอบตัว 50/90/130 ช้าลงและตีเบาลง 30% นาน 3/3.5/4 วิ' },
  skhook:   { name: 'โซ่วิญญาณ', key: 'E', target: 'point', range: 30, mana: 75, cd: 12, dmg: [60, 110, 160], stun: [.6, .8, 1], desc: 'เหวี่ยงโซ่วิญญาณ เกี่ยวศัตรูตัวแรกดึงเข้ามา 60/110/160 แล้วสตั้น' },
  sksoul:   { name: 'ขวานพิฆาตวิญญาณ', key: 'R', target: 'point', ult: true, range: 24, mana: 150, cd: 90, radius: 11, dmg: [260], desc: 'กระโดดฟันพื้น 260 ศัตรูรอบจุดตกลอยขึ้น 1 วิ' },
  skking:   { name: 'ราชันย์อมตะ', key: 'T', target: 'self', ult2: true, mana: 175, cd: 120, dur: [3], desc: 'ล้างสตั้น ไม่ตาย 3 วิ และดูดเลือด 40% จากดาเมจที่ทำนาน 5 วิ (เรียนได้เลเวล 10)' },
  skskull:  { name: 'กะโหลกพิษ', key: 'Q', target: 'point', range: 30, mana: 70, cd: 6, radius: 6, dmg: [70, 120, 170], desc: 'ยิงกะโหลกพิษ 70/120/170 ระเบิดเป็นแอ่งพิษบนพื้น 3 วิ' },
  skcircle: { name: 'วงคำสาป', key: 'W', target: 'point', range: 30, mana: 80, cd: 12, radius: 8, dmg: [60, 100, 140], dur: [1.5, 2, 2.5], desc: 'วงเวทคำสาป 60/100/140 ฮีโร่ศัตรูในวงใช้สกิลไม่ได้ 1.5/2/2.5 วิ' },
  skdrain:  { name: 'ดูดชีวา', key: 'E', target: 'enemy', range: 24, mana: 75, cd: 10, dmg: [20, 30, 40], desc: 'ลำแสงดูดเลือดเป้าหมาย 2 วิ (8 ครั้ง ครั้งละ 20/30/40) ฮีโร่ฟื้นเลือดตามดาเมจ' },
  skhands:  { name: 'มือคนตาย', key: 'R', target: 'point', ult: true, range: 36, mana: 150, cd: 90, radius: 13, dmg: [260], stun: [1.5], desc: 'มือผีโผล่จากดินทั้งพื้นที่ 260 ศัตรูถูกตรึง 1.5 วิ' },
  sksouls:  { name: 'พายุวิญญาณ', key: 'T', target: 'self', ult2: true, mana: 175, cd: 120, radius: 28, dmg: [200], desc: 'วิญญาณ 6 ดวงวนรอบตัวแล้วพุ่งไล่ศัตรูใกล้ ๆ ดวงละ 200 (เรียนได้เลเวล 10)' },
  skpierce: { name: 'แทงทะลวง', key: 'Q', target: 'point', range: 18, mana: 55, cd: 7, dmg: [80, 140, 200], desc: 'พุ่งแทงทะลุแนว ศัตรูทุกตัวในแนวโดน 80/140/200' },
  sksmoke:  { name: 'ม่านควัน', key: 'W', target: 'self', mana: 60, cd: 14, dur: [2, 3, 4], desc: 'ล่องหน 2/3/4 วิ วิ่งเร็วขึ้น 40%' },
  skknives: { name: 'มีดพิษสามเล่ม', key: 'E', target: 'point', range: 26, mana: 70, cd: 8, dmg: [60, 100, 140], desc: 'ปามีด 3 เล่มเป็นพัด 60/100/140 ติดพิษและช้า' },
  skmark:   { name: 'ตราประหาร', key: 'R', target: 'enemy', ult: true, range: 20, mana: 125, cd: 75, dmg: [250], desc: 'ประทับตราศัตรู 2.5 วิ แล้วระเบิด 250 แรงขึ้นตามเลือดที่หายไป (สูงสุด 2.5 เท่า)' },
  skshadow: { name: 'ร้อยเงา', key: 'T', target: 'self', ult2: true, mana: 175, cd: 110, radius: 20, dmg: [180], desc: 'วาปฟันต่อเนื่อง 4 เป้าใกล้ ๆ ทีละตัว ตัวละ 180 (เรียนได้เลเวล 10)' }
});
Object.assign(ABILITIES, {
  coil:     { name: 'ขดมรณะ', key: 'Q', target: 'enemy', range: 28, mana: 75, cd: 6, dmg: [100, 200, 300], desc: 'ยิงพลังมรณะใส่ศัตรู 100/200/300' },
  darkaura: { name: 'ออร่าทมิฬ', key: 'W', target: 'passive', mech: 'devotion', radius: 30, armor: [2, 4, 6], desc: 'พวกเดียวกันรอบตัวเกราะ +2/4/6' },
  unholy:   { name: 'ออร่าอสุรา', key: 'E', target: 'passive', mech: 'endurance', radius: 30, as: [0, 0, 0], ms: [.1, .2, .3], hpregen: [1, 2, 3], desc: 'พวกเดียวกันเดินเร็วขึ้น ฟื้นเลือดเอง' },
  animate:  { name: 'ปลุกกองทัพศพ', key: 'R', target: 'self', mech: 'resurrect', ult: true, mana: 175, cd: 150, radius: 40, count: 6, desc: 'ปลุกทหารที่เพิ่งตายรอบตัว 6 ตัว' },
  frost:    { name: 'ระเบิดหิมะ', key: 'Q', target: 'enemy', mech: 'nova', range: 30, mana: 100, cd: 8, dmg: [70, 110, 150], radius: 7, dur: [4, 6, 8], desc: 'ระเบิดใส่เป้าหมายและรอบข้าง ทำให้ช้า' },
  icestorm: { name: 'พายุน้ำแข็ง', key: 'W', target: 'point', mech: 'blizzard', range: 40, mana: 75, cd: 6, radius: 9, waves: [4, 5, 6], dmg: [30, 40, 50], desc: 'น้ำแข็งตกเป็นวง 4/5/6 ระลอก' },
  darkmind: { name: 'ออร่าความมืด', key: 'E', target: 'passive', mech: 'brilliance', radius: 30, regen: [.75, 1.5, 2.25], desc: 'ฮีโร่รอบตัวฟื้นมานาเร็วขึ้น' },
  decay:    { name: 'มรณะและผุพัง', key: 'R', target: 'point', mech: 'quake', ult: true, range: 40, mana: 175, cd: 90, radius: 14, waves: [10], dmg: [30], desc: 'พื้นเน่า 10 วิ ดาเมจทุกตัวและอาคาร' },
  swarm:    { name: 'ฝูงค้างคาว', key: 'Q', target: 'point', mech: 'shockwave', range: 32, mana: 110, cd: 9, dmg: [75, 125, 175], desc: 'ปล่อยฝูงค้างคาวเป็นแนวตรง' },
  sleep:    { name: 'สะกดหลับ', key: 'W', target: 'enemy', mech: 'bolt', missile: 'orbP', range: 26, mana: 50, cd: 8, dmg: [10, 10, 10], stun: [4, 6, 8], desc: 'สะกดศัตรูหลับ 4/6/8 วิ' },
  vamp:     { name: 'ออร่าดูดเลือด', key: 'E', target: 'passive', mech: 'vamp', radius: 30, steal: [.15, .25, .35], desc: 'พวกประชิดรอบตัวดูดเลือด 15/25/35%' },
  inferno:  { name: 'อุกกาบาตนรก', key: 'R', target: 'point', mech: 'meteor', ult: true, range: 40, mana: 175, cd: 90, radius: 12, dmg: [300], desc: 'ไฟนรกตกใส่ 300 และสตัน 2 วิ' }
});

/* ================= ELVES (night elves of the forest) ================= */
Object.assign(BUILDINGS, {
  treelife:     { name: 'ต้นไม้แห่งชีวิต', key: 'T', gold: 340, wood: 185, time: 60, size: 20, hp: 1500, armor: 5, elf: true, pop: 12, drop: ['gold', 'wood'], tier: 1, vision: 55, trains: ['wisp'], upgrades: [{ to: 'treeages', key: 'U', gold: 320, wood: 180, time: 60, req: 'ancientwar' }], desc: 'ผลิตผู้เก็บเกี่ยว รับทองและไม้ ให้ประชากร +12' },
  treeages:     { name: 'ต้นไม้แห่งยุคสมัย', gold: 660, wood: 365, time: 60, size: 20, hp: 2000, armor: 5, elf: true, pop: 12, drop: ['gold', 'wood'], tier: 2, vision: 60, trains: ['wisp'], upgrades: [{ to: 'treeeternity', key: 'U', gold: 330, wood: 200, time: 70, req: 'lore' }], desc: 'Tier 2 · ปลดล็อกบรรพไม้แห่งความรู้ โรงจักรจันทรา' },
  treeeternity: { name: 'ต้นไม้นิรันดร์', gold: 990, wood: 565, time: 70, size: 20, hp: 2500, armor: 6, elf: true, pop: 12, drop: ['gold', 'wood'], tier: 3, vision: 65, trains: ['wisp'], desc: 'Tier 3 · ปลดล็อกยักษ์ภูผาและค้างคาวจันทรา' },
  moonwell:     { name: 'บ่อจันทรา', key: 'F', gold: 160, wood: 40, time: 30, size: 10, hp: 600, armor: 5, elf: true, pop: 30, wellHeal: 4, tier: 1, vision: 24, desc: 'เพิ่มประชากร +10 · ฟื้นเลือดพวกเดียวกันรอบบ่อ' },
  ancientwar:   { name: 'บรรพไม้แห่งสงคราม', key: 'B', gold: 170, wood: 60, time: 45, size: 14, hp: 1200, armor: 5, elf: true, tier: 1, vision: 26, trains: ['sentinel', 'earcher', 'giant'], desc: 'ผลิตผู้พิทักษ์ นักธนูเอลฟ์ และยักษ์ภูผา' },
  grove:        { name: 'ลานไม้จันทร์', key: 'L', gold: 120, wood: 0, time: 40, size: 12, hp: 900, armor: 5, elf: true, drop: ['wood'], tier: 1, vision: 24, research: LUMBER_RES, desc: 'จุดส่งไม้ · วิจัยขวานคม' },
  hunterhall:   { name: 'โถงนักล่า', key: 'S', gold: 140, wood: 60, time: 45, size: 12, hp: 1000, armor: 5, elf: true, tier: 1, vision: 24, research: SMITH_RES, desc: 'วิจัยอาวุธและเกราะ' },
  etower:       { name: 'บรรพไม้ผู้พิทักษ์', key: 'O', gold: 130, wood: 80, time: 30, size: 6, hp: 650, armor: 5, elf: true, tier: 1, vision: 52, attack: { dmg: [19, 23], range: 32, cd: 1.2, missile: 'rock' }, desc: 'ต้นไม้ขว้างก้อนหิน' },
  ealtar:       { name: 'แท่นผู้เฒ่า', key: 'A', gold: 180, wood: 50, time: 45, size: 12, hp: 900, armor: 5, elf: true, tier: 1, vision: 24, trains: ['demonhunter', 'priestess', 'keeper'], desc: 'เรียกฮีโร่เอลฟ์และชุบชีวิต' },
  eshop:        { name: 'บรรพไม้แห่งสิ่งมหัศจรรย์', key: 'V', gold: 130, wood: 30, time: 40, size: 12, hp: 800, armor: 5, elf: true, tier: 1, vision: 24, shop: true, desc: 'ขายไอเทมให้ฮีโร่ที่ยืนใกล้ร้าน' },
  lore:         { name: 'บรรพไม้แห่งความรู้', key: 'C', gold: 150, wood: 150, time: 55, size: 12, hp: 1000, armor: 5, elf: true, tier: 2, vision: 24, trains: ['druid', 'dryad'], desc: 'ผลิตดรูอิด (ฮีล) และดรายแอด (สาปให้ช้า)' },
  glaivehall:   { name: 'โรงจักรจันทรา', key: 'W', gold: 140, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, elf: true, tier: 2, vision: 24, trains: ['glaive'], desc: 'ผลิตเครื่องยิงจักร ทำลายอาคาร' },
  wind:         { name: 'บรรพไม้แห่งสายลม', key: 'G', gold: 150, wood: 140, time: 60, size: 12, hp: 1000, armor: 5, elf: true, tier: 3, vision: 30, trains: ['moonbat'], desc: 'ผลิตค้างคาวจันทรา หน่วยบิน' }
});
Object.assign(UNITS, {
  wisp:     { ...UNITS.peasant, height: 2.05, name: 'ผู้เก็บเกี่ยว', role: 'wisp', hp: 220, desc: 'คนงานเอลฟ์ ขุดทอง ตัดไม้ สร้างอาคาร' },
  sentinel: { name: 'ผู้พิทักษ์', key: 'S', gold: 150, wood: 20, time: 20, pop: 2, hp: 480, armor: 2, speed: 11, vision: 28, radius: 1.7, role: 'sentinel', height: 6,
    attack: { dmg: [15, 17], range: 1.5, cd: 1.3, hit: .38, anim: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'] }, desc: 'นักรบเอลฟ์ว่องไว' },
  earcher:  { name: 'นักธนูเอลฟ์', key: 'A', gold: 130, wood: 10, time: 18, pop: 2, hp: 260, armor: 0, speed: 10.5, vision: 32, radius: 1.6, role: 'earcher', height: 5.8,
    attack: { dmg: [17, 20], range: 28, cd: 1.5, hit: .3, anim: 'Punch_Jab', missile: 'arrow' }, desc: 'ยิงไกลที่สุด ราคาถูก' },
  giant:    { name: 'ยักษ์ภูผา', key: 'G', gold: 300, wood: 100, time: 36, pop: 5, hp: 1500, armor: 4, speed: 9.5, vision: 26, radius: 2.5, role: 'giant', tier: 3, req: 'hunterhall', height: 9,
    attack: { dmg: [30, 36], range: 2.2, cd: 2, hit: .45, anim: ['Sword_Regular_A', 'Sword_Regular_C'], splash: 3 }, desc: 'ยักษ์หินถึก เลือดหนามาก' },
  druid:    { name: 'ดรูอิด', key: 'D', gold: 135, wood: 20, time: 22, pop: 2, hp: 300, armor: 1, speed: 10, vision: 28, radius: 1.7, role: 'druid', tier: 2,
    attack: { dmg: [10, 12], range: 18, cd: 1.8, hit: .35, anim: 'Punch_Jab', missile: 'orbG' }, heal: { amt: 40, range: 28, cd: 1.5 }, desc: 'ฮีลพวกเดียวกันอัตโนมัติ' },
  dryad:    { name: 'ดรายแอด', key: 'R', gold: 145, wood: 50, time: 22, pop: 2, hp: 300, armor: 0, speed: 12, vision: 30, radius: 1.6, role: 'dryad', tier: 2,
    attack: { dmg: [13, 16], range: 24, cd: 1.6, hit: .3, anim: 'Punch_Jab', missile: 'spear' }, slow: { range: 26, cd: 6, dur: 8 }, desc: 'พุ่งหอกอาบพิษ ทำให้ศัตรูช้า' },
  glaive:   { ...UNITS.catapult, name: 'เครื่องยิงจักร', key: 'G', tier: 2, desc: 'ยิงจักรไกลมาก แรงกับอาคาร 2.5 เท่า' },
  moonbat:  { name: 'ค้างคาวจันทรา', key: 'B', gold: 270, wood: 60, time: 34, pop: 4, hp: 650, armor: 1, speed: 16, vision: 34, radius: 2.4, flying: true, tier: 3, creature: 'bat', csize: 8, tint: '#c8a8ff',
    attack: { dmg: [32, 38], range: 16, cd: 1.9, hit: .35, missile: 'orbP' }, desc: 'สัตว์บินยิงพลังจันทรา ตีได้ทั้งพื้นและอากาศ' },
  treant:   { name: 'ภูตไม้', hp: 300, armor: 1, speed: 10, vision: 24, radius: 1.8, pop: 0, summon: true, role: 'treant', height: 6.5, attack: { dmg: [14, 17], range: 1.6, cd: 1.5, hit: .4, anim: ['Sword_Regular_A', 'Sword_Regular_C'] }, desc: 'อัญเชิญชั่วคราว 60 วิ' },
demonhunter: { ...HERO, name: 'นักล่าปีศาจ', key: 'D', role: 'demonhunter', kay: 'neldh', voice: 'marksman', passive: 'backstab', hp: 620, armor: 3, speed: 11.5, vision: 32, mana: 230, regen: .5,
    grow: { hp: 95, mana: 42, dmg: 3.5, armor: .35 }, attack: { dmg: [25, 33], range: 1.7, cd: 1.3, hit: .35, anim: ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'] },
    abilities: ['dhslash', 'dhburn', 'dhimmo', 'dhmeta', 'dhhunt'], desc: 'นักดาบคู่ว่องไว พุ่งฟัน เผาวงรอบตัว แปลงร่างอมตะ · ติดตัว: ลอบกัดจากด้านหลัง +25%' },
priestess:   { ...HERO, name: 'นักบวชจันทรา', key: 'P', role: 'priestess', kay: 'nelpriest', voice: 'marksman', passive: 'blaze', hp: 500, armor: 2, speed: 11, vision: 34, mana: 270, regen: .7,
    grow: { hp: 75, mana: 50, dmg: 3, armor: .3 }, attack: { dmg: [22, 30], range: 26, cd: 1.6, hit: .3, anim: 'Punch_Jab', missile: 'arrow' },
    abilities: ['mparrow', 'mpowl', 'mpmark', 'mpstar', 'mpmoon'], desc: 'นักธนูจันทรา ยิงไกล ดาวตก · ติดตัว: ทุกสกิลทำให้ศัตรูไหม้ด้วยไฟจันทร์ 3 วิ' },
keeper:      { ...HERO, name: 'ผู้พิทักษ์ป่า', key: 'K', role: 'keeper', kay: 'nelkeeper', voice: 'mage', passive: 'curse', hp: 520, armor: 2, speed: 10.5, vision: 32, mana: 300, regen: .9,
    grow: { hp: 75, mana: 60, dmg: 2.5, armor: .3 }, attack: { dmg: [21, 27], range: 24, cd: 1.7, hit: .35, anim: 'Punch_Jab', missile: 'orbG' },
    abilities: ['kpthorn', 'kproot', 'kpdrain', 'kpgrove', 'kpspirit'], desc: 'จอมเวทธรรมชาติ พิษ รากไม้ ดูดชีวิต · ติดตัว: ทุกสกิลติดพิษสะสม' },
  immolate: { name: 'เปลวเพลิงรอบกาย', key: 'W', target: 'self', mech: 'clap', mana: 60, cd: 6, radius: [10, 11, 12], dmg: [50, 80, 110], dur: [2, 2, 2], desc: 'ปล่อยเปลวไฟรอบตัว ดาเมจทุกตัวรอบข้าง' },
  dhevade:  { name: 'หลบหลีก', key: 'E', target: 'passive', mech: 'evasion', chance: [.1, .15, .2], desc: 'โอกาส 10/15/20% หลบการโจมตี' },
  meta:     { name: 'ร่างอสูร', key: 'R', target: 'self', mech: 'avatar', ult: true, mana: 150, cd: 120, dur: [45], desc: 'แปลงร่างอสูร เลือด +500 เกราะ +5 ตี +20 นาน 45 วิ' },
  owl:      { name: 'นกฮูกสอดแนม', key: 'Q', target: 'point', mech: 'farsight', range: 9999, mana: 50, cd: 15, radius: [40, 55, 70], dur: 10, desc: 'ส่งนกฮูกไปมองพื้นที่ใดก็ได้ 10 วิ' },
  searing:  { name: 'ศรเพลิง', key: 'W', target: 'enemy', mech: 'coil', range: 30, mana: 60, cd: 5, dmg: [70, 130, 190], desc: 'ยิงศรไฟแรง 70/130/190' },
  trueshot: { name: 'ออร่าแม่นธนู', key: 'E', target: 'passive', mech: 'trueshot', radius: 30, bonus: [.1, .2, .3], desc: 'หน่วยยิงไกลรอบตัวแรงขึ้น 10/20/30%' },
  starfall: { name: 'ดาวตก', key: 'R', target: 'point', mech: 'blizzard', ult: true, range: 40, mana: 175, cd: 90, radius: 14, waves: [10], dmg: [50], desc: 'ดาวตกเป็นวงกว้าง 10 ระลอก ระลอกละ 50' },
  roots:    { name: 'รากไม้พันธนาการ', key: 'Q', target: 'enemy', mech: 'bolt', missile: 'orbG', range: 26, mana: 75, cd: 9, dmg: [60, 120, 180], stun: [3, 4, 5], desc: 'รากไม้มัดศัตรู 3/4/5 วิ' },
  treants:  { name: 'อัญเชิญภูตไม้', key: 'W', target: 'self', mech: 'wolves', summon: 'treant', mana: 100, cd: 25, count: [2, 3, 4], life: 60, desc: 'เรียกภูตไม้ 2/3/4 ตัว อยู่ 60 วิ' },
  thorns:   { name: 'ออร่าหนาม', key: 'E', target: 'passive', mech: 'devotion', radius: 30, armor: [2, 4, 6], desc: 'พวกเดียวกันรอบตัวเกราะ +2/4/6' },
  tranquil: { name: 'ความสงบแห่งพงไพร', key: 'R', target: 'self', mech: 'tranq', ult: true, mana: 150, cd: 120, radius: 30, waves: [10], heal: [40], desc: 'ฮีลพวกเดียวกันรอบตัว 40 ต่อวิ นาน 10 วิ' }
});

/* building and unit roles per race, used by the bot, the build menu and the start */
export const RACE_KIT = {
  human: { hall: 'hall', worker: 'peasant', house: 'house', barracks: 'barracks', lumber: 'lumber', smith: 'smith', tower: 'tower', altar: 'altar', shop: 'shop', caster: 'church', siege: 'workshop', air: 'aviary',
    melee: 'footman', ranged: 'archer', heavy: 'knight', healer: 'priest', support: 'mage', siegeU: 'catapult', airU: 'gryphon', heroes: ['mking', 'paladin', 'archmage'], menu: BUILD_MENU },
  orc:   { hall: 'greathall', worker: 'peon', house: 'burrow', barracks: 'obarracks', lumber: 'warmill', smith: 'forge', tower: 'otower', altar: 'oaltar', shop: 'voodoo', caster: 'lodge', siege: 'siegeworks', air: 'roost',
    melee: 'grunt', ranged: 'headhunter', heavy: 'tauren', healer: 'witch', support: 'shaman', siegeU: 'demolisher', airU: 'wyvern', heroes: ['blademaster', 'farseer', 'chieftain'],
    menu: ['greathall', 'burrow', 'obarracks', 'warmill', 'forge', 'otower', 'oaltar', 'voodoo', 'lodge', 'siegeworks', 'roost'] },
  demon: { hall: 'necropolis', worker: 'acolyte', house: 'ziggurat', barracks: 'crypt', lumber: 'graveyard', smith: 'dforge', tower: 'dtower', altar: 'daltar', shop: 'tomb', caster: 'temple', siege: 'slaughter', air: 'boneyard',
    melee: 'skeleton', ranged: 'cultist', heavy: 'abom', healer: 'necro', support: 'banshee', siegeU: 'wagon', airU: 'wyrm', heroes: ['deathknight', 'dreadlord', 'lich'],
    menu: ['necropolis', 'ziggurat', 'crypt', 'graveyard', 'dforge', 'dtower', 'daltar', 'tomb', 'temple', 'slaughter', 'boneyard'] },
  elf:   { hall: 'treelife', worker: 'wisp', house: 'moonwell', barracks: 'ancientwar', lumber: 'grove', smith: 'hunterhall', tower: 'etower', altar: 'ealtar', shop: 'eshop', caster: 'lore', siege: 'glaivehall', air: 'wind',
    melee: 'sentinel', ranged: 'earcher', heavy: 'giant', healer: 'druid', support: 'dryad', siegeU: 'glaive', airU: 'moonbat', heroes: ['keeper', 'demonhunter', 'priestess'],
    menu: ['treelife', 'moonwell', 'ancientwar', 'grove', 'hunterhall', 'etower', 'ealtar', 'eshop', 'lore', 'glaivehall', 'wind'] }
};

/* ---------- building upgrades (Dec 2026): bigger houses, level-2 barracks, and "fortify" research for every building ---------- */
const HOUSE_UP = {     // base → [new kind, name, pop, hp, extra]
  house:    ['house2', 'บ้านใหญ่', 10, 800, { model: 'tavern' }],
  burrow:   ['burrow2', 'โพรงใหญ่', 14, 1000, { attack: { dmg: [14, 18], range: 22, cd: 1.8, missile: 'spear' } }],
  ziggurat: ['ziggurat2', 'ซิกกูแรตวิญญาณ', 14, 900, {}],
  moonwell: ['moonwell2', 'บ่อจันทราใหญ่', 14, 850, { wellHeal: 7 }]
};
for (const [base, [to, name, pop, hp, extra]] of Object.entries(HOUSE_UP)) {
  const d = BUILDINGS[base];
  BUILDINGS[to] = { ...d, ...extra, name, pop, hp, key: undefined, base, up: true, upgrades: undefined, desc: `เพิ่มประชากร +${pop}` + (extra.wellHeal ? ' · ฟื้นเลือดรอบบ่อแรงขึ้น' : extra.attack ? ' · ยิงหอกแรงขึ้น' : '') };
  d.upgrades = [{ to, key: 'U', gold: 100, wood: 40, time: 25, tier: 2 }];
}
const BARRACKS_UP = { barracks: 'ค่ายทหาร Lv2', obarracks: 'ค่ายนักรบ Lv2', crypt: 'สุสานใต้ดิน Lv2', ancientwar: 'บรรพไม้แห่งสงคราม Lv2' };
for (const [base, name] of Object.entries(BARRACKS_UP)) {
  const d = BUILDINGS[base], to = base + '2';
  BUILDINGS[to] = { ...d, name, hp: d.hp + 400, key: undefined, base, up: true, upgrades: undefined, trainMul: 1 / .75, queueMax: 7, model: base === 'barracks' ? 'barracks' : d.model, desc: d.desc + ' · ผลิตเร็วขึ้น 25% คิว 7 ตัว' };
  d.upgrades = [{ to, key: 'U', gold: 150, wood: 80, time: 40, tier: 2 }];
}
/* fortify: on the lumber mill of every race (they share one research list) — +15% hp and +1 armor per level on all our buildings */
BUILDINGS.lumber.research.push({ id: 'fort', name: 'เสริมโครงสร้าง', key: 'M', desc: 'อาคารทุกหลังของเรา เลือด +15% และเกราะ +1 ต่อระดับ',
  levels: [{ gold: 125, wood: 75, time: 45 }, { gold: 175, wood: 150, time: 55, tier: 2 }, { gold: 225, wood: 225, time: 65, tier: 3 }] });
export const FORT = { hp: .15, armor: 1 };
for (const k of Object.keys(RACE_KIT)) { const K = RACE_KIT[k]; K.house2 = K.house + '2'; K.barracks2 = K.barracks + '2'; }

/* orc heroes: full MOBA kits (Q W E R T + passive) built on the shared 3D skill mechanics; R learns at level 6, T at level 10 */
{ const OA = (base, key, name, desc, o = {}) => ({ ...ABILITIES[base], mech: ABILITIES[base].mech || base, key, name, desc, ult: key === 'R', ult2: key === 'T', ...o });
  Object.assign(ABILITIES, {
    bmspin:   OA('axespin', 'Q', 'พายุดาบหมุน', 'หมุนดาบรอบตัว 3 รอบ รอบละ 45/75/105'),
    bmdash:   OA('skpierce', 'W', 'ดาบพุ่งทะลวง', 'พุ่งฟันทะลุแนว ศัตรูทุกตัวในแนวโดน 80/140/200'),
    bmwind:   OA('sksmoke', 'E', 'เดินลม', 'หายตัว 2/3/4 วิ วิ่งเร็วขึ้น'),
    bmstorm:  OA('tornado', 'R', 'พายุใบมีด', 'กลายเป็นพายุใบมีด 6 วิ ดูดศัตรูเข้ามาฟันรัว ดูดเลือด 25% (เรียนได้เลเวล 6)', { cd: 100 }),
    bmomni:   OA('skshadow', 'T', 'ร้อยดาบ', 'วาปฟันต่อเนื่อง 4 เป้าใกล้ ๆ ตัวละ 180 (เรียนได้เลเวล 10)'),
    fsbolt:   OA('fball', 'Q', 'ลูกสายฟ้า', 'ยิงลูกสายฟ้า ระเบิดเป็นวงตอนโดนเป้า 90/160/230'),
    fsring:   OA('skcircle', 'W', 'วงอสนี', 'วงสายฟ้าบนพื้น ศัตรูในวงโดนดาเมจและใช้สกิลไม่ได้'),
    fsdrain:  OA('skdrain', 'E', 'สายฟ้าดูดชีวิต', 'ลำแสงดูดเลือดเป้าหมาย 2 วิ ฮีโร่ฟื้นเลือดตามดาเมจ'),
    fsquake:  OA('frain', 'R', 'หินถล่มแผ่นดินไหว', 'ก้อนหินลุกเป็นไฟ 12 ลูกถล่มพื้นที่ 3 วิ ลูกละ 55 ทำลายอาคารได้ (เรียนได้เลเวล 6)'),
    fsstorm:  OA('sunburst', 'T', 'พายุสายฟ้าดูดกลืน', 'ดูดศัตรูเข้าจุดกลาง 1.5 วิ แล้วระเบิด 480 (เรียนได้เลเวล 10)'),
    tccharge: OA('lcharge', 'Q', 'พุ่งชนกระทิง', 'พุ่งไปข้างหน้า ชนศัตรู 80/140/200 กระเด็นถอยหลัง'),
    tcroar:   OA('fortress', 'W', 'ร้องท้ารบ', 'ยั่วศัตรูรอบตัวให้มาตี ตัวเองรับดาเมจน้อยลง 40%'),
    tcshock:  OA('stormcut', 'E', 'คลื่นกระแทก', 'ฟาดพื้นปล่อยคลื่นพุ่งเป็นแนว 70/120/170', { mana: 85, cd: 11, range: 34, dmg: [70, 120, 170] }),
    tcstomp:  OA('lslam', 'R', 'กระทืบสะเทือนพสุธา', 'กระโดดกระทืบพื้น 260 สตั้นศัตรูวงกว้าง 1.5 วิ (เรียนได้เลเวล 6)'),
    tcrage:   OA('lroar', 'T', 'คำรามบรรพชน', 'คำรามคลื่นยักษ์ 300 ศัตรูรอบตัวลอยขึ้น 1 วิ ตัวเองรับดาเมจน้อยลง 6 วิ (เรียนได้เลเวล 10)')
  }); }

/* night-elf heroes: full MOBA kits (Q W E R T + passive) on the shared 3D skill mechanics */
{ const OA = (base, key, name, desc, o = {}) => ({ ...ABILITIES[base], mech: ABILITIES[base].mech || base, key, name, desc, ult: key === 'R', ult2: key === 'T', ...o });
  Object.assign(ABILITIES, {
    dhslash:  OA('skpierce', 'Q', 'ดาบคู่พุ่งฟัน', 'พุ่งฟันทะลุแนว ศัตรูทุกตัวในแนวโดน 80/140/200'),
    dhburn:   OA('skscream', 'W', 'เผาผลาญมานา', 'คลื่นเวทรอบตัว ศัตรูโดนดาเมจ ช้าลงและอ่อนแรง'),
    dhimmo:   OA('axespin', 'E', 'เพลิงวิญญาณ', 'หมุนดาบเพลิงรอบตัว 3 รอบ รอบละ 45/75/105'),
    dhmeta:   OA('skking', 'R', 'แปลงร่างอสูร', 'ล้างสตั้น ไม่ตาย 3 วิ ดูดเลือด 40% นาน 5 วิ (เรียนได้เลเวล 6)', { cd: 90 }),
    dhhunt:   OA('skshadow', 'T', 'ล่าเงาจันทร์', 'วาปฟันต่อเนื่อง 4 เป้าใกล้ ๆ ตัวละ 180 (เรียนได้เลเวล 10)'),
    mparrow:  OA('skknives', 'Q', 'ศรจันทร์สามดอก', 'ยิงศร 3 ดอกเป็นพัด ติดพิษและทำให้ช้า'),
    mpowl:    OA('phoenix', 'W', 'นกฮูกวิญญาณ', 'ปล่อยนกฮูกจันทราบินเป็นแนว เผาทุกตัวที่ผ่าน', { ult: false, ult2: false }),
    mpmark:   OA('skmark', 'E', 'ตราจันทร์', 'ประทับตราเป้าหมาย 2.5 วิ แล้วระเบิด 120/200/280 ยิ่งเลือดน้อยยิ่งแรง', { dmg: [120, 200, 280], mana: 90, cd: 12 }),
    mpstar:   OA('frain', 'R', 'ดาวตก', 'ดาวตก 12 ดวงถล่มพื้นที่ 3 วิ ดวงละ 55 ทำลายอาคารได้ (เรียนได้เลเวล 6)'),
    mpmoon:   OA('sunburst', 'T', 'จันทร์ดูดกลืน', 'เรียกดวงจันทร์จิ๋ว ดูดศัตรูเข้าจุดกลาง 1.5 วิ แล้วระเบิด 480 (เรียนได้เลเวล 10)'),
    kpthorn:  OA('skskull', 'Q', 'สปอร์พิษ', 'ยิงก้อนสปอร์ แตกเป็นแอ่งพิษบนพื้น'),
    kproot:   OA('skcircle', 'W', 'วงรากไม้', 'รากไม้พันพื้นที่ ศัตรูโดนดาเมจและใช้สกิลไม่ได้'),
    kpdrain:  OA('skdrain', 'E', 'ดูดพลังพฤกษา', 'ลำแสงดูดเลือดเป้าหมาย 2 วิ ฮีโร่ฟื้นเลือดตามดาเมจ'),
    kpgrove:  OA('skhands', 'R', 'รากไม้พันธนาการ', 'รากไม้ยักษ์โผล่ทั้งพื้นที่ 260 ศัตรูถูกตรึง 1.5 วิ (เรียนได้เลเวล 6)'),
    kpspirit: OA('sksouls', 'T', 'วิญญาณพงไพร', 'วิญญาณป่า 6 ดวงวนรอบตัวแล้วพุ่งไล่ศัตรู ดวงละ 200 (เรียนได้เลเวล 10)')
  }); }

/* walls (Dec 2026): drawn free-hand as short rotated segments that follow the drag; any segment can become a gate;
   three wall tiers (wood, stone, iron) researched at the lumber mill; a tower placed on a wall replaces the segments under it */
export const WALL_LEN = 4, WALL_TIER = [{ name: 'ไม้', hp: 1, armor: 0 }, { name: 'หิน', hp: 2.25, armor: 3 }, { name: 'เหล็ก', hp: 4, armor: 6 }];
BUILDINGS.wall = { name: 'กำแพง', key: 'W', gold: 5, wood: 10, time: 5, size: 4, hp: 400, armor: 6, wall: true, tier: 1, vision: 10, desc: 'กดค้างแล้วลากบนพื้นเพื่อวาดแนวกำแพง โค้งได้ตามใจ · ขวางทางเดิน · เปลี่ยนเป็นประตูได้' };
BUILDINGS.gate = { name: 'ประตู', key: 'G', gold: 20, wood: 20, time: 8, size: 4, hp: 500, armor: 6, wall: true, gate: true, tier: 1, vision: 12, desc: 'ฝ่ายเราเดินผ่านได้ ศัตรูผ่านไม่ได้ต้องทุบให้พัง' };
LUMBER_RES.push({ id: 'wall', name: 'เสริมกำแพง', key: 'W', desc: 'กำแพงและประตูทุกท่อน (รวมที่สร้างทีหลัง): ไม้ → หิน เลือด ×2.25 เกราะ +3 → เหล็ก เลือด ×4 เกราะ +6',
  levels: [{ gold: 100, wood: 150, time: 40, tier: 2 }, { gold: 200, wood: 250, time: 55, tier: 3 }] });
