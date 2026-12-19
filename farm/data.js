/* ฟาร์มสองเรา: items, crops, recipes, buildings and level unlocks */
export const ITEMS = {
  wheat: { n: 'ข้าวสาลี', p: 3, xp: 1 }, carrot: { n: 'แครอท', p: 7, xp: 2 }, corn: { n: 'ข้าวโพด', p: 9, xp: 2 },
  tomato: { n: 'มะเขือเทศ', p: 14, xp: 3 }, cabbage: { n: 'กะหล่ำ', p: 18, xp: 4 }, strawberry: { n: 'สตรอว์เบอร์รี', p: 22, xp: 5 },
  pumpkin: { n: 'ฟักทอง', p: 30, xp: 6 }, orange: { n: 'ส้ม', p: 10, xp: 2 }, egg: { n: 'ไข่', p: 14, xp: 2 }, milk: { n: 'นม', p: 26, xp: 3 },
  cfeed: { n: 'อาหารไก่', p: 4, xp: 1 }, wfeed: { n: 'อาหารวัว', p: 8, xp: 1 }, bread: { n: 'ขนมปัง', p: 22, xp: 4 },
  cheese: { n: 'ชีส', p: 70, xp: 7 }, cream: { n: 'วิปครีม', p: 40, xp: 5 }, ojuice: { n: 'น้ำส้ม', p: 45, xp: 5 },
  salad: { n: 'สลัด', p: 70, xp: 7 }, cake: { n: 'เค้กแครอท', p: 110, xp: 10 }, smoothie: { n: 'สมูทตี้', p: 110, xp: 10 }, pie: { n: 'พายฟักทอง', p: 120, xp: 11 }
};
/* t = seconds to grow, c = seed cost, y = harvest yield, l = level */
export const CROPS = {
  wheat: { t: 60, c: 1, y: 3, l: 1 }, carrot: { t: 120, c: 4, y: 2, l: 1 }, corn: { t: 180, c: 5, y: 2, l: 2 },
  tomato: { t: 300, c: 8, y: 2, l: 3 }, cabbage: { t: 420, c: 10, y: 2, l: 4 }, strawberry: { t: 600, c: 12, y: 2, l: 5 }, pumpkin: { t: 900, c: 16, y: 2, l: 6 }
};
export const RECIPES = {
  cfeed: { f: 'mill', in: { wheat: 3 }, out: 3, t: 45, l: 1 }, wfeed: { f: 'mill', in: { corn: 2, wheat: 1 }, out: 3, t: 60, l: 2 },
  bread: { f: 'bakery', in: { wheat: 3 }, out: 1, t: 90, l: 2 }, cake: { f: 'bakery', in: { carrot: 2, egg: 2, milk: 1 }, out: 1, t: 240, l: 4 }, pie: { f: 'bakery', in: { pumpkin: 1, egg: 1, wheat: 2 }, out: 1, t: 300, l: 6 },
  cream: { f: 'dairy', in: { milk: 1 }, out: 1, t: 90, l: 3 }, cheese: { f: 'dairy', in: { milk: 2 }, out: 1, t: 150, l: 3 },
  ojuice: { f: 'juice', in: { orange: 3 }, out: 1, t: 120, l: 4 }, salad: { f: 'juice', in: { cabbage: 1, tomato: 2, carrot: 1 }, out: 1, t: 120, l: 4 }, smoothie: { f: 'juice', in: { strawberry: 3, milk: 1 }, out: 1, t: 180, l: 5 }
};
export const FACTORIES = {
  mill: { n: 'โรงทำอาหารสัตว์', l: 1, roof: 0x6f9fd8 }, bakery: { n: 'โรงอบขนม', l: 2, roof: 0xe08a5a },
  dairy: { n: 'โรงนม', l: 3, roof: 0x8fc7e8 }, juice: { n: 'โรงน้ำผลไม้', l: 4, roof: 0xf2a93b }
};
export const ANIMALS = {
  chicken: { n: 'ไก่', feed: 'cfeed', out: 'egg', t: 120, l: 1, cost: 80, max: 6 },
  cow: { n: 'วัว', feed: 'wfeed', out: 'milk', t: 240, l: 2, cost: 220, max: 3 }
};
export const TREE_T = 480, TREE_Y = 2;
export const SEASONS = ['ฤดูใบไม้ผลิ', 'ฤดูร้อน', 'ฤดูใบไม้ร่วง', 'ฤดูหนาว'];
export const DAY_MS = 24 * 60 * 1000; // one game day = 24 real minutes
export const xpNeed = l => Math.round(12 * l * l + 13 * l);
export function unlocksAt(l) {
  const o = [];
  for (const k in CROPS) if (CROPS[k].l === l) o.push(ITEMS[k].n);
  for (const k in FACTORIES) if (FACTORIES[k].l === l && l > 1) o.push(FACTORIES[k].n);
  for (const k in RECIPES) if (RECIPES[k].l === l && FACTORIES[RECIPES[k].f].l !== l) o.push(ITEMS[k].n);
  for (const k in ANIMALS) if (ANIMALS[k].l === l && l > 1) o.push(ANIMALS[k].n);
  return o;
}
/* plot slots: a 2 m tilled square each; the first 12 are open from the start */
export const PLOTS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) PLOTS.push([-3 + c * 2.6, -3 + r * 2.6]);
export const START_PLOTS = 12;
export const TREES = [[-24, 2], [-17, 5], [-25, 11], [-16, 14]];
export const ANIMAL_SPOTS = { chicken: [-24, -12], cow: [-14, -12] };
export const BUILD = {
  barn: [-19, -18.5], house: [16, -18], shop: [-6, -16.5], board: [5, -15.5],
  mill: [22, -6], bakery: [22, 2], dairy: [22, 10], juice: [13, 15], pond: [-6, 15]
};
