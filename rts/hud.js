/* Asni Wars — bottom HUD: info panel + command card (4 x 3), rebuilt from the current selection. */
import { BUILDINGS, BUILD_MENU, UNITS, ABILITIES, ITEMS, SHOP_ITEMS, HERO_XP } from './data.js?v=31';
/* skills are always at full power now: show only the top value of 'a/b/c' and drop the old learn-level notes */
const fullDesc = d => String(d || '').replace(/\s*\(เรียนได้เลเวล \d+\)/g, '').replace(/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, '$3');

const PORTRAIT = { wisp: '#9a80c8', sentinel: '#4a3a6a', earcher: '#3a6a5a', giant: '#9a9488', druid: '#5a6a3a', dryad: '#8ab070', glaive: '#6a5a8a', moonbat: '#c8a8ff', treant: '#7a5a40', demonhunter: '#2a1a30', priestess: '#e8e8f4', keeper: '#4a6a3a', treelife: '#6a58b0', treeages: '#6a58b0', treeeternity: '#6a58b0', moonwell: '#9ae8ff', ancientwar: '#6a4a3a', grove: '#3e8a86', hunterhall: '#d8d4e0', etower: '#6a4a3a', ealtar: '#d8d4e0', eshop: '#c8a040', lore: '#3e8a86', glaivehall: '#3e8a86', wind: '#8a6ad0', acolyte: '#5a3a6a', skeleton: '#ddd4c0', cultist: '#4a2a5a', abom: '#9ab08a', necro: '#2a1a30', banshee: '#e8eef4', wagon: '#6a4a3a', wyrm: '#bfe4ff', skelsum: '#c8c0b0', deathknight: '#2a2a32', lich: '#6a9ad8', dreadlord: '#5a2a6a', necropolis: '#4a4456', halls: '#4a4456', citadel: '#4a4456', ziggurat: '#565061', crypt: '#3c3744', graveyard: '#565061', dforge: '#3c3744', dtower: '#7a4aa8', daltar: '#565061', tomb: '#565061', temple: '#3c3744', slaughter: '#6a3a3a', boneyard: '#ddd4c0', peon: '#86b05a', grunt: '#6c9a48', headhunter: '#6fa0c0', tauren: '#8a6448', witch: '#4a7a3a', shaman: '#8a6a44', demolisher: '#8a6a44', wyvern: '#6a8a5a', spiritwolf: '#5a9aff', blademaster: '#b03a2a', farseer: '#8a90a0', chieftain: '#7a5a40', greathall: '#a8805a', stronghold: '#a8805a', fortress: '#a8805a', burrow: '#6a5236', obarracks: '#8a5a3a', warmill: '#7a5a3a', forge: '#6a6a6a', otower: '#7a5a3a', oaltar: '#7a746a', voodoo: '#5a7a3a', lodge: '#8a6a44', siegeworks: '#7a5a3a', roost: '#7a6040', paladin: '#e0b040', archmage: '#3a5ab0', mking: '#a8502a', bandit: '#6a4a30', banditA: '#6a5a30', ogre: '#7a6a4a', golem: '#8a7aa8', keep: '#b8b0a0', castle: '#c8c0b0', cannon: '#8a8478', arcane: '#9a8ac8', knight: '#c8ccd4', priest: '#f0ece0', mage: '#7a4aa8', catapult: '#8a6a44', gryphon: '#c89b48', footman: '#9aa6b8', archer: '#6b8a4a', guard: '#9a948a', peasant: '#e8d9a0', scout: '#e9eef7', hall: '#c9b48a', house: '#d8c09a', barracks: '#b9a07a', lumber: '#a0784e', smith: '#8f939c', tower: '#9a948a', altar: '#9fb6d8', shop: '#d6a65a', church: '#e2d6c0', workshop: '#9a7a5a', aviary: '#b0a090', mine: '#f2c14e', tree: '#3f7a34' };
for (const k in BUILDINGS) if (BUILDINGS[k].base && !PORTRAIT[k] && PORTRAIT[BUILDINGS[k].base]) PORTRAIT[k] = PORTRAIT[BUILDINGS[k].base];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cost = (g, w) => `<span class="cost"><i class="gd"></i>${g}${w ? `<i class="wd"></i>${w}` : ''}</span>`;

