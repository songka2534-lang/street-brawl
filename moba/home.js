/* Main menu (home): profile, 3D hero on a pedestal over the live map, play modes, dock with heroes / spells / items / map / settings / how-to. */
import { ITEMS, iconSVG } from './shop.js';
const CSS = `
.hm{position:fixed;inset:0;z-index:30;color:#eef3ff;user-select:none;-webkit-user-select:none;touch-action:manipulation;background:linear-gradient(90deg,rgba(6,10,26,.62),rgba(6,10,26,.05) 34%,rgba(6,10,26,.05) 58%,rgba(6,10,26,.66))}
.hm *{box-sizing:border-box}
.hm .gl{background:linear-gradient(180deg,rgba(10,16,40,.9),rgba(10,16,40,.76));border:1px solid rgba(212,171,78,.6);border-radius:14px}
.hm .top{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));background:linear-gradient(rgba(6,10,26,.75),rgba(6,10,26,0));pointer-events:none}
.hm .top>*{pointer-events:auto}
.hm .prof{display:flex;align-items:center;gap:10px;padding:5px 12px 5px 5px}
.hm .av{flex:none;width:42px;height:42px;border-radius:50%;background:linear-gradient(160deg,#ffd66a,#c87a1e);display:grid;place-items:center;color:#3a2206;font-weight:700;font-size:19px;border:2px solid #fff3d1}
.hm .prof input{width:130px;background:transparent;border:none;border-bottom:1px dashed rgba(255,230,160,.5);color:#fff;font:inherit;font-size:15px;font-weight:600;padding:2px 0;outline:none}
.hm .prof small{display:block;color:#9fb0d6;font-size:11px}
.hm .tb{display:flex;gap:8px}
.hm .ib{height:40px;padding:0 13px;display:flex;align-items:center;gap:7px;font:inherit;font-size:13px;color:#eef3ff;cursor:pointer}
.hm svg.i{width:20px;height:20px;flex:none}
.hm .logo{position:absolute;left:50%;top:12px;transform:translateX(-50%);font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:24px;color:#fff3d1;text-shadow:0 0 14px #ffb84a;letter-spacing:.05em;pointer-events:none;white-space:nowrap}
.hm .stage{position:absolute;left:12%;width:36%;top:70px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 196px);touch-action:none;cursor:grab}
.hm .hinfo{position:absolute;left:30%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 104px);transform:translateX(-50%);text-align:center;white-space:nowrap}
.hm .hn{font-size:26px;font-weight:700;text-shadow:0 2px 6px #000}.hm .hn small{display:block;font-size:13px;color:#ffe6a0;font-weight:400}
.hm .hsw{margin-top:7px;display:inline-flex;gap:8px}
.hm .chip{display:flex;align-items:center;gap:7px;height:38px;padding:0 12px 0 5px;font:inherit;font-size:12px;color:#eef3ff;cursor:pointer}
.hm .dot{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;overflow:hidden;position:relative}.hm .dot svg{width:17px;height:17px}
.hm .play{position:absolute;right:max(20px,env(safe-area-inset-right));top:78px;width:340px;padding:14px}
.hm .play h2{margin:0 0 10px;font-size:15px;color:#ffe6a0;font-weight:600;letter-spacing:.05em}
.hm .mode{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:9px;padding:11px 12px;border-radius:12px;border:1px solid rgba(160,180,255,.35);background:linear-gradient(160deg,rgba(26,37,80,.95),rgba(12,21,48,.95));text-align:left;color:#eef3ff;font:inherit;cursor:pointer}
.hm .mode .mi{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center}.hm .mode .mi svg{width:26px;height:26px}
.hm .mode b{display:block;font-size:16px}.hm .mode small{color:#b8c4e6;font-size:12px}
.gmap{display:grid;grid-template-columns:auto 1fr 1fr;gap:6px;align-items:center;margin:0 0 7px}.gmap>span{font-size:12px;color:#ffe6a0;padding:0 2px}.gmap button{display:block;text-align:left;padding:6px 9px;border-radius:11px;border:1px solid rgba(160,180,255,.3);background:rgba(12,21,48,.85);color:#dfe6f6;font:inherit;cursor:pointer}.gmap button.on{border:2px solid #b07cff;background:linear-gradient(180deg,rgba(70,40,110,.9),rgba(30,16,50,.92))}.gmap b{display:block;font-size:13px;color:#f1e8ff}.gmap small{display:block;font-size:10.5px;color:#a9b3cc;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gmap button{min-width:0}
.gms{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 9px}.gms button{display:block;text-align:left;padding:7px 9px;border-radius:11px;border:1px solid rgba(160,180,255,.3);background:rgba(12,21,48,.85);color:#dfe6f6;font:inherit;cursor:pointer}.gms button.on{border:2px solid #f2c14e;background:linear-gradient(160deg,rgba(80,58,14,.95),rgba(40,28,8,.95));color:#fff3d1}.gms b{display:block;font-size:13px}.gms small{display:block;font-size:10.5px;color:#b8c4e6;margin-top:1px}.gms button.on small{color:#f3dcb0}
.hm .mode.gold{border:2px solid #ffd66a;background:linear-gradient(160deg,#5a3d10,#2a1c08)}.hm .mode.gold b{color:#ffe6a0}
.hm .jmi{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center}.hm .jmi svg{width:26px;height:26px}.hm .jn b{display:block;font-size:16px}.hm .jn small{color:#b8c4e6;font-size:12px}
.hm .jn{padding:11px 12px;border-radius:12px;border:1px solid rgba(160,180,255,.35);background:linear-gradient(160deg,rgba(26,37,80,.95),rgba(12,21,48,.95))}
.hm .jr{display:flex;gap:6px;margin-top:9px}
.hm .jr input{flex:1;min-width:0;height:40px;border-radius:9px;border:1px solid rgba(160,180,255,.45);background:rgba(4,8,20,.65);color:#ffe6a0;font:inherit;font-size:20px;letter-spacing:.45em;text-align:center;text-transform:uppercase;outline:none}
.hm .jr input::placeholder{letter-spacing:.05em;font-size:13px;color:#7f8db3}
.hm .jr button{flex:none;height:40px;padding:0 14px;border-radius:9px;border:none;background:linear-gradient(180deg,#9fd0ff,#4a8ee0);color:#06193a;font:inherit;font-weight:700;cursor:pointer}
.hm .err{margin:8px 0 0;color:#ff9a8a;font-size:12px}
.hm .dock{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:6px;padding:7px}
.hm .dk{width:96px;height:78px;border-radius:12px;border:1px solid rgba(160,180,255,.25);background:rgba(20,30,66,.75);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:inherit;font-size:12px;color:#eef3ff;position:relative;cursor:pointer}
.hm .dk svg{width:28px;height:28px}.hm .dk small{position:absolute;top:5px;right:6px;font-size:10px;color:#9fb0d6}.hm .dk span{white-space:nowrap}
.hm .dk:hover,.hm .mode:hover,.hm .ib:hover,.hm .chip:hover{filter:brightness(1.15)}
.hm .ver{position:absolute;right:14px;bottom:8px;font-size:12px;color:#9fb0d6}
.hm .dim{position:absolute;inset:0;background:rgba(4,8,20,.55);display:flex;align-items:center;justify-content:center;z-index:2}
.hm .pnl{width:min(720px,94vw);max-height:min(86vh,640px);overflow:auto;padding:16px 18px}
.hm .pnl h3{margin:0 0 4px;color:#ffe6a0;font-size:18px;display:flex;justify-content:space-between;align-items:center}.hm .pnl h3 span{font-size:12px;color:#9fb0d6;font-weight:400}
.hm .grp{display:flex;align-items:center;gap:7px;margin-top:11px;flex-wrap:wrap}.hm .grp>span{width:96px;font-size:13px;color:#cfd9f2}
.hm .seg{min-height:34px;padding:0 13px;border-radius:9px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;font-size:13px;cursor:pointer}
.hm .seg.on{border-color:#ffd66a;background:#3a2c0e;color:#ffe6a0}
.hm input[type=range]{flex:1;max-width:300px;accent-color:#ffb84a}
.hm .note{font-size:12px;color:#9fb0d6;margin-top:12px;border-top:1px solid rgba(160,180,255,.2);padding-top:9px;line-height:1.6}
.hm .foot{display:flex;justify-content:flex-end;margin-top:14px}
.hm .btn{height:40px;padding:0 18px;border-radius:11px;border:1px solid rgba(255,255,255,.3);background:rgba(8,14,32,.6);color:#eef3ff;font:inherit;font-size:14px;cursor:pointer}
.hm .spg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}
.hm .spg button{display:flex;align-items:center;gap:9px;text-align:left;min-height:56px;border-radius:11px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;font-size:13px;padding:6px 9px;cursor:pointer}
.hm .spg button.on{border:2px solid #ffd66a;background:#2e230b}
.hm .spg i{position:relative;flex:none;width:40px;height:40px;border-radius:50%;overflow:hidden}.hm .spg small{display:block;color:#9fb0d6;font-size:11px;line-height:1.35}
.hm .itg{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:7px;margin-top:10px}
.hm .it{display:flex;gap:8px;align-items:flex-start;padding:7px;border-radius:10px;border:1px solid #2a3a6a;background:#0e1834}
.hm .it svg{flex:none;width:44px;height:44px;border-radius:9px}
.hm .it b{display:block;font-size:13px}.hm .it em{font-style:normal;color:#ffd66a;font-size:11px;margin-left:4px}.hm .it small{display:block;color:#b8c4e6;font-size:11px;line-height:1.35}.hm .it u{text-decoration:none;color:#9fd0ff;display:block;font-size:11px}
.hm .how{font-size:13px;line-height:1.7;color:#dfe6fa}.hm .how b{color:#ffe6a0}.hm .how ul{margin:4px 0 8px;padding-left:20px}
@media (max-height:500px){.hm .top{height:46px}.hm .prof{padding:3px 10px 3px 3px;gap:7px}.hm .av{width:30px;height:30px;font-size:14px}.hm .prof input{width:96px;font-size:12px}.hm .prof small{display:none}
 .hm .ib{height:32px;font-size:11px;padding:0 9px}.hm svg.i{width:16px;height:16px}.hm .logo{font-size:16px;top:12px}
 .hm .play{top:50px;right:max(10px,env(safe-area-inset-right));width:272px;padding:9px}.hm .play h2{font-size:12px;margin-bottom:6px}.hm .mode{padding:6px 8px;margin-bottom:6px;gap:9px}.hm .mode .mi{width:32px;height:32px;border-radius:9px}.hm .mode .mi svg{width:19px;height:19px}.hm .mode b{font-size:13px}.hm .mode small{font-size:10.5px}
 .hm .jn{padding:6px 8px}.hm .jmi{width:32px;height:32px;border-radius:9px}.hm .jmi svg{width:19px;height:19px}.hm .jn b{font-size:13px}.hm .jn small{font-size:10.5px}.hm .jr{margin-top:6px}.hm .jr input,.hm .jr button{height:32px}.hm .jr input{font-size:15px}
 .hm .dock{left:max(10px,env(safe-area-inset-left));transform:none;bottom:max(6px,env(safe-area-inset-bottom));padding:4px;gap:4px}.hm .dk{width:66px;height:50px;font-size:10px;gap:2px}.hm .dk svg{width:19px;height:19px}.hm .dk small{display:none}
 .hm .stage{left:8%;width:40%;top:44px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 136px)}.hm .hinfo{bottom:calc(max(6px,env(safe-area-inset-bottom)) + 64px)}.hm .hn{font-size:17px}.hm .hn small{font-size:10px}.hm .hsw{margin-top:4px;gap:5px}.hm .chip{height:28px;font-size:10px;padding:0 8px 0 3px}.hm .dot{width:22px;height:22px}.hm .dot svg{width:13px;height:13px}.hm .ver{display:none}
 .hm .pnl{padding:10px 14px}.hm .grp{margin-top:7px}.hm .seg{min-height:30px}}
@media (max-width:640px) and (min-height:501px){.hm .play{left:12px;right:12px;width:auto;top:auto;bottom:96px}.hm .stage{left:0;width:100%;top:56px;bottom:560px}.hm .hinfo{left:50%;bottom:auto;top:calc(100% - 556px)}.hm .hn{font-size:20px}.hm .dock{width:calc(100vw - 16px);justify-content:space-between}.hm .dk{flex:1;width:auto;height:64px;font-size:10px}.hm .dk small,.hm .ver,.hm .logo{display:none}.hm .ib{font-size:0;gap:0;padding:0 10px}.hm .prof small{display:none}}
`;
const P = {
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  sw: '<path d="M14 4h6v6l-9 9H8v-3zM5 15l4 4M3 21l3-3"/>',
  net: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3.5 2.7-6 6-6s6 2.5 6 6M14 15c1-.7 2-1 3-1 2.8 0 5 2 5 5"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
  hero: '<path d="M12 2l3 4-3 2-3-2z"/><path d="M5 22l1-8 6-3 6 3 1 8"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  q: '<circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4M12 17.5v.1"/>' };
const ic = (n, c = '#ffe6a0', cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CATN = { all: 'ทั้งหมด', atk: 'โจมตี', mag: 'เวท', def: 'ป้องกัน', boot: 'รองเท้า', jg: 'ป่า', sup: 'ซัพพอร์ต' };
let cssOn = false;
export function homeCSS() { if (cssOn) return; cssOn = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
/* o: { nm, hero, spell, spells, icon, code, busy, err, pnl, icat, S (settings api), ver, upd } */
export function homeHTML(o) {
  const h = o.hero, sp = o.spell;
  let pnl = '';
  if (o.pnl === 'set') { const S = o.S, seg = (k, v, t, on) => `<button class="seg${on ? ' on' : ''}" data-set="${k}:${v}">${t}</button>`;
    pnl = `<div class="pnl gl"><h3>ตั้งค่า <span>บันทึกในเครื่องอัตโนมัติ</span></h3>
      <div class="grp"><span>กราฟิก</span>${S.QN.map((n, i) => seg('gfx', i, n, S.gfx === i)).join('')}<small style="color:#9fb0d6;font-size:12px">มือถือแนะนำ ประหยัด</small></div>
      <div class="grp"><span>เสียงรวม</span><input type="range" min="0" max="100" step="1" value="${S.vol}" data-vol><b data-volv style="min-width:30px">${S.vol}</b></div>
      ${[['m', 'เพลงล็อบบี้'], ['s', 'เสียงเอฟเฟกต์'], ['v', 'เสียงร้องฮีโร่'], ['a', 'เสียงบรรยากาศ']].map(([k, t]) => `<div class="grp"><span>${t}</span><input type="range" min="0" max="100" step="1" value="${S.vols ? S.vols[k] : 100}" data-vk="${k}"><b data-vkv="${k}" style="min-width:30px">${S.vols ? S.vols[k] : 100}</b></div>`).join('')}
      <div class="grp"><span>เสียงฝน</span>${seg('rain', 1, 'เปิด', S.rain)}${seg('rain', 0, 'ปิด', !S.rain)}</div>
      <div class="grp"><span>ป้ายชื่อ</span>${seg('lbl', 1, 'เปิด', S.lbl)}${seg('lbl', 0, 'ปิด', !S.lbl)}</div>
      <div class="grp"><span>ตัวเลขดาเมจ</span>${seg('pop', 1, 'เปิด', S.pop)}${seg('pop', 0, 'ปิด', !S.pop)}</div>
      <div class="grp"><span>วิธีใช้สกิล</span>${[['mix', 'แตะ = อัตโนมัติ · ลาก = เล็งเอง'], ['manual', 'เล็งเองทุกครั้ง'], ['auto', 'อัตโนมัติอย่างเดียว']].map(([v, t]) => `<button class="seg${o.aim.mode === v ? ' on' : ''}" data-aimset="mode:${v}">${t}</button>`).join('')}</div>
      <div class="grp"><span>เลือกเป้าจาก</span>${[['hero', 'ฮีโร่ก่อน'], ['near', 'ใกล้สุด'], ['low', 'เลือดน้อยสุด']].map(([v, t]) => `<button class="seg${(o.aim.pri || 'hero') === v ? ' on' : ''}" data-aimset="pri:${v}">${t}</button>`).join('')}</div>
      <div class="grp"><span>วงแดงใต้เป้า</span><button class="seg${o.aim.mark ? ' on' : ''}" data-aimset="mark:1">เปิด</button><button class="seg${!o.aim.mark ? ' on' : ''}" data-aimset="mark:0">ปิด</button></div>
      <div class="grp"><span>แตะศัตรูล็อกเป้า</span><button class="seg${o.aim.tapLock ? ' on' : ''}" data-aimset="tapLock:1">เปิด</button><button class="seg${!o.aim.tapLock ? ' on' : ''}" data-aimset="tapLock:0">ปิด</button></div>
      <div class="grp"><span>เวอร์ชัน</span><b class="seg" style="cursor:default">v${esc(o.ver)}</b><button class="seg" data-upd>${esc(o.upd || 'ตรวจอัปเดต')}</button></div>
      <div class="note">ปุ่มควบคุม — คอม: WASD เดิน · Space ตี (กดค้าง) · 1 2 3 สกิล · F สกิลชาเลนเจอร์ · B วาป · ล้อเมาส์ซูม<br>มือถือ: จอยซ้ายเดิน · ปุ่มขวาตีและใช้สกิล · ลากปุ่มสกิลเพื่อเล็ง</div>
      <div class="foot"><button class="btn" data-pclose>ปิด</button></div></div>`; }
  else if (o.pnl === 'spell') pnl = `<div class="pnl gl"><h3>สกิลชาเลนเจอร์ <span>เลือก 1 สกิล ใช้ได้ทุกเกม · ปุ่ม F</span></h3><div class="spg">${o.spells.map(s => `<button class="${s.id === sp.id ? 'on' : ''}" data-sp="${s.id}"><i>${o.icon(s.id)}</i><span><b>${s.n}</b> <small>คูลดาวน์ ${s.cd} วิ · ${s.d}</small></span></button>`).join('')}</div><div class="foot"><button class="btn" data-pclose>เสร็จ</button></div></div>`;
  else if (o.pnl === 'items') { const cat = o.icat || 'all', list = ITEMS.filter(it => cat === 'all' || it.cat === cat);
    pnl = `<div class="pnl gl" style="width:min(900px,96vw)"><h3>ไอเทม <span>${ITEMS.length} ชิ้น · ซื้อได้ในเกมที่ร้านค้า</span></h3><div class="grp">${Object.keys(CATN).map(k => `<button class="seg${k === cat ? ' on' : ''}" data-icat="${k}">${CATN[k]}</button>`).join('')}</div>
      <div class="itg">${list.map(it => `<div class="it">${iconSVG(it, 44)}<div><b>${esc(it.n)}<em>${it.price}</em></b><small>${esc(it.st)}</small>${it.ab ? `<u>${esc(it.ab)}</u>` : ''}${it.from.length ? `<small style="color:#7f8db3">ประกอบจาก ${it.from.map(esc).join(', ')}</small>` : ''}</div></div>`).join('')}</div>
      <div class="foot"><button class="btn" data-pclose>ปิด</button></div></div>`; }
  else if (o.pnl === 'howto') pnl = `<div class="pnl gl"><h3>วิธีเล่น <span>5 ต่อ 5 · 3 เลน + ป่า</span></h3><div class="how">
      <b>เป้าหมาย</b><ul><li>ทำลายป้อมตามเลน แล้วทุบคริสตัลหลักของทีมแดงให้แตก</li><li>ครีปออกทุก 30 วินาที เดินเคียงครีปจะปลอดภัยกว่าเดินเดี่ยว</li></ul>
      <b>เก็บเงินและเก่งขึ้น</b><ul><li>ฆ่าครีป มอนป่า และฮีโร่ศัตรู ได้ทอง เอาไปซื้อไอเทมที่ร้านค้าในเกม</li><li>บัฟฟ้า: มานาฟื้นไว · บัฟแดง: ตีติดไฟ · มังกร: บัฟทั้งทีม · ยักษ์หิน: ครีปแกร่ง</li></ul>
      <b>เอาตัวรอด</b><ul><li>เลือดน้อยให้กดวาป (B) กลับฐาน น้ำพุจะฟื้นเลือดให้</li><li>ซ่อนในพุ่มหญ้า ศัตรูมองไม่เห็น · ระวังยืนในระยะป้อมศัตรูตอนไม่มีครีป</li></ul>
      <b>ควบคุม</b><ul><li>คอม: WASD เดิน · Space ตี · 1 2 3 สกิล · F สกิลชาเลนเจอร์ · B วาป · ล้อเมาส์ซูม</li><li>มือถือ: จอยซ้ายเดิน · ปุ่มขวาตีและใช้สกิล</li></ul>
      <b>เล่นกับเพื่อน</b><ul><li>กด "สร้างห้องออนไลน์" แล้วส่งรหัส 5 ตัวให้เพื่อน เพื่อนกรอกในช่อง "เข้าห้องด้วยรหัส" · สูงสุด 10 คน ช่องว่างจะมีบอทเติม</li></ul><p style="margin:10px 0 0;font-size:11px;color:#8090b8">เสียงประกอบ: Kenney, lentikula และผู้สร้างใน Combat Sound Effects Pack (CC0) · leohpaz "8 Magic Attacks" (CC-BY 4.0) · เสียงร้อง: Male Grunt/Yelling Sounds, EZduzziteh (CC0) · PlumpDev "Female Gruntwork" (CC-BY 4.0) · เพลง: Emma_MA "QaziJamJam" (CC0)</p></div>
      <div class="foot"><button class="btn" data-pclose>เข้าใจแล้ว</button></div></div>`;
  return `<div class="top"><div class="prof gl"><div class="av">${esc((o.nm || 'P').trim().charAt(0).toUpperCase() || 'P')}</div><div><input data-name maxlength="12" value="${esc(o.nm)}" autocomplete="off" aria-label="ชื่อในเกม"><small>แตะเพื่อเปลี่ยนชื่อในเกม</small></div></div>
    <div class="tb"><button class="ib gl" data-pnl="howto">${ic('q', '#ffe6a0', 'i')}วิธีเล่น</button><button class="ib gl" data-pnl="set">${ic('gear', '#ffe6a0', 'i')}ตั้งค่า</button></div></div>
  <div class="logo">ASNI VALLEY</div>
  <div class="stage" data-stage></div>
  <div class="hinfo"><div class="hn">${esc(h.n)}<small>${esc(h.r)}</small></div>
    <div class="hsw"><button class="chip gl" data-pnl="heroes"><span class="dot" style="background:#2a3a7a">${ic('hero')}</span>เปลี่ยนฮีโร่</button><button class="chip gl" data-pnl="trial"><span class="dot" style="background:#5a3a10">${ic('target')}</span>ทดลองฮีโร่</button><button class="chip gl" data-pnl="spell"><span class="dot">${o.icon(sp.id)}</span>${esc(sp.n)}</button></div></div>
  <div class="play gl"><h2>เริ่มเกม</h2>
    <div class="gmap"><span>แผนที่</span>${[['asni', 'หุบเขาอัสนี', '3 เลน · แม่น้ำ · มังกร + ยักษ์หิน'], ['demon', 'ป่าปีศาจ', '2 เลน · เกาะลอย · โกเลมกลางเกาะ']].map(([k, t, d]) => `<button class="${(o.map || 'asni') === k ? 'on' : ''}" data-map="${k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    <div class="gms">${[[5, o.map === 'demon' ? '5 ต่อ 5 · 2 เลน' : '5 ต่อ 5 · 3 เลน', 'เกมเต็ม 15–20 นาที'], [3, '3 ต่อ 3 · 1 เลน', 'เล่นสั้น 8–10 นาที · ทอง/XP ×1.5']].map(([v, t, d]) => `<button class="${(o.gm || 5) === v ? 'on' : ''}" data-gm="${v}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    <button class="mode gold" data-m="bot"><span class="mi" style="background:#8a5a1a">${ic('sw', '#fff3d1')}</span><span><b>เล่นกับบอท</b><small>${(o.gm || 5) === 3 ? '3 ต่อ 3' : '5 ต่อ 5'} · เลือกความยากบอท 3 ระดับ</small></span></button>
    <button class="mode" data-m="host"><span class="mi" style="background:#1f3f7a">${ic('net', '#bfe0ff')}</span><span><b>${o.busy === 'host' ? 'กำลังสร้างห้อง…' : 'สร้างห้องออนไลน์'}</b><small>ได้รหัส 5 ตัว ส่งให้เพื่อน · สูงสุด ${(o.gm || 5) === 3 ? 6 : 10} คน</small></span></button>
    <div class="jn"><div style="display:flex;gap:12px;align-items:center"><span class="mi jmi" style="background:#2c5a3a">${ic('key', '#c8f5d2')}</span><span><b>เข้าห้องด้วยรหัส</b><small>กรอกรหัสที่เพื่อนส่งมา</small></span></div>
      <div class="jr"><input data-code maxlength="5" placeholder="รหัส 5 ตัว" value="${esc(o.code)}" autocapitalize="characters" autocomplete="off" spellcheck="false"><button data-join>${o.busy === 'join' ? '…' : 'เข้าห้อง'}</button></div></div>
    ${o.err ? `<p class="err">${esc(o.err)}</p>` : ''}</div>
  <div class="dock gl">${[['heroes', 'hero', 'ฮีโร่', o.nHero + ' ตัว'], ['spell', 'bolt', 'สกิลชาเลนเจอร์', o.spells.length], ['items', 'bag', 'ไอเทม', ITEMS.length], ['map', 'map', 'ชมแผนที่', ''], ['set', 'gear', 'ตั้งค่า', ''], ['howto', 'q', 'วิธีเล่น', '']].map(([k, i, t, s]) => `<button class="dk" data-pnl="${k}">${s !== '' ? `<small>${s}</small>` : ''}${ic(i)}<span>${t}</span></button>`).join('')}</div>
  <div class="ver">v${esc(o.ver)}</div>
  ${pnl ? `<div class="dim" data-dim>${pnl}</div>` : ''}`;
}
/* 3D hero on a pedestal, drawn by the map's own renderer right after the map (one WebGL canvas). */
export function heroStage(A) {
  const THREE = A.THREE, R = A.overlay.renderer; let H = null, kit = null, col = '#ffd66a', el = null, yaw = 0, yawV = 0, drag = null, t = 0, flash = 1, intro = [], ii = 0, it = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 100);
  scene.add(new THREE.HemisphereLight('#dfe6ff', '#4a3a5a', 1.4)); const key = new THREE.DirectionalLight('#fff1dc', 2.4); key.position.set(3, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#7fb2ff', 2.2); rim.position.set(-4, 4, -5); scene.add(rim);
  const add = m => { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; return m; };
  const ped = new THREE.Group(); scene.add(ped);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, .28, 48), new THREE.MeshStandardMaterial({ color: '#2a2f4a', metalness: .6, roughness: .35 })); disc.position.y = -.14; ped.add(disc);
  const rimR = new THREE.Mesh(new THREE.TorusGeometry(1.86, .05, 8, 72), new THREE.MeshBasicMaterial({ color: '#ffd66a' })); rimR.rotation.x = Math.PI / 2; rimR.position.y = .01; ped.add(rimR);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.95, 2.35, 72), add(new THREE.MeshBasicMaterial({ color: '#ffcf6a', opacity: .55, side: THREE.DoubleSide }))); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; ped.add(ring);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), add(new THREE.MeshBasicMaterial({ color: '#ffe3a0', opacity: .3 }))); glow.rotation.x = -Math.PI / 2; glow.position.y = .015; ped.add(glow);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.9, 14, 40, 1, true), add(new THREE.MeshBasicMaterial({ color: '#fff3d0', opacity: .07, side: THREE.DoubleSide }))); beam.position.y = 7; ped.add(beam);
  const INTRO = { tank: ['Spawn_Ground', 'Melee_2H_Attack_Slice'], fighter: ['Spawn_Ground', 'Melee_2H_Attack_Spinning'], assassin: ['Spawn_Ground', 'Melee_Dualwield_Attack_Slice'], mage: ['Spawn_Ground', 'Ranged_Magic_Summon'], marksman: ['Spawn_Ground', 'Ranged_Bow_Release'], support: ['Spawn_Ground', 'Ranged_Magic_Raise'] };
  const SIDLE = { tank: 'Melee_2H_Idle', fighter: 'Melee_2H_Idle', assassin: 'Idle_B', mage: 'Idle_A', marksman: 'Ranged_Bow_Idle', support: 'Idle_A' };
  let skn = 0;
  function build() { if (H) { ped.remove(H.root); H = null; } if (!kit || !A.RIG.has(kit)) return;
    try { H = A.makeRigHero(kit); H.root.visible = true; H.root.position.set(0, 0, 0); H.root.rotation.set(0, 0, 0); ped.add(H.root); } catch (e) { console.warn('home hero', e); H = null; return; }
    rim.color.set(col); intro = (INTRO[kit] || []).filter(n => A.RIG.clips[n]); ii = 0; it = 0; flash = 1; H.idleS = A.RIG.clips[SIDLE[kit]] ? SIDLE[kit] : H.idle; A.setClip(H, intro.length ? intro[0] : H.idleS); if (A.applySkin) A.applySkin(H, skn); }
  function post(dt) { if (!el || !document.body.contains(el)) return; const r = el.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return;
    t += dt; if (!H && kit && A.RIG.has(kit)) build();
    if (H) { if (ii < intro.length) { it += dt; const c = A.RIG.clips[intro[ii]]; if (it >= (c ? c.duration : 1) - .05) { ii++; it = 0; A.setClip(H, ii < intro.length ? intro[ii] : H.idleS); } } H.mixer.update(dt); if (H.carry) try { A.doCarry(H, 0, dt); } catch (e) { } }
    if (!drag) { yaw += yawV * dt; yawV *= Math.pow(.04, dt); if (Math.abs(yawV) < .05) yaw += (0 - yaw) * Math.min(1, dt * .8); }
    ped.rotation.y = yaw; flash = Math.max(0, flash - dt * .9); ring.material.opacity = .4 + .25 * Math.sin(t * 2) + flash * .6; ring.scale.setScalar(1 + flash * .35); beam.material.opacity = .06 + flash * .14;
    const asp = r.width / r.height; cam.aspect = asp; cam.position.set(0, 3.4, asp < .62 ? 24 : 19); cam.lookAt(0, 3.3, 0); cam.updateProjectionMatrix();
    const cr = R.domElement.getBoundingClientRect(), W = cr.width, Hh = cr.height, x = Math.max(0, r.left - cr.left), y = Math.max(0, cr.bottom - r.bottom), w = Math.min(r.width, W - x), h = Math.min(r.height, Hh - y);
    const ac = R.autoClear, ex = R.toneMappingExposure, rt = R.getRenderTarget(); R.setRenderTarget(null); R.autoClear = false; R.clearDepth(); R.toneMappingExposure = 1.1;
    R.setScissorTest(true); R.setViewport(x, y, w, h); R.setScissor(x, y, w, h);
    try { R.render(scene, cam); } finally { R.setScissorTest(false); R.setViewport(0, 0, W, Hh); R.setScissor(0, 0, W, Hh); R.autoClear = ac; R.toneMappingExposure = ex; R.setRenderTarget(rt); } }
  const pd = e => { drag = { x: e.clientX, y0: yaw }; try { el.setPointerCapture(e.pointerId); } catch (er) { } };
  const pm = e => { if (!drag) return; const ny = drag.y0 + (e.clientX - drag.x) / 120; yawV = (ny - yaw) / .016; yaw = ny; };
  const pu = () => { drag = null; };
  return {
    attach(node) { if (el === node) return; if (el) { el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.removeEventListener('pointercancel', pu); }
      el = node; if (!el) return; el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('pointercancel', pu); A.home.post(post); },
    hero(k, c, sk = 0) { if (k === kit && H) { if (A.applySkin) A.applySkin(H, sk); skn = sk; return; } kit = k; col = c || col; skn = sk; build(); },
    close() { el = null; A.home.post(null); if (H) { ped.remove(H.root); H = null; } kit = null; } };
}
