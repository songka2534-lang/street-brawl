/* Asni Wars — game data for the human race (step 2). Costs are starting values, to be balanced later. */

export const START = { gold: 500, wood: 150, peasants: 5 };
export const CARRY = 10;           // per trip, gold and wood
export const TREE_WOOD = 50;       // per tree, trees never grow back
export const POP_MAX = 100;

/* size = footprint edge in world units (multiple of 2). model = KayKit file stem (team colour added at load). */
export const BUILDINGS = {
  hall:      { name: 'ศาลากลาง', key: 'T', gold: 385, wood: 205, time: 60, size: 20, hp: 1500, armor: 5, model: 'barracks', pop: 12, drop: ['gold', 'wood'], tier: 1, vision: 55, trains: ['peasant'], desc: 'ผลิตชาวนา รับทองและไม้ ให้ประชากร +12' },
  house:     { name: 'บ้าน', key: 'F', gold: 80, wood: 20, time: 25, size: 8, hp: 500, armor: 5, model: ['home_A', 'home_B'], pop: 6, tier: 1, vision: 18, desc: 'เพิ่มประชากร +6' },
  barracks:  { name: 'ค่ายทหาร', key: 'B', gold: 160, wood: 60, time: 45, size: 14, hp: 1200, armor: 5, model: 'archeryrange', tier: 1, vision: 26, trains: ['footman', 'archer'], desc: 'ผลิตทหารราบและนักธนู' },
  lumber:    { name: 'โรงเลื่อย', key: 'L', gold: 120, wood: 0, time: 40, size: 12, hp: 900, armor: 5, model: 'lumbermill', drop: ['wood'], tier: 1, vision: 24, desc: 'จุดส่งไม้ใกล้ป่า · อัปเกรดตัดไม้ (รอบที่ 4)' },
  smith:     { name: 'โรงตีเหล็ก', key: 'S', gold: 140, wood: 60, time: 45, size: 12, hp: 1000, armor: 5, model: 'blacksmith', tier: 1, vision: 24, desc: 'อัปเกรดอาวุธและเกราะ (รอบที่ 4)' },
  tower:     { name: 'หอสังเกต', key: 'O', gold: 30, wood: 20, time: 20, size: 6, hp: 500, armor: 5, model: 'tower_base', tier: 1, vision: 50, upgrades: [{ to: 'guard', key: 'G', gold: 70, wood: 50, time: 25 }], desc: 'มองเห็นไกล · ยกระดับเป็นหอธนูได้' },
  guard:     { name: 'หอธนู', gold: 100, wood: 70, time: 25, size: 6, hp: 650, armor: 5, model: 'tower_A', tier: 1, vision: 50, attack: { dmg: [20, 24], range: 34, cd: 1.1, missile: 'arrow' }, desc: 'ยิงศัตรูที่เข้ามาในระยะ' },
  altar:     { name: 'แท่นบูชา', key: 'A', gold: 180, wood: 50, time: 45, size: 12, hp: 900, armor: 5, model: 'well', tier: 1, vision: 24, desc: 'เรียกฮีโร่ (ขั้นที่ 3)' },
  shop:      { name: 'ร้านค้า', key: 'V', gold: 130, wood: 30, time: 40, size: 12, hp: 800, armor: 5, model: 'market', tier: 1, vision: 24, desc: 'ขายไอเทมฮีโร่ (ขั้นที่ 3)' },
  church:    { name: 'โบสถ์', key: 'C', gold: 150, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, model: 'church', tier: 2, vision: 24, desc: 'นักบวชและจอมเวท' },
  workshop:  { name: 'โรงจักรกล', key: 'W', gold: 140, wood: 140, time: 55, size: 12, hp: 1000, armor: 5, model: 'tavern', tier: 2, vision: 24, desc: 'เครื่องยิงหินและหุ่นเหล็ก' },
  aviary:    { name: 'รังกริฟฟอน', key: 'G', gold: 140, wood: 150, time: 60, size: 12, hp: 1000, armor: 5, model: 'tower_B', tier: 3, vision: 30, desc: 'กริฟฟอนและนักขี่เหยี่ยว' }
};
export const BUILD_MENU = ['hall', 'house', 'barracks', 'lumber', 'smith', 'tower', 'altar', 'shop', 'church', 'workshop', 'aviary'];

/* attack: dmg range [min,max], range (edge to edge), cd seconds, hit = seconds into the swing when damage lands */
export const UNITS = {
  peasant: { name: 'ชาวนา', key: 'P', gold: 75, wood: 0, time: 15, pop: 1, hp: 220, armor: 0, speed: 11, vision: 22, radius: 1.5, worker: true, role: 'peasant',
    attack: { dmg: [5, 6], range: 1.2, cd: 2, hit: .35, anim: 'Sword_Regular_A' }, desc: 'ขุดทอง ตัดไม้ สร้างและซ่อมอาคาร' },
  footman: { name: 'ทหารราบ', key: 'F', gold: 135, wood: 0, time: 20, pop: 2, hp: 420, armor: 2, speed: 10, vision: 26, radius: 1.7, role: 'footman',
    attack: { dmg: [12, 13], range: 1.4, cd: 1.35, hit: .38, anim: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'] }, desc: 'ทหารประชิด เลือดหนา มีโล่' },
  archer:  { name: 'นักธนู', key: 'A', gold: 195, wood: 20, time: 22, pop: 2, hp: 280, armor: 0, speed: 10, vision: 30, radius: 1.6, role: 'archer',
    attack: { dmg: [16, 18], range: 26, cd: 1.5, hit: .3, anim: 'Punch_Jab', missile: 'arrow' }, desc: 'ยิงธนูระยะไกล' },
  scout:   { name: 'เหยี่ยวสอดแนม', hp: 100, armor: 0, speed: 26, vision: 42, radius: 1.5, flying: true, pop: 0, desc: 'หน่วยทดสอบ บินข้ามป่าและแม่น้ำได้' }
};
export const MILITIA = { dmg: [11, 12], armor: 4, range: 1.3, cd: 1.2, hit: .35, anim: 'Sword_Regular_B', time: 45 };

/* Warcraft-style armour: each point cuts damage by about 6% (diminishing) */
export const armorCut = a => a >= 0 ? (a * .06) / (1 + a * .06) : 0;