/* which buttons to show; returns [{label,key,act,cost,disabled,pressed,title}] (12 slots, nulls are empty) */
export function commands(game, sel, menu, mode) {
  const slots = Array(12).fill(null);
  if (!sel.length || sel.every(e => e.owner !== 0)) return slots;
  sel = sel.filter(e => e.owner === 0);
  const units = sel.filter(e => e.type === 'unit'), blds = sel.filter(e => e.type === 'building');
  const pm = act => !!(mode && mode.act === act);
  if (units.length) {
    const workers = units.some(u => u.def.worker), fighters = units.some(u => game.atk(u));
    if (workers && menu === 'build') {
      (game.P.kit ? game.P.kit.menu : BUILD_MENU).forEach((k, i) => {
        const d = BUILDINGS[k], locked = d.tier > game.tier(0);
        slots[i] = { icon: 'b:' + k, label: d.name, key: d.key, act: 'place:' + k, cost: locked ? `<span class="cost">ต้อง T${d.tier}</span>` : cost(d.gold, d.wood), disabled: locked, title: `${d.name} · ทอง ${d.gold} ไม้ ${d.wood} · ${d.time} วิ — ${d.desc}`, pressed: mode && mode.kind === k };
      });
      slots[11] = { icon: 'x:back', label: 'ย้อนกลับ', key: 'Escape', keyLabel: 'Esc', act: 'menu:main' };
      return slots;
    }
    slots[0] = { icon: 'x:move', label: 'เดิน', key: 'M', act: 'target:move', pressed: pm('move'), title: 'คลิกที่พื้นเพื่อเดินไป (ไม่สนศัตรู) · คลิกขวาที่พื้นก็ได้' };
    slots[1] = { icon: 'x:stop', label: 'หยุด', key: 'S', act: 'stop' };
    if (fighters) {
      slots[2] = { icon: 'x:hold', label: 'ยืนเฝ้า', key: 'H', act: 'hold', title: 'ยืนอยู่กับที่ ตีเฉพาะศัตรูที่เข้ามาในระยะ' };
      slots[3] = { icon: 'x:attack', label: 'โจมตี', key: 'A', act: 'target:attack', pressed: pm('attack'), title: 'คลิกที่ศัตรูเพื่อโจมตี · คลิกที่พื้นเพื่อเดินบุก (ตีทุกอย่างที่เจอระหว่างทาง)' };
      slots[4] = { icon: 'x:patrol', label: 'ลาดตระเวน', key: 'P', act: 'target:patrol', pressed: pm('patrol'), title: 'เดินไปกลับระหว่างจุดนี้กับจุดที่คลิก และตีศัตรูที่เจอ' };
    }
    const hero = units.find(u => u.def.hero);
    if (hero && (units.length === 1 || !workers)) {
      if (menu === 'learn') {
        hero.def.abilities.forEach((id, i) => { const A = ABILITIES[id], lv = hero.ab[id], ok = game.canLearn(hero, id);
          slots[i < 4 ? 8 + i : 6] = { icon: `a:${id}:${hero.kind}`, label: `${A.name} ${lv}/${A.ult || A.ult2 ? 1 : 3}`, key: A.key, act: ok ? 'learn:' + id : 'none', disabled: !ok, title: `${A.name} — ${A.desc}${A.ult ? ' (เรียนได้เลเวล 6)' : A.ult2 ? ' (เรียนได้เลเวล 10)' : ''}` }; });
        slots[11 - 4] = null; slots[7] = { icon: 'x:back', label: 'ย้อนกลับ', key: 'Escape', keyLabel: 'Esc', act: 'menu:main' };
        return slots;
      }
      if (hero.points) slots[7] = { icon: 'x:learn', label: `เรียนสกิล (${hero.points})`, key: 'O', act: 'menu:learn', title: 'มีแต้มสกิลเหลือ กดเพื่อเลือกสกิลที่จะเรียน' };
      hero.def.abilities.forEach((id, i) => { const A = ABILITIES[id], lv = hero.ab[id], cd = Math.max(0, hero.cds[id] || 0);
        const si = 6 + i; if (!lv && false) { slots[si] = { icon: `a:${id}:${hero.kind}`, label: A.name, key: A.key, act: 'none', disabled: true, cost: '<span class="cost">ยังไม่เรียน</span>', title: `${A.name} — ${A.desc}` }; return; }
        slots[si] = { icon: `a:${id}:${hero.kind}`, label: A.name, key: A.key, act: A.target === 'passive' ? 'none' : 'cast:' + id, disabled: A.target === 'passive' || cd > 0 || hero.mana < A.mana, pressed: !!(mode && mode.act === 'cast' && mode.id === id),
          cost: `<span class="cost">${A.target === 'passive' ? 'ติดตัว' : cd > 0 ? 'รอ ' + Math.ceil(cd) + ' วิ' : 'มานา ' + A.mana}</span>`, title: `${A.name} — ${fullDesc(A.desc)}${A.target === 'passive' ? '' : ' · กดปุ่มหรือคีย์ ' + A.key + ' เพื่อใช้'}` }; });
    }
    if (workers) {
      slots[5] = { icon: 'x:gather', label: 'เก็บทรัพยากร', key: 'G', act: 'target:gather', pressed: pm('gather'), title: 'คลิกที่เหมืองทองหรือต้นไม้ (หรือคลิกขวาที่มันเลยก็ได้)' };
      slots[6] = { icon: 'x:return', label: 'ส่งของกลับ', key: 'C', act: 'return', disabled: !units.some(u => u.carry), title: 'นำทองหรือไม้ที่ถืออยู่ไปส่งที่อาคารที่ใกล้ที่สุด' };
      slots[7] = { icon: 'x:repair', label: 'ซ่อม', key: 'R', act: 'target:repair', pressed: pm('repair'), title: 'คลิกที่อาคารที่เสียหาย (ใช้ทองและไม้เล็กน้อย)' };
      slots[8] = { icon: 'x:build', label: 'สร้างอาคาร', key: 'B', act: 'menu:build', title: 'เปิดเมนูสร้างอาคาร' };
      const W = BUILDINGS.wall; slots[9] = { icon: 'b:wall', label: 'สร้างกำแพง', key: 'W', act: 'wall', cost: cost(W.gold, W.wood), pressed: !!(mode && mode.act === 'wall'), title: 'กดค้างแล้วลากบนพื้นเพื่อวาดแนวกำแพง โค้งหรือวงกลมก็ได้ ปล่อยเพื่อสร้าง · ราคาต่อท่อน ทอง ' + W.gold + ' ไม้ ' + W.wood };
    }
    return slots;
  }
  const b = blds[0];
  if (b.def.wall && b.done) {
    const G = BUILDINGS.gate, W = BUILDINGS.wall, n = blds.filter(o => o.def.wall).length;
    slots[0] = b.def.gate ? { icon: 'b:wall', label: 'เปลี่ยนเป็นกำแพง', key: 'G', act: 'gate', title: 'ปิดเป็นกำแพงทึบ ไม่มีใครผ่านได้' }
      : { icon: 'b:gate', label: 'เปลี่ยนเป็นประตู', key: 'G', act: 'gate', cost: cost(G.gold - W.gold, G.wood - W.wood), title: 'ทหารฝ่ายเราเดินผ่านได้ ศัตรูต้องทุบให้พัง' };
    slots[11] = { icon: 'x:cancel', label: n > 1 ? `รื้อถอน ${n} ท่อน` : 'รื้อถอน', key: 'Delete', keyLabel: 'Del', act: 'demolish', title: 'รื้อกำแพงที่เลือก ได้ทรัพยากรคืนครึ่งหนึ่ง' };
    return slots;
  }
  if (!b.done) { slots[11] = { icon: 'x:cancel', label: 'ยกเลิกการสร้าง', key: 'Escape', keyLabel: 'Esc', act: 'cancel', title: 'ยกเลิกแล้วได้เงินคืน 75%' }; return slots; }
  if (b.upgrading) { slots[11] = { icon: 'x:cancel', label: 'ยกเลิกยกระดับ', key: 'Escape', keyLabel: 'Esc', act: 'cancel', title: 'ยกเลิกแล้วได้เงินคืนเต็ม' }; return slots; }
  if (b.def.trains) {
    b.def.trains.forEach((k, i) => { const d = UNITS[k]; const lock = d.tier && d.tier > game.tier(0) ? `ต้อง T${d.tier}` : d.req && !game.hasDone(0, d.req) ? 'ต้องมี' + BUILDINGS[d.req].name : '';
      if (lock) { slots[i] = { icon: 'u:' + k, label: d.name, key: d.key, act: 'none', disabled: true, cost: `<span class="cost">${lock}</span>`, title: `${d.name} — ${d.desc} (${lock})` }; return; }
      slots[i] = { icon: 'u:' + k, label: d.name, key: d.key, act: 'train:' + k, cost: `<span class="cost"><i class="gd"></i>${d.gold}${d.wood ? `<i class="wd"></i>${d.wood}` : ''} · ${d.pop} คน</span>`, title: `${d.name} · ทอง ${d.gold}${d.wood ? ' ไม้ ' + d.wood : ''} · ${d.time} วิ — ${d.desc}` }; });
    if (UNITS[b.def.trains[0]].hero) {
      const T = Math.max(1, game.tier(0)), n = game.heroCount(0);
      b.def.trains.forEach((k, i) => { if (!slots[i] || slots[i].disabled) return; if (game.hasHero(0, k)) Object.assign(slots[i], { act: 'none', disabled: true, cost: '<span class="cost">มีแล้ว</span>' }); else if (n >= T) Object.assign(slots[i], { act: 'none', disabled: true, cost: `<span class="cost">ฮีโร่เต็ม (${T})</span>` }); });
      game.P.fallen.slice(0, 3).forEach((h, i) => { const g = 110 + h.level * 40; slots[4 + i] = { icon: 'u:' + h.kind, label: `ชุบชีวิต ${h.def.name}`, key: ['Z', 'X', 'V'][i], act: 'revive:' + h.id, cost: cost(g, 0), title: `ชุบชีวิต ${h.def.name} ระดับ ${h.level} · ทอง ${g} · ${25 + h.level * 4} วิ (เก็บเลเวลและไอเทมไว้)` }; });
    }
    slots[3] = { icon: 'x:rally', label: 'จุดรวมพล', key: 'Y', act: 'target:rally', pressed: pm('rally'), title: 'คลิกที่พื้น เหมือง หรือต้นไม้ ให้ตัวที่ผลิตเสร็จไปรอ/ไปทำงานทันที' };
  }
  if (b.researching) { slots[11] = { icon: 'x:cancel', label: 'ยกเลิกการวิจัย', key: 'Escape', keyLabel: 'Esc', act: 'cancel', title: 'ยกเลิกแล้วได้เงินคืนเต็ม' }; return slots; }
  if (b.def.shop) SHOP_ITEMS.forEach((k, i) => { const I = ITEMS[k]; slots[i] = { icon: 'i:' + k, label: I.name, key: 'QWERASD'[i], act: 'buy:' + k, cost: cost(I.gold, 0), title: `${I.name} · ทอง ${I.gold} — ${I.desc} (ฮีโร่ต้องยืนใกล้ร้าน)` }; });
  if (b.def.drop && b.def.trains && b.def.pop) slots[4] = { icon: 'x:arms', label: 'ระฆังเรียกอาสา', key: 'R', act: 'arms', title: 'ชาวนาใกล้ศาลากลางจับอาวุธช่วยสู้ 45 วิ แล้วกลับไปทำงานเดิม' };
  if (b.def.upgrades) b.def.upgrades.forEach((u, i) => {
    const d = BUILDINGS[u.to], at = b.def.trains ? [2, 5, 6, 7].find(k => !slots[k]) : i;
    const lock = u.tier && u.tier > game.tier(0) ? `ต้อง T${u.tier}` : u.req && !game.hasDone(0, u.req) ? 'ต้องมี' + BUILDINGS[u.req].name : '';
    slots[at] = { icon: 'b:' + u.to, label: 'ยกระดับ ' + d.name, key: u.key, act: lock ? 'none' : 'upgrade:' + i, disabled: !!lock, cost: lock ? `<span class="cost">${lock}</span>` : cost(u.gold, u.wood), title: `${d.name} · ทอง ${u.gold} ไม้ ${u.wood} · ${u.time} วิ — ${d.desc}${lock ? ' (' + lock + ')' : ''}` };
  });
  if (b.def.research) b.def.research.forEach((r, i) => {
    const lvl = game.P.tech[r.id] || 0, L = r.levels[lvl];
    if (!L) { slots[i] = { icon: 'x:' + r.id, label: `${r.name} (สูงสุด)`, key: r.key, act: 'none', disabled: true, cost: `<span class="cost">ระดับ ${lvl}</span>` }; return; }
    const lock = L.tier && L.tier > game.tier(0) ? `ต้อง T${L.tier}` : '';
    slots[i] = { icon: 'x:' + r.id, label: `${r.name} ระดับ ${lvl + 1}`, key: r.key, act: lock ? 'none' : 'research:' + i, disabled: !!lock, cost: lock ? `<span class="cost">${lock}</span>` : cost(L.gold, L.wood), title: `${r.name} ระดับ ${lvl + 1} · ทอง ${L.gold} ไม้ ${L.wood} · ${L.time} วิ — ${r.desc}` };
  });
  return slots;
}

