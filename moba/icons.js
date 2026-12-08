/* Button icons for หุบเขาอัสนี: one SVG per skill, attack, recall and challenger spell. */
const PAL = {
  tank: ['#7fb2ff', '#14306b'], fighter: ['#ffb36b', '#5e260c'], assassin: ['#bb92ff', '#24124a'], mage: ['#ff9152', '#5e1006'],
  marksman: ['#72e6cf', '#0b4239'], support: ['#ffe08a', '#6e4e0c'], recall: ['#8fd4ff', '#11335f'], spell: ['#ffd36e', '#4a2c06']
};
const G = {
  tank1: '<path d="M14 20h14l2 12q-2 11-9 15q-7-4-9-15z"/><path d="M36 22l7 10l-7 10M45 22l7 10l-7 10"/>',
  tank2: '<path d="M32 13l15 5l-2 16q-3 11-13 17q-10-6-13-17l-2-16z"/><path d="M32 23v18M24 31h16"/>',
  tank3: '<path d="M21 13h22v10H21zM32 23v15"/><path d="M12 45h40"/><path d="M32 45l-4 7M32 45l5 6M21 45l-3 5M43 45l3 5" stroke-width="2.4"/><path d="M17 38q-4-3-3-8M47 38q4-3 3-8" stroke-width="2.4"/>',
  fighter1: '<path d="M17 36a15 15 0 1 1 7 12"/><path d="M17 48l7-1l-2 7" stroke-width="2.6"/><path d="M32 22v20"/><path d="M32 24q9 1 9 8q-9 3-9-3z" fill="#fff"/>',
  fighter2: '<path d="M12 42Q22 10 40 30"/><path d="M40 30l-1-8M40 30l-8-1"/><path d="M28 50h26"/><path d="M41 44l-3-6M47 43l-1-7M53 45l2-6" stroke-width="2.4"/>',
  fighter3: '<path d="M14 46Q28 10 52 17"/><path d="M19 50Q35 22 54 27" stroke-width="2.6"/><path d="M10 34h8M12 26h6M14 42h6" stroke-width="2.2"/>',
  assassin1: '<path d="M39 14a17 17 0 1 0 10 29a14 14 0 1 1-10-29z" fill="rgba(255,255,255,.9)" stroke="none"/><path d="M12 47h16M16 53h20M30 47h6" stroke-width="2.4"/>',
  assassin2: '<path d="M47 16L28 35" stroke-width="4.4"/><path d="M23 31l9 9M27 36l-8 8"/><path d="M11 25h11M9 33h9M13 41h6" stroke-width="2.4"/>',
  assassin3: '<path d="M37 12a19 19 0 1 0 14 31a16 16 0 1 1-14-31z" fill="rgba(255,255,255,.28)" stroke="none"/><path d="M18 20l26 26M27 14l23 23M14 31l20 20" stroke-width="2.8"/>',
  mage1: '<circle cx="39" cy="25" r="9" fill="rgba(255,255,255,.95)" stroke="none"/><path d="M30 31Q20 39 13 50M34 35Q26 45 22 53M28 27Q18 30 11 37" stroke-width="2.8"/>',
  mage2: '<path d="M11 49h42"/><path d="M15 47q-3-10 5-18q0 8 6 10q2 5-2 8zM28 47q-3-12 6-21q0 9 6 12q2 6-2 9zM42 47q-2-9 5-15q0 6 4 8q2 4-1 7z" fill="rgba(255,255,255,.92)" stroke="none"/>',
  mage3: '<circle cx="41" cy="41" r="6.5" fill="#fff" stroke="none"/><path d="M36 36L20 20" stroke-width="3"/><circle cx="24" cy="47" r="4.2" fill="#fff" stroke="none"/><path d="M21 44L12 35" stroke-width="2.4"/><circle cx="47" cy="21" r="3.6" fill="#fff" stroke="none"/><path d="M45 19L38 12" stroke-width="2"/>',
  marksman1: '<path d="M32 50L32 16M32 50L19 19M32 50L45 19M32 50L11 27M32 50L53 27" stroke-width="2.6"/><path d="M28 19l4-5l4 5M15 22l3-6l4 4M42 20l5-3l0 6" stroke-width="2.2"/>',
  marksman2: '<path d="M46 46Q14 48 19 21"/><path d="M19 21l-5 6M19 21l6 4"/><path d="M31 37L47 21M47 21h-6M47 21v6" stroke-width="2.6"/>',
  marksman3: '<path d="M12 52L50 14"/><path d="M50 14l-11 2M50 14l-2 11"/><path d="M27 20l-7 11h9l-7 11" stroke="#fff6a8" stroke-width="2.8"/>',
  support1: '<path d="M16 44a17 17 0 0 1 32 0M22 50a10 10 0 0 1 20 0"/><path d="M32 12v13M25.5 18.5h13"/>',
  support2: '<path d="M32 13l15 5l-2 16q-3 11-13 17q-10-6-13-17l-2-16z"/><path d="M32 22v19M23 31h18" stroke="#fff6c8"/>',
  support3: '<circle cx="32" cy="37" r="11"/><path d="M32 11v7M17 17l5 5M47 17l-5 5M10 33h7M54 33h-7"/><path d="M32 31v12M26 37h12" stroke-width="2.4"/>',
  atk_melee: '<path d="M18 46L45 19" stroke-width="4"/><path d="M41 15l8 8M21 37l6 6M15 49l5-5"/><path d="M47 37q4 9-4 14" stroke-width="2.2"/>',
  atk_dagger: '<path d="M18 18L40 40M46 18L24 40" stroke-width="3.6"/><path d="M36 42l6-6M28 42l-6-6"/>',
  atk_bow: '<path d="M25 13Q47 32 25 51"/><path d="M25 13v38" stroke-width="1.6"/><path d="M14 32h33M47 32l-6-5M47 32l-6 5"/>',
  atk_staff: '<path d="M18 50L39 25" stroke-width="3.6"/><circle cx="43" cy="20" r="7" fill="rgba(255,255,255,.95)" stroke="none"/><path d="M50 11l3-3M53 20h4M43 9V5" stroke-width="2.2"/>',
  recall: '<path d="M16 33L32 17l16 16"/><path d="M21 30v17h22V30"/><path d="M28 47v-9h8v9"/><path d="M12 15a24 24 0 0 1 9-6M52 15a24 24 0 0 0-9-6" stroke-width="2.2"/>',
  flicker: '<path d="M37 11L24 34h11L29 53l17-27H35z" fill="#fff" stroke="none"/><path d="M10 25h10M8 33h11M12 41h8" stroke-width="2.4"/>',
  heal: '<path d="M32 16v32M16 32h32" stroke-width="5"/><path d="M47 14v6M44 17h6M17 44v5M14.5 46.5h5" stroke-width="2"/>',
  sprint: '<path d="M21 16v18h-4v9h22q0-6-8-8l-4-2V16z" fill="rgba(255,255,255,.92)" stroke="none"/><path d="M42 20h12M45 28h9M43 36h8" stroke-width="2.6"/>',
  execute: '<path d="M25 12h14l-2 24h-10z" fill="rgba(255,255,255,.92)" stroke="none"/><path d="M32 36v8"/><path d="M20 50l6-6M44 50l-6-6M32 54v-4" stroke-width="2.6"/>',
  purify: '<path d="M32 12l4 14l14 4l-14 4l-4 14l-4-14l-14-4l14-4z" fill="rgba(255,255,255,.95)" stroke="none"/><path d="M48 46l1.5 4l4 1.5l-4 1.5l-1.5 4l-1.5-4l-4-1.5l4-1.5z" fill="#fff" stroke="none"/>',
  punish: '<path d="M17 47L41 23" stroke-width="4"/><path d="M37 19l8 8M20 40l4 4"/><path d="M45 10l-6 10h7l-6 10" stroke="#fff6a8" stroke-width="2.6"/><path d="M12 30q-3-6 2-11M50 44q4 4 1 9" stroke-width="2"/>',
  disrupt: '<path d="M24 52V28h16v24M21 28h22v-7h-4v3h-4v-3h-6v3h-4v-3h-4z"/><path d="M13 15l38 38" stroke="#ff8a7a" stroke-width="3.6"/>'
};
const ALIAS = { tank1: 'tank1', tank2: 'tank2', tank3: 'tank3', fighter1: 'fighter1', fighter2: 'fighter2', fighter3: 'fighter3', assa1: 'assassin1', assa2: 'assassin2', assa3: 'assassin3', mage1: 'mage1', mage2: 'mage2', mage3: 'mage3', mark1: 'marksman1', mark2: 'marksman2', mark3: 'marksman3', sup1: 'support1', sup2: 'support2', sup3: 'support3' };
const ATK = { tank: 'atk_melee', fighter: 'atk_melee', assassin: 'atk_dagger', mage: 'atk_staff', marksman: 'atk_bow', support: 'atk_staff' };
let uid = 0;
/* icon(name, pal): name is a skill id (tank1, assa2, mark3…), 'atk:<kit>', 'recall', or a spell id */
export function icon(name, pal) {
  let key = name, p = PAL[pal] || null;
  if (name.startsWith('atk:')) { const k = name.slice(4); key = ATK[k] || 'atk_melee'; p = p || PAL[k]; }
  else if (ALIAS[name]) { key = ALIAS[name]; p = p || PAL[key.replace(/\d$/, '')]; }
  else if (name === 'recall') p = p || PAL.recall;
  else p = p || PAL.spell;
  const g = G[key] || G.heal, i = ++uid;
  return `<svg class="gico" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="ig${i}" cx="50%" cy="36%" r="72%"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></radialGradient><filter id="if${i}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="32" cy="32" r="32" fill="url(#ig${i})"/><circle cx="32" cy="32" r="29.5" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.2"/><path d="M8 26a26 26 0 0 1 48 0" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="5" stroke-linecap="round"/><g filter="url(#if${i})" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${g}</g></svg>`;
}
export const SPELLS = [
  { id: 'flicker', n: 'วาร์ปสั้น', cd: 120, d: 'พุ่งไปตามทิศที่เดินทันที 8 เมตร (ยืนนิ่ง = ทางที่หันหน้า)' },
  { id: 'heal', n: 'ฟื้นฟู', cd: 120, d: 'ฮีลตัวเองและเพื่อนใกล้ๆ 15% และวิ่งเร็วขึ้น 2 วิ' },
  { id: 'sprint', n: 'เร่งฝีเท้า', cd: 100, d: 'วิ่งเร็วขึ้น 50% นาน 4 วิ' },
  { id: 'execute', n: 'ประหาร', cd: 90, d: 'ฟาดฮีโร่ศัตรูใกล้ๆ ยิ่งเลือดน้อยยิ่งแรง' },
  { id: 'purify', n: 'ล้างสถานะ', cd: 120, d: 'หลุดมึนและช้าทันที และกันมึน 1.5 วิ' },
  { id: 'disrupt', n: 'สกัดป้อม', cd: 60, d: 'ป้อมศัตรูใกล้ๆ หยุดยิง 4 วิ' },
  { id: 'punish', n: 'ตีมอนป่า', cd: 30, d: 'ฟาดมอนป่าหรือครีปใกล้ๆ แรงมาก ใช้ชิงบัฟ/มังกร' }
];
