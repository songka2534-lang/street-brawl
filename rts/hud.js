/* Asni Wars — bottom HUD: info panel + command card (4 x 3), rebuilt from the current selection. */
import { BUILDINGS, BUILD_MENU, UNITS } from './data.js?v=6';

const PORTRAIT = { peasant: '#e8d9a0', scout: '#e9eef7', hall: '#c9b48a', house: '#d8c09a', barracks: '#b9a07a', lumber: '#a0784e', smith: '#8f939c', tower: '#9a948a', altar: '#9fb6d8', shop: '#d6a65a', church: '#e2d6c0', workshop: '#9a7a5a', aviary: '#b0a090', mine: '#f2c14e', tree: '#3f7a34' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cost = (g, w) => `<span class="cost"><i class="gd"></i>${g}${w ? `<i class="wd"></i>${w}` : ''}</span>`;

/* which buttons to show; returns [{label,key,act,cost,disabled,pressed,title}] (12 slots, nulls are empty) */
export function commands(game, sel, menu, mode) {
  const slots = Array(12).fill(null);
  if (!sel.length) return slots;
  const units = sel.filter(e => e.type === 'unit'), blds = sel.filter(e => e.type === 'building');
  if (units.length) {
    const workers = units.some(u => u.def.worker);
    if (workers && menu === 'build') {
      BUILD_MENU.forEach((k, i) => {
        const d = BUILDINGS[k], locked = d.tier > 1;
        slots[i] = { label: d.name, key: d.key, act: 'place:' + k, cost: locked ? `<span class="cost">ต้อง T${d.tier}</span>` : cost(d.gold, d.wood), disabled: locked, title: `${d.name} · ทอง ${d.gold} ไม้ ${d.wood} · ${d.time} วิ — ${d.desc}`, pressed: mode && mode.kind === k };
      });
      slots[11] = { label: 'ย้อนกลับ', key: 'Escape', keyLabel: 'Esc', act: 'menu:main' };
      return slots;
    }
    slots[0] = { label: 'เดิน', key: 'M', act: 'target:move', pressed: mode && mode.act === 'move', title: 'คลิกที่พื้นเพื่อเดินไป (หรือคลิกขวาที่พื้นก็ได้)' };
    slots[1] = { label: 'หยุด', key: 'S', act: 'stop' };
    if (workers) {
      slots[4] = { label: 'เก็บทรัพยากร', key: 'G', act: 'target:gather', pressed: mode && mode.act === 'gather', title: 'คลิกที่เหมืองทองหรือต้นไม้ (หรือคลิกขวาที่มันเลยก็ได้)' };
      slots[5] = { label: 'ส่งของกลับ', key: 'C', act: 'return', disabled: !units.some(u => u.carry), title: 'นำทองหรือไม้ที่ถืออยู่ไปส่งที่อาคารที่ใกล้ที่สุด' };
      slots[8] = { label: 'สร้างอาคาร', key: 'B', act: 'menu:build', title: 'เปิดเมนูสร้างอาคาร' };
    }
    return slots;
  }
  const b = blds[0];
  if (!b.done) { slots[11] = { label: 'ยกเลิกการสร้าง', key: 'Escape', keyLabel: 'Esc', act: 'cancel', title: 'ยกเลิกแล้วได้เงินคืน 75%' }; return slots; }
  if (b.def.trains) {
    b.def.trains.forEach((k, i) => { const d = UNITS[k]; slots[i] = { label: d.name, key: d.key, act: 'train:' + k, cost: `<span class="cost"><i class="gd"></i>${d.gold}${d.wood ? `<i class="wd"></i>${d.wood}` : ''} · ${d.pop} คน</span>`, title: `${d.name} · ทอง ${d.gold} · ${d.time} วิ — ${d.desc}` }; });
    slots[1] = { label: 'ยกระดับ', key: 'U', act: 'none', disabled: true, cost: '<span class="cost">รอบที่ 4</span>', title: 'ยกระดับเป็น Tier 2 จะเปิดในรอบที่ 4' };
    slots[2] = { label: 'จุดรวมพล', key: 'Y', act: 'target:rally', pressed: mode && mode.act === 'rally', title: 'คลิกที่พื้น เหมือง หรือต้นไม้ ให้คนที่ผลิตเสร็จไปรอ/ไปทำงานทันที' };
  }
  return slots;
}

export function renderCommands(el, slots) {
  el.innerHTML = slots.map((s, i) => !s ? '<div class="cmd empty"></div>' :
    `<button class="cmd" data-i="${i}" ${s.disabled ? 'aria-disabled="true"' : ''} aria-pressed="${!!s.pressed}" title="${esc(s.title || s.label)}">${esc(s.label)}${s.cost || ''}<b>${esc(s.keyLabel || s.key || '')}</b></button>`).join('');
}

/* info panel */
export function renderInfo(el, game, sel, focus) {
  const P = game.P;
  if (!sel.length && !focus) {
    el.innerHTML = `<div class="por" style="background:#27301f"></div><div class="itx"><h2>Asni Wars</h2><div class="isub">ขั้นที่ 2 · รอบที่ 1: เศรษฐกิจ</div><ul class="ili">
      <li>ลากกรอบหรือคลิกเพื่อเลือกชาวนา</li><li>คลิกขวาที่เหมืองทองหรือต้นไม้เพื่อเก็บทรัพยากร</li><li>เลือกชาวนาแล้วกด "สร้างอาคาร" (B)</li></ul></div>`;
    return;
  }
  if (!sel.length && focus) {   // a resource or neutral thing that was clicked
    const amt = focus.type === 'mine' ? `ทองคงเหลือ ${focus.gold.toLocaleString()}` : focus.type === 'tree' ? `ไม้คงเหลือ ${focus.wood}` : '';
    const name = focus.type === 'mine' ? 'เหมืองทอง' : focus.type === 'tree' ? 'ต้นไม้' : focus.name;
    const lines = focus.type === 'tree' ? ['ตัดหมดแล้วไม่งอกใหม่', 'เลือกชาวนาแล้วคลิกขวาที่ต้นไม้เพื่อตัด'] : focus.type === 'mine' ? ['เลือกชาวนาแล้วคลิกขวาที่เหมืองเพื่อขุด'] : (focus.lines || []);
    el.innerHTML = `<div class="por" style="background:${PORTRAIT[focus.type] || '#2a2f3a'}"></div><div class="itx"><h2>${esc(name)}</h2><div class="isub">${esc(amt || focus.sub || '')}</div><ul class="ili">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>`;
    return;
  }
  if (sel.length > 1) {
    el.innerHTML = `<div class="itx" style="flex:1"><h2>เลือกอยู่ ${sel.length}</h2><div class="multi">${sel.slice(0, 24).map((e, i) =>
      `<button class="mp" data-pick="${i}" title="${esc(e.def.name)}" style="background:${PORTRAIT[e.kind]}"><span style="width:${Math.round(e.hp / e.maxHp * 100)}%"></span></button>`).join('')}</div></div>`;
    return;
  }
  const e = sel[0], hp = Math.round(e.hp), pct = Math.round(e.hp / e.maxHp * 100);
  let lines = [];
  if (e.type === 'unit') {
    lines.push(`สถานะ: <b>${esc(game.status(e))}</b>`);
    if (e.carry) lines.push(`ถืออยู่: ${e.carry.type === 'gold' ? '<i class="gd"></i>ทอง' : '<i class="wd"></i>ไม้'} ${e.carry.amt}`);
    lines.push(esc(e.def.desc));
  } else {
    if (!e.done) lines.push(`กำลังสร้าง ${Math.floor(e.progress * 100)}% · คนงาน ${e.builders.size} คน${e.builders.size ? '' : ' (สั่งชาวนาคลิกขวาที่อาคารเพื่อช่วยสร้าง)'}`);
    else {
      if (e.def.pop) lines.push(`ให้ประชากร +${e.def.pop} · ตอนนี้ใช้ ${P.popUsed}/${P.popCap}`);
      if (e.def.drop) lines.push('รับ' + e.def.drop.map(t => t === 'gold' ? 'ทอง' : 'ไม้').join('และ'));
      if (e.rally) lines.push('มีจุดรวมพลแล้ว');
    }
    if (!(e.done && e.def.trains)) lines.push(esc(e.def.desc));
  }
  let extra = '';
  if (e.type === 'building' && !e.done) extra = `<div class="pbar"><span style="width:${Math.floor(e.progress * 100)}%"></span></div>`;
  if (e.type === 'building' && e.done && e.def.trains) {
    extra = `<div class="queue">${[0, 1, 2, 3, 4].map(i => { const q = e.queue[i]; return q ? `<button class="qs" data-q="${i}" title="คลิกเพื่อยกเลิก (คืนเงิน)" style="background:${PORTRAIT[q.kind]}">${i === 0 ? `<span style="height:${Math.round((1 - q.t / q.total) * 100)}%"></span>` : ''}</button>` : '<div class="qs empty"></div>'; }).join('')}</div>` +
      (e.queue[0] ? `<div class="isub" style="color:#cfd3dc">กำลังผลิต ${esc(UNITS[e.queue[0].kind].name)} · อีก ${Math.ceil(e.queue[0].total - e.queue[0].t)} วิ</div>` : '');
  }
  el.innerHTML = `<div class="por" style="background:${PORTRAIT[e.kind]};border-color:#9be27a"></div>
    <div class="itx"><h2>${esc(e.def.name)}</h2><div class="hpt">HP ${hp} / ${e.maxHp}</div><div class="hpb"><span style="width:${pct}%"></span></div>
    <ul class="ili">${lines.map(l => `<li>${l}</li>`).join('')}</ul>${extra}</div>`;
}