let ICON = null;
const icoImg = k => { const u = ICON ? ICON(k) : null; return u ? `<img class="pi" src="${u}" alt="" draggable="false">` : ''; };   // a unit's picture in the selection and training-queue boxes
export const setIconSource = f => { ICON = f; };
export function renderCommands(el, slots) {
  const html = slots.map((s, i) => !s ? '<div class="cmd empty"></div>' :
    `<button class="cmd" data-i="${i}" ${s.disabled ? 'aria-disabled="true"' : ''} aria-pressed="${!!s.pressed}" title="${esc(s.title || s.label)}">${(() => { const u = ICON && s.icon ? ICON(s.icon) : null; return u ? `<img class="ic" src="${u}" alt="" draggable="false">` : s.icon ? '<span class="ic"></span>' : ''; })()}<span class="cl">${esc(s.label)}</span>${s.cost || ''}<b>${esc(s.keyLabel || s.key || '')}</b></button>`).join('');
  if (el._html !== html) { el._html = html; el.innerHTML = html; }   // only touch the DOM when something changed (keeps the icons from flickering)
}

/* info panel */
export function renderInfo(el, game, sel, focus) {
  const P = game.P;
  if (sel.length <= 1) el._multi = null;
  if (!sel.length && !focus) {
    el.innerHTML = `<div class="por" style="background:#27301f"></div><div class="itx"><h2>Asni Wars</h2><div class="isub">ขั้นที่ 3 · ฮีโร่ มอนสเตอร์ และบอส</div><ul class="ili">
      <li>ลากกรอบหรือคลิกเพื่อเลือกชาวนา</li><li>คลิกขวาที่เหมืองทองหรือต้นไม้เพื่อเก็บทรัพยากร</li><li>เลือกชาวนาแล้วกด "สร้างอาคาร" (B)</li></ul></div>`;
    return;
  }
  if (!sel.length && focus) {   // a resource or neutral thing that was clicked
    const amt = focus.type === 'mine' ? `ทองคงเหลือ ${focus.gold.toLocaleString()}` : focus.type === 'tree' ? `ไม้คงเหลือ ${focus.wood}` : '';
    const name = focus.type === 'mine' ? 'เหมืองทอง' : focus.type === 'tree' ? 'ต้นไม้' : focus.name;
    const lines = focus.type === 'tree' ? ['ตัดหมดแล้วไม่งอกใหม่', 'เลือกชาวนาแล้วคลิกขวาที่ต้นไม้เพื่อตัด'] : focus.type === 'mine' ? ['เลือกชาวนาแล้วคลิกขวาที่เหมืองเพื่อขุด'] : (focus.lines || []);
    const nk = focus.type === 'tree' ? `n:tree:${focus.round ? 1 : 0}:${(focus.cur != null ? focus.cur : focus.leaf || 0x3f7a34).toString(16).padStart(6, '0')}` : focus.type === 'mine' ? `n:mine:${Math.round(focus.x)}:${Math.round(focus.z)}` : null;
    el.innerHTML = `<div class="por" style="background:${PORTRAIT[focus.type] || '#2a2f3a'}">${nk ? icoImg(nk) : ''}</div><div class="itx"><h2>${esc(name)}</h2><div class="isub">${esc(amt || focus.sub || '')}</div><ul class="ili">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>`;
    return;
  }
  if (sel.length > 1) {
    { const n = sel.length, [S, C, MAXN] = n <= 12 ? [40, 6, 12] : n <= 24 ? [28, 8, 24] : [22, 9, 36], shown = sel.slice(0, n > MAXN ? MAXN - 1 : MAXN);
      const h = `<div class="itx msel"><h2>เลือกอยู่ ${n}</h2><div class="multi" style="grid-template-columns:repeat(${C},${S}px);grid-auto-rows:${S}px">${shown.map((e, i) =>
      `<button class="mp" data-pick="${i}" title="${esc(e.def.name)}" style="background:${PORTRAIT[e.kind]}">${icoImg('u:' + e.kind)}<span style="width:${Math.round(e.hp / e.maxHp * 100)}%"></span></button>`).join('')}${n > MAXN ? `<div class="mp more">+${n - shown.length}</div>` : ''}</div></div>`; if (el._multi !== h) { el._multi = h; el.innerHTML = h; } }
    return;
  }
  const e = sel[0], hp = Math.round(e.hp), pct = Math.round(e.hp / e.maxHp * 100);
  let lines = [];
  if (e.type === 'unit') {
    if (e.owner !== 0) lines.push('<b style="color:#ff8a7a">ศัตรู</b>');
    lines.push(`สถานะ: <b>${esc(game.status(e))}</b>`);
    if (e.def.creep) lines.push('<b style="color:#e8c070">มอนสเตอร์ป่า</b> · ฆ่าได้ทอง ' + e.def.bounty + ' และ EXP ฮีโร่');
    const a = game.atk(e), tk = game.players[e.owner].tech, wm = e.def.creep ? 1 : 1 + tk.weapon * .12; if (a) lines.push(`โจมตี ${Math.round(a.dmg[0] * wm)}–${Math.round(a.dmg[1] * wm)}${a.range > 5 ? ' (ยิงไกล)' : ''} · เกราะ ${Math.round((e.militia > 0 ? 4 : e.def.armor || 0) + (e.def.siege || e.def.creep ? 0 : tk.armor * 2) + (e.heroArmor || 0) + (e.auraArmor || 0))}${e.slowT > 0 ? ' · โดนสาปช้า' : ''}${e.stunT > 0 ? ' · มึนงง' : ''}${e.invulT > 0 ? ' · อมตะ' : ''}`);
    if (e.carry) lines.push(`ถืออยู่: ${e.carry.type === 'gold' ? '<i class="gd"></i>ทอง' : '<i class="wd"></i>ไม้'} ${e.carry.amt}`);
  } else {
    if (e.owner !== 0) lines.push('<b style="color:#ff8a7a">อาคารศัตรู</b>');
    if (e.upgrading) lines.push(`กำลังยกระดับ ${Math.floor(e.upgrading.t / e.upgrading.time * 100)}%`);
    if (e.researching) lines.push(`กำลังวิจัย ${e.researching.name} ระดับ ${e.researching.lvl} · ${Math.floor(e.researching.t / e.researching.time * 100)}%`);
    if (e.done && e.def.attack) lines.push(`โจมตี ${e.def.attack.dmg[0]}–${e.def.attack.dmg[1]} · ระยะ ${e.def.attack.range}`);
    if (!e.done) lines.push(`กำลังสร้าง ${Math.floor(e.progress * 100)}% · คนงาน ${e.builders.size} คน${e.builders.size ? '' : ' (สั่งชาวนาคลิกขวาที่อาคารเพื่อช่วยสร้าง)'}`);
    else {
      if (e.def.pop) lines.push(`ให้ประชากร +${e.def.pop} · ตอนนี้ใช้ ${P.popUsed}/${P.popCap}`);
      if (e.def.drop) lines.push('รับ' + e.def.drop.map(t => t === 'gold' ? 'ทอง' : 'ไม้').join('และ'));
      if (e.rally) lines.push('มีจุดรวมพลแล้ว');
    }
    if (!(e.done && e.def.trains)) lines.push(esc(e.def.desc));
  }
  let extra = '';
  if (e.type === 'building' && (e.upgrading || e.researching)) { const w = e.upgrading || e.researching; extra = `<div class="pbar"><span style="width:${Math.floor(w.t / w.time * 100)}%"></span></div>`; }
  if (e.type === 'building' && !e.done) extra = `<div class="pbar"><span style="width:${Math.floor(e.progress * 100)}%"></span></div>`;
  if (e.type === 'building' && e.done && e.def.trains) {
    extra = `<div class="queue">${[...Array(e.def.queueMax || 5).keys()].map(i => { const q = e.queue[i]; return q ? `<button class="qs" data-q="${i}" title="${esc((UNITS[q.kind] || {}).name || '')} · คลิกเพื่อยกเลิก (คืนเงิน)" style="background:${PORTRAIT[q.kind]}">${icoImg('u:' + q.kind)}${i === 0 ? `<span style="height:${Math.round((1 - q.t / q.total) * 100)}%"></span>` : ''}</button>` : '<div class="qs empty"></div>'; }).join('')}</div>` +
      (e.queue[0] ? `<div class="qprog"><div class="isub" style="color:#ffe4a0">กำลังผลิต ${esc(UNITS[e.queue[0].kind].name)} · อีก ${Math.ceil(e.queue[0].total - e.queue[0].t)} วิ</div><div class="pbar"><span style="width:${Math.round(e.queue[0].t / e.queue[0].total * 100)}%"></span></div></div>` : '');
  }
  let heroBar = '';
  if (e.type === 'unit' && e.def.hero) {
    const nx = HERO_XP[e.level] || HERO_XP[9], px = HERO_XP[e.level - 1];
    heroBar = `<div class="hpt" style="color:#9cc8ff">มานา ${Math.round(e.mana)} / ${e.maxMana}</div><div class="hpb mp"><span style="width:${Math.round(e.mana / e.maxMana * 100)}%;background:#4a8ae8"></span></div>
      <div class="isub" style="color:#f2c14e">ระดับ ${e.level}${e.level < 10 ? ` · EXP ${Math.floor(e.xp)}/${nx}` : ' (สูงสุด)'}${e.points ? ` · แต้มสกิล ${e.points}` : ''}</div>
      ${e.owner === 0 ? `<div class="inv">${e.items.map((k, i) => k ? `<button class="it" data-item="${i}" title="${esc(ITEMS[k].name)} — ${esc(ITEMS[k].desc)}${ITEMS[k].use ? ' (คลิกเพื่อใช้)' : ''}" style="background:${ITEMS[k].color}">${esc(ITEMS[k].name.slice(0, 2))}</button>` : '<div class="it empty"></div>').join('')}</div>` : ''}`;
  }
  el.innerHTML = `<div class="por" style="background:${PORTRAIT[e.kind]};border-color:${e.def.hero ? '#f2c14e' : '#9be27a'}">${e.type === 'building' ? icoImg('b:' + e.kind) : ''}</div>
    <div class="itx"><h2>${esc(e.def.name)}${e.vet ? ` <span style="color:#ffd23a" title="ทหารผ่านศึก: ฆ่า ${e.kills || 0} ตัว · ดาวละ +10% ดาเมจ +8% HP">${"★".repeat(e.vet)}</span>` : ""}</h2><div class="hpt">HP ${hp} / ${e.maxHp}</div><div class="hpb"><span style="width:${pct}%"></span></div>${heroBar}${extra}
    <ul class="ili${e.type === 'building' && e.queue && e.queue.length ? ' sm' : ''}">${lines.map(l => `<li>${l}</li>`).join('')}</ul></div>`;
}
