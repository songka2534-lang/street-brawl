import { ITEMS, SETS } from './shop.js?v=1210a';
import { icon, SPELLS } from './icons.js?v=1209x';
import { heroSelect } from './select.js?v=1210c';
import { homeCSS, homeHTML, heroStage } from './home.js?v=1214a';
import { createSfx } from './sfx.js?v=1209v';
/* Thunder Valley MOBA — single-player combat slice: hero, minion waves, towers, nexus, gold, items */
const CSS = `
.gh{position:fixed;inset:0;pointer-events:none;z-index:7;font-family:inherit;color:#eef3ff}
.gh .pe{pointer-events:auto}
.gtop{position:absolute;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;background:rgba(8,14,32,.78);border:1px solid rgba(212,171,78,.6);border-radius:12px;padding:6px 14px;font-size:14px;white-space:nowrap}
.gtop b{color:#ffd66a;font-variant-numeric:tabular-nums}
.gexit{position:absolute;top:max(10px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(8,14,32,.78);color:#eef3ff;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}
.gsk{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:250px;height:230px}
.gbtn{position:absolute;border-radius:50%;border:2px solid #d4ab4e;background:rgba(12,21,48,.88);color:#ffe6a0;font:inherit;cursor:pointer;display:grid;place-items:center;text-align:center;line-height:1.15;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.gbtn .cd{position:absolute;inset:0;border-radius:50%;pointer-events:none}
.gbtn .cn{position:absolute;inset:0;display:grid;place-items:center;font-size:20px;font-weight:700;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none}
.gbtn .kh{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);font-size:10px;color:#9aa6c6}
.gbtn.lowmp{border-color:#3f6fd8;color:#8cb4ff}
.gbtn.atk{width:96px;height:96px;right:0;bottom:0;font-size:15px;font-weight:700;background:radial-gradient(circle at 40% 35%,#3a4a7a,#141f44)}
.gbtn.s{width:64px;height:64px;font-size:12px}
.gbtn.s.lock{filter:grayscale(.85) brightness(.6)}.gbtn.s.lock .cn{font-size:12px!important;color:#ffe6a0}
.gxp{position:absolute;inset:-5px;width:52px;height:52px;pointer-events:none;transform:rotate(-90deg)}.gxp circle{fill:none;stroke-width:3.5}.gxp .bg{stroke:rgba(0,0,0,.55)}.gxp .fg{stroke:#ffd66a;stroke-linecap:round;transition:stroke-dashoffset .3s}
.glv{position:absolute;right:-9px;bottom:6px;z-index:3;width:20px;height:20px;border-radius:50%;background:linear-gradient(#ffe08a,#c87a1e);border:1.5px solid #fff3d1;color:#3a2206;font:700 11px/17px system-ui,sans-serif;text-align:center}
.glvup{position:absolute;left:50%;top:30%;transform:translateX(-50%);text-align:center;pointer-events:none;opacity:0}.glvup b{display:block;font:700 30px/1.1 Georgia,serif;letter-spacing:.06em;color:#fff3d1;text-shadow:0 0 14px #ffb84a,0 2px 0 #8a5a1a}.glvup small{display:block;font-size:13px;color:#ffe6a0;text-shadow:0 1px 3px #000}
.glvup.go{animation:glvA 2.2s ease-out}@keyframes glvA{0%{opacity:0;transform:translate(-50%,10px) scale(.8)}12%{opacity:1;transform:translate(-50%,0) scale(1.06)}20%{transform:translate(-50%,0) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}
.gmm{position:absolute;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));width:170px;height:170px;border-radius:12px;border:2px solid rgba(212,171,78,.85);background:#25402d;box-shadow:0 2px 10px rgba(0,0,0,.5);touch-action:none}
@media (max-height:500px){.gmm{width:118px;height:118px;border-radius:10px}}
.gend{position:absolute;inset:0;z-index:20;background:rgba(4,8,20,.74);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px;pointer-events:auto;overflow:auto}
.gend .ban{font:700 46px/1 Georgia,serif;letter-spacing:.12em;color:#fff3d1;text-shadow:0 0 22px #ffb84a,0 3px 0 #8a5a1a}.gend .ban.l{color:#d9e2f5;text-shadow:0 0 18px #7f9fd8,0 3px 0 #2a3a6a}
.gend .sub{font-size:13px;color:#cfd9f2;margin:6px 0 10px;text-align:center}
.gend .tbls{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.gend table{border-collapse:collapse;min-width:min(470px,96vw);background:rgba(10,16,40,.9);border-radius:12px;overflow:hidden;font-size:12.5px}.gend th{background:rgba(255,255,255,.06);color:#9fb0d6;font-weight:400;padding:5px 6px}.gend td{padding:5px 6px;text-align:center;border-top:1px solid rgba(255,255,255,.06)}.gend td.n{text-align:left;white-space:nowrap}
.gend .tb{outline:1px solid #4a8ee0}.gend .tr{outline:1px solid #e05a4a}.gend tr.me td{background:rgba(255,214,106,.13)}
.gend .hi{display:inline-block;width:22px;height:22px;border-radius:50%;vertical-align:middle;margin-right:6px;overflow:hidden;position:relative}.gend .hi svg{width:22px;height:22px}
.gend .mvp{display:inline-block;padding:0 5px;margin-left:4px;border-radius:6px;background:linear-gradient(#ffe08a,#c87a1e);color:#3a2206;font-size:10px;font-weight:700}
.gend .dm{display:inline-block;height:6px;border-radius:3px;background:#ff8a5a;vertical-align:middle;margin-right:4px}
.gend .btns{display:flex;gap:10px;margin-top:12px}.gend button{height:42px;padding:0 22px;border-radius:11px;border:1px solid rgba(255,255,255,.3);background:rgba(8,14,32,.7);color:#eef3ff;font:inherit;font-size:15px;cursor:pointer}.gend button.g{border:none;background:linear-gradient(#ffe08a,#e39a2a);color:#3a2206;font-weight:700}
@media (max-height:500px){.gend .ban{font-size:30px}.gend table{font-size:11px}.gend td,.gend th{padding:3px 5px}.gend .sub{margin:3px 0 6px}.gend .btns{margin-top:8px}.gend button{height:34px}}
.gico{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}.gbtn{box-shadow:0 2px 8px rgba(0,0,0,.55)}.gbtn .kh{z-index:2;background:rgba(0,0,0,.55);border-radius:6px;padding:0 4px;color:#e6ecfa}.gbtn .cd,.gbtn .cn{z-index:1}
.gbtn.gsp{width:56px;height:56px;border-color:#ffd66a}.gbtn.grc{border-color:#5a8ad8}
.gpas{position:absolute;top:max(10px,env(safe-area-inset-top));left:calc(max(12px,env(safe-area-inset-left)) + 196px);width:42px;height:42px;border-radius:11px;border:1px solid #d4ab4e;overflow:visible;background:#0c1530}.gpas .gico{border-radius:10px;overflow:hidden}.gpas .pv{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);white-space:nowrap;font-size:10px;line-height:14px;padding:0 5px;border-radius:7px;background:rgba(8,14,32,.9);border:1px solid #d4ab4e;color:#ffe6a0}.gpas.glow{box-shadow:0 0 0 2px #ffd66a,0 0 14px #ffd66a}
.gbuf{position:absolute;top:max(10px,env(safe-area-inset-top));left:calc(max(12px,env(safe-area-inset-left)) + 246px);display:flex;gap:4px;pointer-events:none}.gbuf i{font-style:normal;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font-size:11px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;border:2px solid rgba(255,255,255,.7)}
.gspl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:4px 0 10px}.gspl button{display:flex;align-items:center;gap:6px;text-align:left;min-height:46px;border-radius:10px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;font-size:12px;padding:4px 6px;cursor:pointer;line-height:1.15}.gspl button.on{border-color:#ffd66a;box-shadow:0 0 0 1px #ffd66a inset}.gspl i{position:relative;flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden}.gspl small{display:block;color:#9fb0d6;font-size:10px}
.gbtn.grc{width:56px;height:56px;font-size:13px;border-color:#5a8ad8;color:#bfe0ff}
.gmsg{position:absolute;left:50%;top:22%;transform:translateX(-50%);font-size:22px;font-weight:700;text-shadow:0 2px 8px #000;text-align:center;white-space:nowrap}
.gov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(4,8,20,.6);pointer-events:auto}
.gcard{background:#0c1530;border:2px solid #d4ab4e;border-radius:14px;padding:18px;width:min(560px,94vw);max-height:92vh;overflow:auto;text-align:center}
.gcard h2{margin:0 0 4px;font-size:22px;color:#ffd66a}
.gcard p{margin:4px 0 12px;color:#aab6d6;font-size:14px}
.gpk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}
.gpk button{border:1px solid #33447a;border-radius:10px;background:#101b3a;color:#e6ecfa;font:inherit;padding:10px 6px;cursor:pointer;min-height:76px}
.gpk button.on{border-color:#ffd66a;box-shadow:0 0 0 1px #ffd66a inset;background:#1a2550}
.gpk i{display:block;width:34px;height:34px;border-radius:50%;margin:0 auto 4px}
.gpk small{display:block;color:#8a97ba;font-size:12px}
.ggo{min-height:46px;border-radius:10px;border:2px solid #6e5110;background:linear-gradient(#f6d67a,#c39535);color:#2a1a04;font:inherit;font-size:16px;font-weight:700;padding:0 26px;cursor:pointer}
.ggo2{min-height:46px;border-radius:10px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;padding:0 18px;cursor:pointer;margin-left:8px}
.gkeys{font-size:12px;color:#8a97ba;margin-top:10px}
.gmode{display:flex;flex-direction:column;gap:8px;margin:10px 0}.gmode button{display:block;text-align:left;min-height:52px;border-radius:12px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;padding:8px 14px;cursor:pointer}.gmode button b{display:block;font-size:16px;font-weight:600}.gmode button span{font-size:13px;color:#9fb0d6}.gmode button.gold{border-color:#d4ab4e}.gmode button.gold b{color:#ffe6a0}
.gname{display:flex;align-items:center;gap:8px;justify-content:center;font-size:14px;color:#cfd9f2;margin:6px 0}.gname input,.gcodein{font:inherit;font-size:16px;border-radius:9px;border:1px solid #33447a;background:#0b1430;color:#fff;padding:8px 10px;min-height:40px}.gcodein{display:block;width:220px;margin:10px auto;text-align:center;letter-spacing:.35em;font-size:24px;text-transform:uppercase}
.gerr{color:#ff9a8a;font-size:14px}.gwait{color:#ffe6a0}.gcode{display:flex;gap:6px;justify-content:center;margin:6px 0 10px}.gcode i{font-style:normal;width:42px;text-align:center;font-size:26px;font-weight:700;background:#141f44;border:1px solid #d4ab4e;border-radius:9px;padding:4px 0;color:#ffe6a0}
.grow2{display:flex;gap:8px;justify-content:center;margin-bottom:10px}.grow2 button{min-height:38px;border-radius:9px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;font-size:14px;padding:0 14px;cursor:pointer}
.gteams{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;text-align:left}.gteams>div{border-radius:10px;padding:8px}.gtb{background:#10244a;border:1px solid #2f5fa8}.gtr{background:#3a1420;border:1px solid #a8434f}.gteams b{display:block;font-size:14px;margin-bottom:4px}.gtb b{color:#9fd0ff}.gtr b{color:#ff9a8a}
.gslot{font-size:13px;padding:5px 7px;border-radius:7px;margin-bottom:4px;background:rgba(0,0,0,.35);display:flex;align-items:center;gap:4px;flex-wrap:wrap}.gslot small{margin-left:auto;color:#9fb0d6;font-size:12px}.gslot em{font-style:normal;font-size:11px;color:#ffe6a0}.gslot.bot{opacity:.6}.gslot.me{box-shadow:0 0 0 1px #5fd36a inset}
.gdf{display:flex;align-items:center;gap:6px;justify-content:center;margin:0 0 8px;font-size:14px;color:#cfd9f2}.gdf span{min-width:92px;text-align:right;margin-right:4px}.gdf button{min-height:38px;min-width:64px;border-radius:9px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;font-size:14px;cursor:pointer}.gdf button.on{border-color:#ffd66a;background:#1a2550;color:#ffe6a0;box-shadow:0 0 0 1px #ffd66a inset}
.gsc b{font-size:16px}
.gset{position:absolute;top:max(10px,env(safe-area-inset-top));left:calc(max(12px,env(safe-area-inset-left)) + 112px);min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(8,14,32,.78);color:#eef3ff;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}
.gcx{position:absolute;right:max(36px,env(safe-area-inset-right));bottom:calc(max(16px,env(safe-area-inset-bottom)) + 250px);width:70px;height:70px;border-radius:50%;border:2px dashed #ff9a8a;color:#ffd0c8;font-size:13px;display:none;place-items:center;background:rgba(80,20,20,.6)}
.gcx.hot{background:rgba(200,50,40,.9);color:#fff;border-style:solid}
.gbtn.aiming{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.gopt{text-align:left;font-size:14px;color:#cfd9f2}.gopt b{display:block;margin:10px 0 4px;color:#ffe6a0;font-weight:600}.gopt label{display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer}.gopt input[type=range]{flex:1}
@media (max-width:700px),(max-height:480px){.gsk{transform:scale(.82);transform-origin:right bottom}.gtop{font-size:12px;gap:8px;padding:4px 10px}}
.gmk{position:absolute;left:50%;top:19%;transform:translateX(-50%) scale(.6);opacity:0;display:flex;align-items:center;gap:12px;padding:7px 26px 7px 7px;border-radius:44px;background:linear-gradient(90deg,rgba(64,22,8,.93),rgba(30,12,6,.86));border:2px solid #d4ab4e;box-shadow:0 0 24px rgba(255,140,40,.45);pointer-events:none;transition:transform .28s cubic-bezier(.3,1.6,.5,1),opacity .25s;white-space:nowrap}
.gmk.on{opacity:1;transform:translateX(-50%) scale(1)}.gmk .hi{width:56px;height:56px;border-radius:50%;border:2px solid #ffe6a0;overflow:hidden;position:relative;flex:none}.gmk .hi svg{width:100%;height:100%}
.gmk b{display:block;font:700 30px/1.05 Georgia,serif;letter-spacing:.05em;color:#ffe6a0;text-shadow:0 0 12px #ff8a2a,0 2px 0 #7a3a10}.gmk small{display:block;font-size:13px;color:#f3dcc0;margin-top:2px}
.gmk.foe{border-color:#c8433a;background:linear-gradient(90deg,rgba(52,10,16,.93),rgba(24,8,12,.86));box-shadow:0 0 24px rgba(255,60,60,.35)}.gmk.foe b{color:#ffd0c8;text-shadow:0 0 12px #ff3a3a,0 2px 0 #6a1010}
.gsoc{position:absolute;top:calc(max(10px,env(safe-area-inset-top)) + 184px);right:max(12px,env(safe-area-inset-right));display:flex;gap:10px}
.gsb{width:44px;height:44px;border-radius:50%;border:2px solid #d4ab4e;background:rgba(12,21,48,.88);color:#ffe6a0;font-size:21px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.gsm{position:absolute;top:3px;right:104px;display:none;gap:6px}.gsm.on{display:flex}
.gsm button{height:38px;min-width:38px;border-radius:19px;border:1px solid rgba(255,255,255,.3);background:rgba(10,16,40,.5);color:#fff;font:inherit;font-size:20px;line-height:1;cursor:pointer;padding:0 8px;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.gsl button{display:flex;align-items:center;gap:6px;font-size:13px;padding:0 11px 0 9px;color:#fff;white-space:nowrap}.gsl i{width:10px;height:10px;border-radius:50%;flex:none;box-shadow:0 0 6px currentColor}
.gemo{position:absolute;left:0;top:0;min-width:40px;height:40px;padding:0 6px;border-radius:10px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.5);display:grid;place-items:center;font-size:24px;pointer-events:none;will-change:transform}.gemo.txt{font:800 18px/1 system-ui,sans-serif;color:#c8433a}
.gpin{position:absolute;left:0;top:0;padding:3px 10px;border-radius:8px;background:var(--c);color:#fff;font-size:14px;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.6);pointer-events:none;white-space:nowrap;will-change:transform}.gpin:after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:var(--c)}
@media (max-height:500px){.gsoc{top:calc(max(10px,env(safe-area-inset-top)) + 130px)}.gsm{gap:5px}.gsm button{height:34px;min-width:34px;font-size:18px}.gsl button{font-size:12px;padding:0 9px 0 8px}.gmk .hi{width:40px;height:40px}.gmk b{font-size:21px}.gmk small{font-size:11px}}
.grcp{position:absolute;left:max(16px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 64px);width:330px;max-height:calc(100% - 90px);overflow:auto;padding:12px 14px;border-radius:16px;background:linear-gradient(180deg,rgba(40,10,14,.78),rgba(16,8,14,.7));border:1px solid rgba(200,67,58,.8);pointer-events:auto;font-size:13px;z-index:3}
.grcp .kh{display:flex;align-items:center;gap:10px}.grcp .hi{width:42px;height:42px;border-radius:50%;border:2px solid #ffe6a0;overflow:hidden;position:relative;flex:none}.grcp .hi svg{width:100%;height:100%}
.grcp .kl{font-size:11.5px;color:#f3b6ae}.grcp .kn{font-size:17px;font-weight:600}.grcp .kn em{font-style:normal;font-size:11px;padding:1px 6px;border-radius:6px;background:#3a1010;color:#ffd0c8;margin-left:4px}.grcp .ka{font-size:11.5px;color:#c9b8c0}
.grcp .tt{display:flex;justify-content:space-between;margin:10px 0 4px;color:#e6d6da}.grcp .tt b{font-size:15px;color:#fff}.grcp .sp{display:flex;height:8px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.08)}.grcp .sp i{display:block}
.grcp .lg{display:flex;gap:10px;font-size:11px;color:#cbbfc4;margin:5px 0 6px}.grcp .rw{display:flex;align-items:center;gap:9px;padding:5px 0;border-top:1px solid rgba(255,255,255,.08)}.grcp .rw .ic{width:28px;height:28px;border-radius:8px;flex:none;overflow:hidden;position:relative}.grcp .rw .ic svg{width:100%;height:100%}
.grcp .rw .t{flex:1;min-width:0}.grcp .rw .t div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.grcp .rw small{display:block;font-size:11px;color:#bba9b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.grcp .rw .v{text-align:right}.grcp .rw .v b{font-size:14px}.grcp .rw .bar{width:76px;height:4px;background:rgba(255,255,255,.1);border-radius:2px;margin-top:3px}.grcp .rw .bar i{display:block;height:4px;border-radius:2px}
.grcp .tip{margin-top:8px;font-size:12px;color:#ffd6a0}.gdim{position:absolute;inset:0;background:#7a7a7a;mix-blend-mode:saturation;pointer-events:none;opacity:0;transition:opacity .5s}.gdim.on{opacity:1}.gdim2{position:absolute;inset:0;background:rgba(6,10,20,.1);pointer-events:none;opacity:0;transition:opacity .5s}.gdim2.on{opacity:1}
.grsp{position:absolute;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 52px);transform:translateX(-50%);text-align:center;pointer-events:none;display:none}.grsp.on{display:block}.grsp small{display:block;font-size:13px;color:#cfd6e6;text-shadow:0 1px 3px #000}.grsp b{display:block;font:700 40px/1 Georgia,serif;color:#fff;text-shadow:0 2px 8px #000}
.gemo.say{font-size:14px;font-weight:600;line-height:1;white-space:nowrap;color:#1a2440;padding:0 10px;height:30px;border-radius:12px}.gemo.say:after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fff}
@media (max-height:500px){.grcp{width:290px;top:calc(max(8px,env(safe-area-inset-top)) + 50px);padding:9px 11px;font-size:12px}.grcp .hi{width:34px;height:34px}.grcp .kn{font-size:15px}.grsp b{font-size:30px}}
`;
const ATK_CLIP = { skwar: 'Melee_1H_Attack_Chop', skmage: 'Ranged_Magic_Shoot', skxbow: 'Ranged_2H_Shoot', tank: 'Melee_2H_Attack_Chop', fighter: 'Melee_2H_Attack_Chop', assassin: 'Melee_Dualwield_Attack_Slice', mage: 'Ranged_Magic_Shoot', marksman: 'Ranged_Bow_Release', support: 'Ranged_Magic_Shoot' };
const SK_CLIP = { tank: [['Running_A', 1.4], 'Melee_Blocking', ['Melee_2H_Attack_Chop', .9], 'Melee_2H_Attack_Slice', ['Melee_2H_Attack_Chop', .9]], fighter: [['Melee_2H_Attack_Spinning', 1.8], ['Melee_2H_Attack_Chop', 1.6], 'Melee_2H_Attack_Slice', 'Melee_2H_Attack_Slice', ['Melee_2H_Attack_Spinning', 1.8]],
  assassin: ['Use_Item', ['Melee_Dualwield_Attack_Stab', 1.6], ['Melee_Dualwield_Attack_Chop', 3], 'Use_Item', ['Melee_Dualwield_Attack_Chop', 3]], mage: ['Ranged_Magic_Shoot', 'Ranged_Magic_Raise', 'Ranged_Magic_Spellcasting_Long', 'Ranged_Magic_Shoot', 'Ranged_Magic_Spellcasting_Long'],
  marksman: [['Ranged_Bow_Release', 1.3], ['Dodge_Backward', .8], 'Ranged_Bow_Release', 'Use_Item', ['Ranged_Bow_Release', 1.3]], support: ['Ranged_Magic_Shoot', 'Use_Item', ['Ranged_Magic_Summon', 1.3], 'Ranged_Magic_Shoot', ['Ranged_Magic_Summon', 1.3]] };
Object.assign(SK_CLIP, { skwar: [['Melee_Block_Attack', 1.2], ['Skeletons_Taunt', 1.6], ['Melee_1H_Attack_Jump_Chop', 1], 'Throw', ['Skeletons_Taunt', 1.4]],
  skmage: ['Ranged_Magic_Shoot', 'Ranged_Magic_Raise', ['Ranged_Magic_Summon', 1.2], 'Ranged_Magic_Spellcasting', 'Ranged_Magic_Spellcasting_Long'],
  skrogue: [['Melee_1H_Attack_Stab', 1.4], 'Use_Item', ['Melee_Dualwield_Attack_Chop', 2], 'Throw', ['Melee_Dualwield_Attack_Slice', 2.5]],
  skxbow: ['Ranged_2H_Shoot', ['Dodge_Backward', .8], 'Ranged_2H_Shoot', 'Ranged_2H_Shoot', ['Ranged_2H_Shoot', 2]],
  slime: ['Jump_Full_Short', 'Ranged_Magic_Shoot', 'Melee_2H_Attack_Chop', 'Ranged_Magic_Shoot', 'Ranged_Magic_Raise'],
  bat: ['Melee_2H_Attack_Chop', 'Ranged_Magic_Shoot', 'Ranged_Magic_Raise', 'Ranged_Magic_Shoot', 'Melee_2H_Attack_Chop'],
  dragon: ['Ranged_Magic_Shoot', 'Melee_2H_Attack_Chop', 'Ranged_Magic_Shoot', 'Melee_2H_Attack_Chop', 'Melee_2H_Attack_Chop'] });
const BASE = { tank: { atk: 60, ap: 0, armor: 60, mr: 40, as: .9, range: 3.8 }, fighter: { atk: 75, ap: 0, armor: 48, mr: 36, as: 1, range: 3.8 }, assassin: { atk: 92, ap: 0, armor: 28, mr: 22, as: 1.15, range: 3.4 },
  mage: { atk: 34, ap: 80, armor: 20, mr: 25, as: .85, range: 13.5, ranged: 1 }, marksman: { atk: 80, ap: 0, armor: 20, mr: 20, as: 1.2, range: 11, ranged: 1 }, support: { atk: 40, ap: 45, armor: 30, mr: 30, as: .85, range: 9, ranged: 1 } };
/* new heroes start from their archetype's base and get a nudge */
for (const [k, a, t] of [['skwar', 'tank', { atk: 62, armor: 56 }], ['skmage', 'mage', { ap: 85 }], ['skrogue', 'assassin', { atk: 88 }], ['skxbow', 'marksman', { atk: 64 }], ['slime', 'tank', { atk: 55, armor: 58, mr: 46 }], ['bat', 'assassin', { atk: 82, as: 1.2 }], ['dragon', 'fighter', { atk: 72, mr: 40 }]]) BASE[k] = Object.assign({}, BASE[a], t);
const MIN = { m: { hp: 380, atk: 28, range: 2.6, as: 1, armor: 10, speed: 5, gold: 40 }, g: { hp: 260, atk: 38, range: 8, as: .9, armor: 0, speed: 5, gold: 40 }, c: { hp: 850, atk: 70, range: 9, as: .6, armor: 30, speed: 4.4, gold: 80 } };
let LANES = ['top', 'mid', 'bot'], NL = 3, MIDI = 1, DMK = false;   // set per map in createGame

export function createGame(A) {
  LANES = A.laneNames || ['top', 'mid', 'bot']; NL = LANES.length; MIDI = NL === 3 ? 1 : 0; DMK = A.mapK === 'demon';
  const ARCH = {}; for (const h of A.HD) ARCH[h.kit] = h.arch || h.kit; const AR = k => ARCH[k] || k;
  const { THREE, scene } = A;
  const safe = f => f && ((...a) => { if (!G.on || !P) return; try { f(...a); } catch (e) { console.warn('game fx', e); } });
  const fx = Object.assign({}, A.fx, { fxBall: (a, b, c, d, s, on) => A.fx.fxBall(a, b, c, d, s, safe(on)), fxArrow: (a, b, c, d, on, sc) => A.fx.fxArrow(a, b, c, d, safe(on), sc) });
  /* sounds that follow the visual effects, so each skill sounds like what it shows */
  { const warm = c => { if (typeof c !== 'string' || c[0] !== '#' || c.length < 7) return false; const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16); return r > 200 && r - b > 90 && g < 200; };
    const S = (name, p, vol, k) => { try { if (p && typeof p === 'object' && p.x !== undefined) SFX.play(name, p, vol, k); } catch (e) { } };
    const wrap = (n, f) => { const o = fx[n]; if (typeof o !== 'function') return; fx[n] = (...a) => { f(...a); return o.apply(fx, a); }; };
    wrap('fireBoom', (p, k) => S('explode', p, 1, 1 + (k || 1) * .7));
    wrap('boom', (p, c, k) => S(warm(c) ? 'explode' : 'whoomp', p, warm(c) ? .9 : .7, Math.min(2, (k || 1) * .45)));
    wrap('slam', (p, c, k) => S('quake', p, 1, Math.min(1.6, (k || 3) / 3)));
    wrap('shockwave', p => S('whoomp', p, 1));
    wrap('debris', p => S('rubble', p, .9));
    wrap('bigHit', p => S('quake', p, .8, .7));
    wrap('xCross', p => S('slash', p, .9));
    wrap('impact3', (p, c, k) => S(c === '#ffffff' || c === '#9fe8ff' ? 'arrowHit' : 'magicHit', p, .8));
    wrap('fxHit', (p, c, k) => S(warm(c) ? 'explode' : (k || 1) >= 1 ? 'clang' : 'stab', p, warm(c) ? .6 : .8, .4));
    wrap('fxBall', (a, b, c) => S(warm(c) ? 'fireball' : 'magic', a, .8));
    wrap('fxArrow', a => S('shot', a, .8));
    wrap('fxDome', f => { try { S('shield', typeof f === 'function' ? f() : f, .9); } catch (e) { } });
    wrap('spr', (n, p) => { if (/^explosion/.test(n)) S('explode', p, .7, .6); else if (/electric/.test(n)) S('thunder', p, .8, .8); else if (n === 'charge') S('charge', p, .8); else if (/magic_0/.test(n)) S('magicHit', p, .5); });
    wrap('addShake', k => { if (k >= .6 && P) S('whoomp', P, Math.min(1, k)); }); }
  if (!document.getElementById('gameCss')) { const st = document.createElement('style'); st.id = 'gameCss'; st.textContent = CSS; document.head.appendChild(st); }
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), R = Math.random, rr = (a, b) => a + (b - a) * R();
  const G = { on: false, heroIdx: 0, T: 0 };
  const SFX = createSfx({ vol: () => (A.settings ? A.settings.vol : 80), lv: () => (A.settings && A.settings.vols) || null, listener: () => (P ? { x: P.x, z: P.z } : null) }); G.sfx = SFX;
  const kitOf = u => u === P ? (A.HD[G.heroIdx] || A.HD[0]).kit : u.kit || (A.HD[u.hi] || A.HD[0]).kit;
  const VKIT = { skwar: 'tank', skmage: 'fighter', skrogue: 'marksman', skxbow: 'marksman' }, VOK = new Set(['tank', 'fighter', 'assassin', 'mage', 'marksman', 'support']);
  const vocal = (u, kind, vol = 1) => { try { if (!u) return; const k = VKIT[kitOf(u)] || kitOf(u); if (VOK.has(k)) SFX.vox(k, kind, u === P ? null : u, vol); } catch (e) { } };
  let P = null, units = [], timers = [], zones = [], hud = null, nextWave = 8, wave = 0, over = false, kills = 0, lastStats = '', recall = null, atkHeld = false;
  const TEAM_MAT = { b: A.std('#3d7fd9', { roughness: .5, metalness: .1 }), r: A.std('#d9473d', { roughness: .5, metalness: .1 }) };
  const after = (s, fn) => timers.push({ t: G.T + s, fn });
  const pos = (u, dy = 0) => V3(u.x, u.y + dy, u.z);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const enemy = (u, team) => u.alive && u.team !== team;
  const visible = u => !(u.invisUntil > G.T);
  /* ---------- structures (towers, nexus) from the map ---------- */
  function structs() {
    for (const t of A.towers) t.g.visible = true;
    for (const t of A.towers) if (G.mode === 3 && !(t.lane === LANES[MIDI] && t.tier < 2)) t.g.visible = false; else units.push(mkUnit({ kind: 'tower', team: t.team, lane: t.lane, laneK: t.lane, lu: laneU(Math.max(0, LANES.indexOf(t.lane)), t.g.position.x, t.g.position.z).u, tier: t.tier, g: t.g, x: t.g.position.x, z: t.g.position.z, y: t.g.position.y, max: [4000, 4500, 5000][t.tier], atk: 260, as: .9, range: 13, armor: 60, mr: 60, radius: 2.8, bw: 92, col: t.team === 'b' ? '#4fa3ff' : '#e24b4a', bh: 13.5 }));
    for (const n of A.nexi) units.push(mkUnit({ kind: 'nexus', team: n.team, g: n.g, x: n.g.position.x, z: n.g.position.z, y: n.g.position.y, max: 7000, atk: 300, as: .9, range: 12, armor: 60, mr: 60, radius: 7.5, bw: 120, col: n.team === 'b' ? '#4fa3ff' : '#e24b4a', bh: 15 }));
  }
  function mkUnit(o) { const u = Object.assign({ id: ++uid, alive: true, hp: o.max, mp: 0, mpMax: 0, ap: 0, mr: 0, armor: 0, cd: 0, speed: 0, radius: .8, y: A.gy(o.x, o.z), shield: 0, shieldEnd: 0, dr: 0, drEnd: 0, slowK: 0, slowEnd: 0, spdK: 0, spdEnd: 0, stunEnd: 0, invisUntil: 0, invulnUntil: 0, burn: null }, o);
    u.bar = o.kind === 'minion' ? null : A.mkBar({ name: o.name || '', lv: o.kind === 'hero' ? 1 : 0, w: o.bw || 44, col: o.col, max: o.max, mp: o.mpMax || 0, tick: o.kind === 'hero' ? 500 : 1000 }); if (u.bar) u.bar.on = false; byId.set(u.id, u); return u; }
  function hittable(u) { if (!u.alive) return false;
    if (u.kind === 'tower') { if (u.tier === 0) return true; return !units.some(o => o.kind === 'tower' && o.alive && o.team === u.team && o.lane === u.lane && o.tier < u.tier); }
    if (u.kind === 'nexus' && G.mode === 3) return !units.some(o => o.kind === 'tower' && o.alive && o.team === u.team);
    if (u.kind === 'nexus') return units.some(o => o.kind === 'tower' && !o.alive && o.team === u.team && o.tier === 2);
    return true; }
  /* ---------- minions ---------- */
  const SG = A.SG, NM = A.neutralM;
  /* phones (graphics = ประหยัด): each minion is 2 merged meshes instead of ~10, built once per team/type */
  const MLOW = {};
  function mergeLow(team, type) { const key = team + type; if (MLOW[key]) return MLOW[key]; const src = minionMeshFull(team, type); src.position.set(0, 0, 0); src.rotation.set(0, 0, 0); src.updateMatrixWorld(true);
    const byMat = new Map(); src.traverse(o => { if (!o.isMesh) return; const g0 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g0.applyMatrix4(o.matrixWorld); if (!g0.attributes.normal) g0.computeVertexNormals(); if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(g0); });
    const parts = []; for (const [m, gs] of byMat) { let n = 0; for (const g of gs) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let k = 0;
      for (const g of gs) { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; g.dispose(); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.computeBoundingSphere(); parts.push([geo, m]); }
    return (MLOW[key] = parts); }
  function mixUp(u, H, dt) { const far = P && Math.abs(u.x - P.x) + Math.abs(u.z - P.z) > 90; u.mxA = (u.mxA || 0) + dt; if (far && u.mxA < .25) return; H.mixer.update(Math.min(.25, u.mxA)); u.mxA = 0; }
  function minionMesh(team, type) { if (type !== 'c' && A.settings && A.settings.gfx === 0) { try { const g = new THREE.Group(); for (const [geo, m] of mergeLow(team, type)) g.add(new THREE.Mesh(geo, m)); g.userData = { low: 1 }; return g; } catch (e) { console.warn('low minion', e); } } return minionMeshFull(team, type); }
  function minionMeshFull(team, type) { const g = new THREE.Group(), tm = TEAM_MAT[team], add = (geo, m, par = g) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; par.add(x); return x; };
    if (type === 'c') { add(SG.carriage, NM); const b = add(SG.barrel, NM); b.position.set(0, 1.25, .1); const w1 = add(SG.wheel, NM), w2 = add(SG.wheel, NM); w1.position.set(-.72, .5, -.4); w2.position.set(.72, .5, -.4); add(SG.flag, tm); g.scale.setScalar(1.25); g.userData = { wheels: [w1, w2], barrel: b }; return g; }
    add(SG.torsoN, NM); add(SG.torsoT, tm); const limb = (x, y) => { const l = new THREE.Group(); l.position.set(x, y, 0); g.add(l); return l; };
    const lL = limb(-.17, .95), lR = limb(.17, .95), aL = limb(-.42, 1.62), aR = limb(.42, 1.62); add(SG.leg, NM, lL); add(SG.leg, NM, lR); add(SG.arm, NM, aL); add(SG.arm, NM, aR);
    if (type === 'm') { add(SG.helmK, NM); add(SG.plume, tm); add(SG.sword, NM, aR); add(SG.shield, tm, aL); } else { add(SG.helmG, NM); add(SG.strap, NM); const mu = add(SG.musket, NM, aR); mu.position.set(0, -.62, .1); }
    g.scale.setScalar(1.2); g.userData = { lL, lR, aL, aR }; return g; }
  function spawnWave() { wave++; for (const team of ['b', 'r']) for (let li = 0; li < NL; li++) { if (G.mode === 3 && li !== MIDI) continue; const types = ['m', 'm', 'm', 'g', 'g']; if (wave % 3 === 0) types.push('c');
      types.forEach((ty, k) => { const C = A.lanes[li], len = C.getLength(), du = (k * 2.2 + 1) / len, u0 = team === 'b' ? .035 - du : .965 + du, p = C.getPointAt(Math.min(1, Math.max(0, u0))), st = MIN[ty];
        const mb = minBuff[team] > 0 ? 1 : 0, m = mkUnit({ kind: 'minion', type: ty, team, lane: li, u: u0, len, lat: rr(-1.6, 1.6), x: p.x, z: p.z, max: st.hp * (mb ? 1.5 : 1), atk: st.atk * (mb ? 1.3 : 1), range: st.range, as: st.as, armor: st.armor, speed: st.speed * (DMK ? 1.25 : 1), radius: ty === 'c' ? 1.4 : .7, col: team === 'b' ? '#4fa3ff' : '#e24b4a', bw: ty === 'c' ? 54 : 40, bh: ty === 'c' ? 3.4 : 3.3, ph: R() * 6 });
        m.g = minionMesh(team, ty); m.g.position.set(p.x, A.gy(p.x, p.z), p.z); scene.add(m.g); units.push(m); }); } for (const tm of ['b', 'r']) if (minBuff[tm] > 0) minBuff[tm]--; }
  /* ---------- damage, death ---------- */
  const dealBA = (s_, d_, a_, t_ = 'phy', o_ = {}) => deal(s_, d_, a_, t_, Object.assign({ ba: 1 }, o_));
  function deal(src, dst, amt, type = 'phy', o = {}) { if (NC() || !G.on || !P || !dst || !dst.alive || !hittable(dst) || dst.invulnUntil > G.T) return 0;
    if (src && src.dragonEnd > G.T) amt *= 1 + (src.dragonK || 0); if (dst.markEnd > G.T && src && src.team !== dst.team) amt *= 1.15;
    if (dst.swallowBy && dst.swallowEnd > G.T && src !== dst.swallowBy) return 0; if (o.ba && src && src.blindEnd > G.T) { if (P && dist(src, P) < 30) A.popText(dst.x, dst.y + (dst.bh || 4) + .8, dst.z, 'พลาด', '#b0b0c0'); return 0; }
    if (src && src.weakEnd > G.T) amt *= .7; if (src && src.kit === 'skrogue' && dst.kind === 'hero' && behind(src, dst)) amt *= 1.25; if (dst.kit === 'slime' && type === 'phy') amt *= .8;
    if (src && src.buffR > G.T && dst.kind !== 'tower' && dst.kind !== 'nexus' && !(dst.redT > G.T)) { dst.redT = G.T + 1; dst.slowK = Math.max(dst.slowEnd > G.T ? dst.slowK : 0, .2); dst.slowEnd = G.T + 1; dst.burn = { dps: 30, end: G.T + 2, t: 0, src }; }
    if (dst.kind === 'jungle' && src && src.kind === 'hero') { dst.lastHeroHit = src; if (!dst.passive) { if (!dst.aggro || !dst.aggro.alive) dst.aggro = src; for (const q of units) if (q !== dst && q.kind === 'jungle' && q.alive && !q.passive && !q.aggro && q.sub === dst.sub && Math.hypot(q.hx - dst.hx, q.hz - dst.hz) < 6) q.aggro = src; } }
    let d = amt; if (type === 'phy') d *= 100 / (100 + Math.max(0, dst.armor * (dst.shredEnd > G.T ? 1 - dst.shredK : 1) * (1 - (src && src.apen || 0)))); else if (type === 'mag') d *= 100 / (100 + Math.max(0, dst.mr - (src && src.mpenF || 0)) * (1 - (src && src.mpen || 0)));
    if (dst.drEnd > G.T) d *= 1 - dst.dr; d = Math.max(1, Math.round(d));
    let left = d; if (dst.shield > 0 && dst.shieldEnd > G.T) { const a = Math.min(dst.shield, left); dst.shield -= a; left -= a; }
    dst.hp -= left; dst.lastHit = src; dst.hitT = G.T;
    if (dst === P && recall) cancelRecall(); if (dst.bot && dst.recall) botRecallCancel(dst);
    if (src && src.kind === 'hero' && dst.kind === 'hero' && src.team !== dst.team) { dst.lastHero = src; dst.lastHeroT = G.T; for (const t of units) if ((t.kind === 'tower' || t.kind === 'nexus') && t.alive && t.team === dst.team && dist(t, src) < t.range + src.radius) t.tgt = src; }
    if (src === P && P.ls && type === 'phy') heal(P, d * P.ls, true); if (src && src.kit === 'bat' && o.ba) heal(src, d * .15, true); if (src && src.vampEnd > G.T) heal(src, d * .4, true);
    if (src && src.kind === 'hero' && dst.kind === 'hero' && src.team !== dst.team) stt(src).dmg += d;
    if (dst.kind === 'hero' && dst.hp > 0 && (d >= dst.max * .06 || o.crit) && G.T - (dst.hurtT || -9) > 1.4) { dst.hurtT = G.T; vocal(dst, 'hurt', dst === P ? 1 : .75); }
    const show = src === P || dst === P; if (show) SFX.play(o.crit ? 'crit' : dst === P ? 'hurt' : type === 'mag' ? 'hitM' : 'hitP', dst); else if (P && src && dst.kind !== 'tower' && dst.kind !== 'nexus') SFX.play('farHit', dst, src.kind === 'hero' || dst.kind === 'hero' ? .9 : .55); if (dst.kind === 'hero') logDmg(src, dst, d, type, o); if (show) dmgPop(dst, left, type, o.crit, d - left, dst === P); netDmg(src, dst, left, type, o.crit, d - left);
    if (G.trial && src === P && dst !== P && d > 0) G.trial.log.push([G.T, d]); if (G.trial && G.trial.god && dst === P && dst.hp <= 0) dst.hp = 1;
    if (dst.hp <= 0 && dst.kind === 'hero' && cheatDeath(dst)) { syncBar(dst, true); return d; }
    syncBar(dst, true); if (dst.hp <= 0) kill(dst, src); return d; }
  /* floating damage numbers (HOK style): colour by damage type, big shaking crits, red when you are hit */
  const DMGC = { phy: '#fff3d6', mag: '#d3a8ff', true: '#ffffff' };
  function dmgPop(dst, v, type, crit, ab, me) { if (!dst) return; const x = dst.x + rr(-.7, .7), y = dst.y + (dst.bh || 4) + .5, z = dst.z, small = dst.kind === 'minion' || dst.kind === 'jungle';
    if (ab >= 1) A.popText(x, y + .9, z, 'ดูดซับ ' + Math.round(ab), '#cfd6e0', { cls: 'd ab', key: 'ab' + dst.id, val: ab, pre: '' });
    if (v < 1) return;
    if (me) { A.popText(x, y, z, '-' + Math.round(v), '#ff5a4a', { cls: 'd me', key: 'me' + dst.id, val: v, sign: '-' }); return; }
    if (crit) { A.popText(x, y + .3, z, Math.round(v).toLocaleString('en-US'), '#ffc93c', { cls: 'd c', pre: '✦ คริ' }); return; }
    const t = DMGC[type] ? type : 'phy'; A.popText(x, y, z, String(Math.round(v)), DMGC[t], { cls: 'd' + (small ? ' sm' : ''), key: 'd' + dst.id + t, val: v }); }
  /* host → remote player: show the numbers on their screen too (hits they deal or take) */
  function netDmg(src, dst, v, type, crit, ab) { if (!G.net || !G.net.host) return; const msg = pid => G.net.api.send(pid, { t: 'd', i: dst.id, v: Math.round(v), k: type === 'mag' ? 1 : type === 'true' ? 2 : 0, c: crit ? 1 : 0, a: Math.round(ab), me: dst.remote ? 1 : 0 });
    if (dst.remote && dst.pid !== undefined) msg(dst.pid); if (src && src.remote && src.pid !== undefined && src !== dst) msg(src.pid); }
  function heal(u, v, quiet) { if (NC() || !G.on || !u || !u.alive) return; const a = Math.min(v, u.max - u.hp); if (a <= 0) return; u.hp += a; if (!quiet && a >= 5) A.popText(u.x - .6, u.y + 4.4, u.z, '+' + Math.round(a), '#6ee07a', { cls: 'd hl', key: 'hl' + u.id, val: a, sign: '+' }); syncBar(u); }
  function shieldU(u, v, dur) { if (NC()) return; u.shield = v; u.shieldEnd = G.T + dur; syncBar(u); }
  function syncBar(u, hit) { const B = u.bar; if (!B) return; B.max = u.max; if (hit) { B.trail = Math.max(B.trail, B.hp); B.last = A.now(); } B.hp = Math.max(0, u.hp); if (B.hp > B.trail) B.trail = B.hp; B.sh = u.shieldEnd > G.T ? u.shield : 0; B.shEnd = A.now() + 99; if (u.mpMax) { B.mpMax = u.mpMax; B.mp = u.mp; } }
  function gold(v, u) { if (NC()) return; v = Math.round(v * GMUL()); stt(P).gold += v; SFX.play(v >= 100 ? 'coin' : 'tick'); A.shop().addGold(v); A.popText(u.x + .8, u.y + (u.bh || 3) + 1.2, u.z, '+' + v + ' ทอง', '#ffd66a'); }
  function kill(u, src) { if (!P || NC()) return; u.alive = false; u.hp = 0; if (u.bar) u.bar.on = false; if (u.kind === 'hero') { u.buffB = 0; u.buffR = 0; }
    if (u.kind === 'minion') { xpNear(u, u.team, u.type === 'c' ? 70 : 35, 16, src); for (const b of bots) if (b.alive && b.team !== u.team) { if (b === src) earn(b, MIN[u.type].gold, u); else if (dist(b, u) < 14) earn(b, 12, u); } if (src === P) { gold(MIN[u.type].gold, u); kills++; } else if (P.alive && u.team === 'r' && dist(u, P) < 14) gold(12, u);
      if (u.bar) A.removeBar(u.bar); u.bar = null; const g = u.g, t0 = G.T; zones.push({ upd: () => { const k = (G.T - t0) / .8; g.rotation.z = Math.min(1, k * 2) * 1.3; g.position.y -= .03; if (k >= 1) { scene.remove(g); const i = units.indexOf(u); if (i >= 0) units.splice(i, 1); return true; } } }); }
    else if (u.kind === 'tower') { SFX.play('tower', u); xpNear(u, u.team, 120, 25, null); fx.fireBoom(pos(u), 1.2, 60, .8); fx.debris(pos(u), 8); fx.addShake(.8); u.g.visible = false; if (u.team === 'r' && (src === P || dist(u, P) < 25)) gold(150, u); for (const b of bots) if (b.team !== u.team && b.alive && dist(b, u) < 25) earn(b, 150, u);
      msg(u.team === 'r' ? 'ทำลายป้อมศัตรูได้!' : 'ป้อมทีมเราถูกทำลาย', u.team === 'r' ? '#ffd66a' : '#ff8a7a'); }
    else if (u.kind === 'nexus') { SFX.play('tower'); fx.fireBoom(pos(u), 2, 120, 1.2); fx.addShake(1.4); u.g.visible = false; bc({ t: 'end', w: u.team === 'r' ? 'b' : 'r', st: endStats() }); endGame(u.team === 'r'); }
    else if (u.kind === 'jungle') jgDie(u, src);
    else if (u.dummy) { u.deadUntil = G.T + 2; u.recall = null; setAnim('Death_A', 2.4, u); if (u.ring) u.ring.visible = false; }
    else if (u.bot) botDie(u, src);
    else if (u === P) { const kb = killer(u, src); P.fxs = []; P.dash = null; const rt = respawnT(); P.deadUntil = G.T + rt; setAnim('Death_A', rt + 1); score.r++; if (kb && kb.bot) earn(kb, 300, u); assist(u, kb); bc({ t: 'kf', k: kb ? kb.id : 0, v: u.id, kn: kb ? kb.name : '', vn: u.name, vt: u.team }); killSnd(u, kb); killStat(u, kb);
      msg((kb ? 'ถูก ' + kb.name + ' กำจัด' : 'ฮีโร่ตาย') + ' · เกิดใหม่ใน ' + Math.round(rt) + ' วิ', '#ff8a7a'); cancelRecall(); try { showRecap(recapOf(P, kb), rt); } catch (e) { console.warn('recap', e); } P.dlog = []; } }
  let firstBlood = false;
  function killSnd(v, k) { if (!P) return; const mine = v.team !== P.team; multiKill(k); if (v.kind === 'hero' || v === P) vocal(v, 'die', v === P ? 1 : .9);
    if (!firstBlood) { firstBlood = true; SFX.play('first'); setTimeout(() => msg('First Blood!' + (k && k.name ? ' · ' + k.name : ''), mine ? '#ffd66a' : '#ff8a7a', 2.4), 1600); return; }
    SFX.play(v === P ? 'death' : mine ? 'good' : 'bad'); }
  const respawnT = () => 6 + Math.min(24, G.T / 30);
  const killer = (u, src) => src && src.kind === 'hero' ? src : u.lastHero && G.T - u.lastHeroT < 6 && u.lastHero.alive !== undefined ? u.lastHero : null;
  /* ---------- targeting ---------- */
  function nearestEnemy(u, r, filt) { let best = null, bd = 1e9; for (const o of units) { if (!enemy(o, u.team) || !hittable(o) || (o.kind === 'hero' && !visible(o)) || (filt && !filt(o))) continue; const d = dist(u, o) - o.radius; if (d < r && d < bd) { bd = d; best = o; } } return best; }
  function enemiesIn(team, x, z, r) { return units.filter(o => enemy(o, team) && hittable(o) && Math.hypot(o.x - x, o.z - z) < r + o.radius); }
  /* ---------- hero ---------- */
  const HD = () => A.HD[G.heroIdx], KIT = () => HD().kit;
  function makeHero(nameIn) { const h = HD(), b = BASE[h.kit], H = A.makeRigHero(h.kit); H.root.visible = true;
    P = mkUnit({ kind: 'hero', team: 'b', name: nameIn || h.n, H, g: H.root, x: A.FOUNT.b[0] + 6, z: A.FOUNT.b[1] - 6, max: A.HPMAX(h), mpMax: A.MPMAX[h.kit], atk: b.atk, ap: b.ap, armor: b.armor, mr: b.mr, as: b.as, range: b.range, ranged: b.ranged, speed: 9, radius: .9, bw: 104, col: '#5fd36a', bh: 4.5 });
    skinU(P, skinOf(G.heroIdx)); P.mp = P.mpMax; P.kit = h.kit; P.base = { ...b, hp: P.max, mp: P.mpMax }; P.yaw = Math.PI * .75; P.sk = [0, 0, 0, 0, 0]; P.anim = null; P.animEnd = 0; P.atkN = 0; P.crit = 0; P.cdr = 0; P.ls = 0; P.apen = 0; P.mpen = 0; P.mpenF = 0; P.passT = 0; P.tankShT = -99; P.fxs = []; P.spell = { id: mySpell, cd: 0 };
    units.push(P); }
  function parseSt(inv) { const s = { atk: 0, ap: 0, hp: 0, mp: 0, armor: 0, mr: 0, as: 0, crit: 0, cdr: 0, spd: 0, ls: 0, apen: 0, mpen: 0, mpenF: 0 };
    for (const it of inv) for (const part of it.st.split(' · ')) { let m;
      if ((m = part.match(/\+(\d+) พลังโจมตี/))) s.atk += +m[1]; else if ((m = part.match(/\+(\d+) พลังเวท/))) s.ap += +m[1]; else if ((m = part.match(/\+(\d+) HP/))) s.hp += +m[1]; else if ((m = part.match(/\+(\d+) MP/))) s.mp += +m[1];
      else if ((m = part.match(/\+(\d+) เกราะ/))) s.armor += +m[1]; else if ((m = part.match(/\+(\d+) ต้านเวท/))) s.mr += +m[1]; else if ((m = part.match(/\+(\d+)% ความเร็วโจมตี/))) s.as += +m[1] / 100;
      else if ((m = part.match(/\+(\d+)% คริติคอล/))) s.crit += +m[1] / 100; else if ((m = part.match(/\+(\d+)% ลดคูลดาวน์/))) s.cdr += +m[1] / 100; else if ((m = part.match(/\+(\d+) ความเร็ว/))) s.spd += +m[1];
      else if ((m = part.match(/ดูดเลือด (\d+)%/))) s.ls += +m[1] / 100; else if ((m = part.match(/เจาะเกราะ (\d+)%/))) s.apen += +m[1] / 100; else if ((m = part.match(/เจาะเวท (\d+)%/))) s.mpen += +m[1] / 100; else if ((m = part.match(/เจาะเวท (\d+)/))) s.mpenF += +m[1]; }
    return s; }
  function applyItems() { const inv = A.shop().S.inv, sig = inv.map(i => i.n).join(); if (NC()) { if (sig !== netInvSig && P) { netInvSig = sig; G.net.api.send({ t: 'inv', n: inv.map(i => i.n) }); } return; } if (sig === lastStats) return; if (inv.length > (P._invN || 0) && lastStats !== '#') SFX.play('coin'); P._invN = inv.length; lastStats = sig; const s = parseSt(inv);
    const b = P.base, hr = P.hp / P.max, mr = P.mp / P.mpMax; P.atk = b.atk + s.atk; P.ap = b.ap + s.ap; P.armor = b.armor + s.armor; P.mr = b.mr + s.mr; P.as = b.as * (1 + s.as); P.crit = Math.min(1, s.crit); P.cdr = Math.min(.4, s.cdr);
    P.speed = 9 + s.spd * .015; P.ls = s.ls; P.apen = Math.min(.6, s.apen); P.mpen = Math.min(.6, s.mpen); P.mpenF = s.mpenF; P.max = b.hp + s.hp; P.mpMax = b.mp + s.mp; P.hp = P.max * hr; P.mp = P.mpMax * mr; P.bigHeart = inv.some(i => i.n === 'หัวใจยักษ์'); syncBar(P); }
  const AN = { busy: (C = P) => C.animEnd > G.T };
  function setAnim(c, dur, C = P) { C.anim = c; C.animEnd = G.T + dur; }
  function atkDamage(C, tgt) { let d = C.atk; if (C.kit === 'fighter') d *= 1 + .3 * (1 - C.hp / C.max); const crit = R() < C.crit; if (crit) d *= C.bigCritK || 1.75; return { d, crit }; }
  /* basic attacks styled per class: melee = 3-step combo, ranged = special shot every 3rd/4th */
  const COMBO = { skwar: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal'], tank: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice', 'Melee_2H_Attack_Chop'], fighter: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice', 'Melee_2H_Attack_Spinning'],
    assassin: ['Melee_Dualwield_Attack_Stab', 'Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop'] };
  const arcAt = (C, yaw, o) => { try { return fx.fxArc && fx.fxArc(pos(C, o.y || 1.3), Object.assign({ yaw: yaw - Math.PI / 2, c1: '#ffffff', i: 1.3, dur: .3, grow: .2, fadeOut: .5 }, o)); } catch (e) { console.warn('arc', e); } };
  const inFront = (C, r, ang) => units.filter(o => enemy(o, C.team) && hittable(o) && dist(C, o) < r + o.radius && Math.abs(((Math.atan2(o.x - C.x, o.z - C.z) - C.yaw) + Math.PI * 3) % (Math.PI * 2) - Math.PI) < ang);
  function behind(C, t) { if (t.yaw === undefined) return false; const a = Math.atan2(C.x - t.x, C.z - t.z); return Math.abs(((a - t.yaw) + Math.PI * 3) % (Math.PI * 2) - Math.PI) > 2.1; }
  function heroAttack(C, tgt) { bc({ t: 'a', u: C.id, tg: tgt && tgt.id ? tgt.id : 0, y: Math.round((C.yaw || 0) * 1000) / 1000 }); return heroAttack0(C, tgt); }
  function heroAttack0(C, tgt) { if (!(BASE[C.kit] || {}).ranged) SFX.play(AR(C.kit) === 'tank' ? 'heavy' : AR(C.kit) === 'assassin' ? 'stab' : 'swing', C); if (!tgt) { const rg = Math.max(C.range, 3); tgt = { x: C.x + Math.sin(C.yaw) * rg, z: C.z + Math.cos(C.yaw) * rg, y: C.y, radius: .3, alive: false, max: 1, hp: 0, bh: 3, kind: 'air' }; }
    const per = 1 / C.as, kit = AR(C.kit), ck = C.kit; C.cd = per; C.yaw = Math.atan2(tgt.x - C.x, tgt.z - C.z); C.atkN++; const yaw = C.yaw;
    if (COMBO[kit]) { const step = (C.combo = ((C.comboT || 0) > G.T - 2.2 ? (C.combo || 0) + 1 : 0) % 3); C.comboT = G.T; setAnim([(COMBO[ck] || COMBO[kit])[step], Math.max(1, C.as * 1.15)], Math.min(.6, per * .9), C);
      const tp = () => pos(tgt, 1.6);
      if (kit === 'tank') after(.18, () => { if (!tgt.alive && step < 2) return; const { d, crit } = atkDamage(C, tgt);
        if (step === 0) { arcAt(C, yaw, { arc: 2.2, r0: 1.6, r1: 4.4, c2: '#ffd76a' }); if (tgt.alive) dealBA(C, tgt, d, 'phy', { crit }); fx.dust(pos(C), 2, 2.5, '#e8d49a'); }
        else if (step === 1) { arcAt(C, yaw, { arc: 3, r0: 1.4, r1: 4.8, c2: '#ffd76a', dur: .34 }); dealBA(C, tgt, d, 'phy', { crit }); for (const o of inFront(C, 4.6, 1.1)) if (o !== tgt) dealBA(C, o, d * .5, 'phy'); }
        else { const c = pos(tgt); fx.slam(c, '#ffd76a', 3, .35); fx.bigHit(V3(c.x, c.y + 1.6, c.z), '#ffd76a', .55, 40, .3); dealBA(C, tgt, d * 1.2, 'phy', { crit }); if (tgt.kind === 'minion') { tgt.x += Math.sin(yaw) * 1.6; tgt.z += Math.cos(yaw) * 1.6; } } });
      else if (kit === 'fighter') after(.18, () => { const { d, crit } = atkDamage(C, tgt);
        if (step < 2) { arcAt(C, yaw, { arc: 2.4, r0: 1.5, r1: 4.6, c2: '#9fd8ff', rot: step ? .4 : -.4 }); if (tgt.alive) dealBA(C, tgt, d, 'phy', { crit }); fx.burst(tp(), '#bfe6ff', 6, 7, .22); }
        else { arcAt(C, yaw, { arc: 6.2, r0: 1.4, r1: 4.6, c2: '#9fd8ff', dur: .4 }); fx.dust(pos(C), 4, 2.5); if (tgt.alive) dealBA(C, tgt, d, 'phy', { crit }); for (const o of enemiesIn(C.team, C.x, C.z, 4.4)) if (o !== tgt) dealBA(C, o, d * .6, 'phy'); } });
      else { const big = step === 2; for (const k of [0, 1]) after(.1 + k * .12, () => { if (!tgt.alive) return; const back = behind(C, tgt), { d, crit } = atkDamage(C, tgt), cr = crit || back;
        dealBA(C, tgt, d * .5 * (cr && !crit ? C.bigCritK || 1.75 : 1) * (big && k ? 1.3 : 1), 'phy', { crit: cr }); if (fx.xCross) fx.xCross(pos(tgt, 2), k ? '#b88aff' : '#ff8ad8', (big ? .85 : .55) * (cr ? 1.3 : 1)); else fx.fxHit(pos(tgt, 2), '#ff8ad8', .6);
        fx.burst(pos(tgt, 2), '#d6b0ff', 5, 6, .22); if (cr && k) (C === P) && fx.hitStop(35); }); }
      return; }
    setAnim([ATK_CLIP[ck] || ATK_CLIP[kit], Math.max(1, C.as * 1.1)], Math.min(.6, per * .9), C);
    const a = pos(C, 2.4), b = pos(tgt, (tgt.bh || 3) * .5), n = C.atkN;
    if (ck === 'skxbow') { const pierce = n % 4 === 0; fx.fxArrow(a, b, pierce ? '#ffe08a' : '#e8e0c8', Math.max(.12, dist(C, tgt) / 60), () => { const { d, crit } = atkDamage(C, tgt); dealBA(C, tgt, d, 'phy', { crit }); fx.impact3(b, '#ffffff', .45); }, pierce ? 3 : undefined);
      if (pierce) { const dx = Math.sin(yaw), dz = Math.cos(yaw); after(.1, () => segHit(C, C.x, C.z, C.x + dx * 14, C.z + dz * 14, 1, o => { if (o !== tgt) dealBA(C, o, C.atk * .7, 'phy'); })); } return; }
    if (kit === 'marksman') { const third = n % 3 === 0; fx.fxRing(pos(C, .2), '#ffffff', 1.8, .25, .3);
      if (third) fx.fxBall(a, b, '#5fd0ff', Math.max(.12, dist(C, tgt) / 60), .5);
      fx.fxArrow(a, b, '#d9f0c0', Math.max(.12, dist(C, tgt) / 60), () => { const { d, crit } = atkDamage(C, tgt); dealBA(C, tgt, d, 'phy', { crit }); fx.impact3(b, third ? '#9fe8ff' : '#ffffff', third ? .8 : .45); fx.burst(b, '#ffffff', 5, 6, .2);
        if (third) { dealBA(C, tgt, 60 + .4 * C.atk, 'mag'); fx.spr('electric_ring', b, { size: 4, dur: .4, tint: '#9fe8ff', mono: true, i: 1.6 }); } }); return; }
    if (kit === 'mage') { const big = n % 3 === 0, sk_ = ck === 'skmage', dur = Math.max(.15, dist(C, tgt) / 34), ball = fx.fxBall(a, b, sk_ ? '#7dff6a' : '#ff7a1a', dur, big ? .4 : .26, () => { const { d } = atkDamage(C, tgt);
        dealBA(C, tgt, d, 'mag'); if (big) { if (sk_) poison(tgt, 12 + .05 * C.ap, C); else burn(tgt, 10 + .04 * C.ap, C); } fx.boom(b, '#ff7a1a', big ? 3 : 1.6); fx.spr('explosion_01', b, { size: big ? 5 : 3, dur: .5 }); if (big) for (const o of enemiesIn(C.team, b.x, b.z, 3)) if (o !== tgt) dealBA(C, o, d * .4, 'mag'); });
      if (ball && ball.position) fx.spr('fire_point', ball.position, { size: big ? 2.6 : 1.8, dur, loop: 1.5, follow: () => ball.position, fadeOut: .05 }); return; }
    /* support */ const fourth = n % 4 === 0; fx.fxBall(a, b, '#ffe9a0', Math.max(.15, dist(C, tgt) / 30), .3, () => { const { d } = atkDamage(C, tgt); dealBA(C, tgt, d, 'mag'); fx.spr('magic_05', b, { size: 3.4, dur: .4, tint: '#fff1b0', i: 1.4 }); fx.burst(b, '#fff6c8', 7, 5, .3);
      if (fourth) fx.fxBall(b, pos(C, 2), '#7dff9a', .35, .28, () => heal(C, C.max * .03)); }); }
  /* ---------- skills ---------- */
  let LOCK = null;
  const lockOf = C => C === P ? (SET.tapLock ? LOCK : null) : C.remote && C.inp && C.inp.lk ? byId.get(C.inp.lk) || null : null;
  const lockOk = (C, r, L = lockOf(C)) => !!L && L.alive && enemy(L, C.team) && hittable(L) && (L.kind !== 'hero' || visible(L)) && dist(C, L) - (L.radius || 0) < r + 1;
  function pickFoe(C, r, filt) { if (C.tauntEnd > G.T && C.tauntBy && C.tauntBy.alive && dist(C, C.tauntBy) < r + 3) return C.tauntBy; const human = C === P || C.remote; if (!human) return nearestEnemy(C, r, filt); const L = lockOf(C); if (lockOk(C, r, L)) return L;
    let best = null, bs = 1e9; const pri = C === P ? SET.pri || 'hero' : (C.inp && C.inp.pri) || 'hero';
    for (const o of units) { if (!enemy(o, C.team) || !hittable(o) || (o.kind === 'hero' && !visible(o)) || (filt && !filt(o))) continue; const d = dist(C, o) - (o.radius || 0); if (d >= r) continue;
      let sc = d; if (pri === 'low') sc = (o.kind === 'hero' ? 0 : 2) + o.hp / o.max + d * .001; else if (pri === 'hero') sc = (o.kind === 'hero' ? 0 : o.kind === 'tower' || o.kind === 'nexus' ? 2000 : 1000) + d;
      if (sc < bs) { bs = sc; best = o; } } return best; }
  const aimTarget = r => pickFoe(P, r, o => o.kind !== 'nexus' || hittable(o)) || null;
  const aimT = (C, r) => (C.forceT && C.forceT.alive && hittable(C.forceT) && visible(C.forceT) && dist(C, C.forceT) < r + 2 ? C.forceT : pickFoe(C, r, o => o.kind !== 'nexus' || hittable(o)) || null);
  const fwd = (C, d) => V3(C.x + Math.sin(C.yaw) * d, C.y, C.z + Math.cos(C.yaw) * d);
  const face = (C, p) => { C.yaw = Math.atan2(p.x - C.x, p.z - C.z); };
  function moveTo(C, to, dur, arc = 0, onEnd) { const fr = pos(C); let tx = to.x, tz = to.z; for (let k = 1; k >= 0; k -= .1) { const x = fr.x + (to.x - fr.x) * k, z = fr.z + (to.z - fr.z) * k; if (A.free(x, z)) { tx = x; tz = z; break; } tx = fr.x; tz = fr.z; }
    C.dash = { fx: fr.x, fz: fr.z, tx, tz, t0: G.T, dur, arc, onEnd }; }
  const aoe = (C, x, z, r, f) => enemiesIn(C.team, x, z, r).forEach(f);
  const SK = {
    tank: [
      C => { const t = aimT(C, 9), to = t ? pos(t) : fwd(C, 7); face(C, to); const d = Math.min(7, dist(C, to)); const end = V3(C.x + Math.sin(C.yaw) * d, 0, C.z + Math.cos(C.yaw) * d); fx.dust(pos(C), 4, 1);
        moveTo(C, end, .35, 0, () => { const c = pos(C); aoe(C, C.x, C.z, 3.2, o => { deal(C, o, 120 + .6 * C.atk); if (o.kind === 'minion') { o.x += Math.sin(C.yaw) * 2.5; o.z += Math.cos(C.yaw) * 2.5; } }); fx.slam(c, '#ffd76a', 3.5, .4); fx.bigHit(V3(c.x, c.y + 2, c.z), '#ffd76a', .7, 50, .5); }); },
      C => { C.dr = .4; C.drEnd = G.T + 3; shieldU(C, C.max * .15, 3); fx.fxDome(() => pos(C), '#ffd76a', 3.4, 3); fx.fxRing(pos(C), '#ffd76a', 5, .6); A.popText(C.x, C.y + 5.6, C.z, 'ลดดาเมจ 40%', '#ffd76a'); },
      C => { const t = aimT(C, 10), to = t ? pos(t) : fwd(C, 6); face(C, to); const d = Math.min(8, dist(C, to)); const end = V3(C.x + Math.sin(C.yaw) * d, 0, C.z + Math.cos(C.yaw) * d);
        moveTo(C, end, .6, 5, () => { const c = pos(C); aoe(C, c.x, c.z, 6, o => { deal(C, o, 260 + 1 * C.atk); o.stunEnd = G.T + 1.5; }); fx.slam(c, '#ffd76a', 6, .9); fx.fxRing(c, '#ffd76a', 8, .7); fx.shockwave(c, 1); fx.dust(c, 8, 4); (C === P) && fx.hitStop(90); }); } ],
    fighter: [
      C => { C.spinEnd = G.T + 2.2; for (let n = 0; n < 7; n++) after(.15 + n * .3, () => { if (!C.alive) return; aoe(C, C.x, C.z, 4, o => deal(C, o, 40 + .35 * C.atk)); fx.fxRing(pos(C), '#9fd8ff', 4.5, .3, .35); if (n % 2 === 0) fx.dust(pos(C), 3, 2); }); },
      C => { const t = aimT(C, 9), to = t ? pos(t) : fwd(C, 6); face(C, to); moveTo(C, V3(to.x - Math.sin(C.yaw) * 1.2, 0, to.z - Math.cos(C.yaw) * 1.2), .45, 3.5, () => { const c = pos(C);
        aoe(C, c.x, c.z, 4, o => { deal(C, o, 150 + .7 * C.atk); o.slowK = .4; o.slowEnd = G.T + 2; }); fx.slam(c, '#9fd8ff', 4.5, .6); fx.spr('electric_ring', c, { ground: true, size: 11, dur: .6, i: 1.4 }); }); },
      C => { const t = aimT(C, 14), to = t ? pos(t) : fwd(C, 10); face(C, to); after(.35, () => line(C, 22, 3.5, 32, o => deal(C, o, 380 + 1.3 * C.atk), '#9fd8ff', 'ball')); } ],
    assassin: [
      C => { C.invisUntil = G.T + 3; C.spdK = .3; C.spdEnd = G.T + 3; fx.spr('wispy_smoke_01', pos(C, 1.5), { size: 6, dur: .8, mono: true, tint: '#a07ae0', i: .8, grow: 1, fadeOut: .5 }); after(3, () => { fx.spr('wispy_smoke_01', pos(C, 1.5), { size: 6, dur: .8, mono: true, tint: '#a07ae0', i: .8, grow: 1, fadeOut: .5 }); }); },
      C => { const t = aimT(C, 8); if (!t) { const to = fwd(C, 6); moveTo(C, to, .25); return; } face(C, t); moveTo(C, V3(t.x - Math.sin(C.yaw) * 1.4, 0, t.z - Math.cos(C.yaw) * 1.4), .25, 0, () => {
        deal(C, t, 220 + 1.15 * C.atk); fx.fxHit(pos(t, 2), '#ff8ad8', .9); fx.burst(pos(t, 2), '#ffb0ec', 10, 8); if (!t.alive) { C.sk[1] = 0; A.popText(C.x, C.y + 5.4, C.z, 'รีเซ็ตคูลดาวน์!', '#ff8ad8'); } }); },
      C => { const t = aimT(C, 6); if (!t) return false; face(C, t); for (let n = 0; n < 5; n++) after(.1 + n * .2, () => { if (!t.alive) return; const big = n === 4; deal(C, t, (85 + .65 * C.atk) * (1 + (1 - t.hp / t.max) * .5) * (big ? 1.6 : 1));
        fx.burst(pos(t, 2), n % 2 ? '#ffb0ec' : '#d6b0ff', 8, 8, .28); if (big) { fx.impact3(pos(t, 2), '#ff8ad8', 1.2); (C === P) && fx.hitStop(60); } }); } ],
    mage: [
      C => { const t = aimT(C, 11), to = t ? pos(t) : fwd(C, 10); face(C, to); after(.2, () => fx.fxBall(pos(C, 2.6), V3(to.x, to.y + 1, to.z), '#ff8a2a', .45, .45, () => { fx.boom(to, '#ff7a1a', 4); fx.fireBoom(to, .6, 0, .4); aoe(C, to.x, to.z, 3.2, o => { deal(C, o, 280 + 1.15 * C.ap, 'mag'); burn(o, 30 + .1 * C.ap, C); }); })); },
      C => { const t = aimT(C, 10), to = t ? pos(t) : fwd(C, 7); face(C, to); const px = Math.cos(C.yaw), pz = -Math.sin(C.yaw);
        for (let i = -3; i <= 3; i++) fx.spr('fire_point', V3(to.x + px * i * 1.2, A.gy(to.x + px * i * 1.2, to.z + pz * i * 1.2) + 1.6, to.z + pz * i * 1.2), { size: 3.4, dur: 3, loop: 3, fadeIn: .2, fadeOut: .3 });
        for (let n = 0; n < 6; n++) after(.3 + n * .5, () => units.forEach(o => { if (!enemy(o, C.team) || !hittable(o)) return; const dx = o.x - to.x, dz = o.z - to.z, a = dx * px + dz * pz, b = -dx * pz + dz * px; if (Math.abs(a) < 4.5 && Math.abs(b) < 1.6 + o.radius) { deal(C, o, 50 + .32 * C.ap, 'mag'); o.slowK = .35; o.slowEnd = G.T + 1; } })); },
      C => { const t = aimT(C, 12), to = t ? pos(t) : fwd(C, 8); face(C, to); fx.magicCircle(() => to, { dur: 3.2, size: 10, col: '#ff6a1a', i: 1.3, drawIn: .3, fadeOut: .3 });
        for (let n = 0; n < 7; n++) after(.4 + n * .4, () => { const a = R() * 6.28, r = Math.sqrt(R()) * 4.5, x = to.x + Math.cos(a) * r, z = to.z + Math.sin(a) * r, g = V3(x, A.gy(x, z), z);
          fx.fxBall(V3(x - 6, g.y + 28, z - 2), g, '#ff6a1a', .5, .8, () => { fx.fireBoom(g, .7, 0, .4); aoe(C, x, z, 3, o => deal(C, o, 175 + .72 * C.ap, 'mag')); }); }); } ],
    marksman: [
      C => { const t = aimT(C, 12), to = t ? pos(t) : fwd(C, 10); face(C, to); for (let k = -2; k <= 2; k++) { const yaw = C.yaw + k * .2; ray(C, yaw, 12, o => deal(C, o, 80 + .55 * C.atk), '#d9f0c0'); } },
      C => { const t = aimT(C, 11); const away = t ? Math.atan2(C.x - t.x, C.z - t.z) : C.yaw + Math.PI; moveTo(C, V3(C.x + Math.sin(away) * 5, 0, C.z + Math.cos(away) * 5), .35, 1.5, () => { if (t) { face(C, t); fx.fxArrow(pos(C, 2.4), pos(t, 1.6), '#d9f0c0', .2, () => deal(C, t, 60 + .5 * C.atk)); } }); C.spdK = .4; C.spdEnd = G.T + 2; },
      C => { const t = aimT(C, 30), to = t ? pos(t) : fwd(C, 10); face(C, to); fx.spr('charge', pos(C, 2.4), { size: 5, dur: .6, mono: true, tint: '#9fe8ff', i: 1.2 }); after(.6, () => line(C, 200, 2.5, 120, o => deal(C, o, 450 + 1.6 * C.atk), '#9fe8ff', 'arrow')); } ],
    support: [
      C => { const t = aimT(C, 8), to = t ? pos(t) : fwd(C, 6); face(C, to); heal(C, C.max * .1); fx.fxRing(pos(C), '#7dff9a', 6, .5, .4); fx.spr('magic_05', pos(C, 2), { size: 6, dur: .5, tint: '#ffe9a0', i: 1.4 });
        units.forEach(o => { if (!enemy(o, C.team) || !hittable(o) || dist(C, o) > 6.5) return; const ang = Math.abs(((Math.atan2(o.x - C.x, o.z - C.z) - C.yaw + 9.42) % 6.283) - 3.14); if (ang < .6) { deal(C, o, 105 + .65 * C.ap, 'mag'); fx.impact3(pos(o, 2), '#9dff9a', .6); } }); },
      C => { shieldU(C, 500 + .1 * C.max, 4); C.spdK = .25; C.spdEnd = G.T + 2; fx.fxDome(() => pos(C), '#ffe9a0', 3.2, 4); A.popText(C.x, C.y + 5.6, C.z, 'โล่ศักดิ์สิทธิ์', '#ffe9a0'); },
      C => { const c = pos(C); C.invulnUntil = G.T + 2; fx.magicCircle(() => c, { dur: 4, size: 14, col: '#ffd66a', i: 1.3, drawIn: .4, fadeOut: .4 }); fx.fxDome(() => c, '#ffe9a0', 7, 4);
        for (let n = 0; n < 8; n++) after(.5 + n * .5, () => { if (C.alive && dist(C, c) < 7) heal(C, C.max * .05); }); } ] };
  /* ---------- skill 3 + ult 2 for every hero ---------- */
  const tgtPt = (C, r, def) => { const t = aimT(C, r), p0 = t ? pos(t) : fwd(C, def); face(C, p0); return { t: t && t.kind !== 'pt' ? t : null, to: V3(p0.x, A.gy(p0.x, p0.z), p0.z) }; };
  const bigU = o => o.kind === 'tower' || o.kind === 'nexus' || (o.kind === 'jungle' && (o.sub === 'dragon' || o.sub === 'golem'));
  const shk = (C, v) => { if (P && (C === P || dist(C, P) < 24)) fx.addShake(v); };
  function segHit(C, x1, z1, x2, z2, w, f, hit) { const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    for (const o of units) { if (!enemy(o, C.team) || !hittable(o) || (hit && hit.has(o))) continue; const ox = o.x - x1, oz = o.z - z1, a = ox * ux + oz * uz; if (a < -o.radius || a > L + o.radius || Math.abs(-ox * uz + oz * ux) > w + o.radius) continue; if (hit) hit.add(o); f(o); } }
  const pullTo = (o, x, z, k) => { if (bigU(o) || NC()) return; const nx = o.x + (x - o.x) * k, nz = o.z + (z - o.z) * k; if (A.free(nx, nz)) { o.x = nx; o.z = nz; } };
  const knockUp = (o, dur) => { if (bigU(o) || o.ccImmEnd > G.T) return; o.stunEnd = Math.max(o.stunEnd || 0, G.T + dur); if (o.kind === 'hero' && !o.dash && !NC()) moveTo(o, pos(o), dur * .9, 3.2); };
  const stun = (o, dur) => { if (bigU(o) || o.ccImmEnd > G.T) return; o.stunEnd = Math.max(o.stunEnd || 0, G.T + dur); };
  const slowU = (o, k, dur) => { o.slowK = Math.max(o.slowEnd > G.T ? o.slowK : 0, k); o.slowEnd = Math.max(o.slowEnd || 0, G.T + dur); };
  SK.tank.push(
    C => { tgtPt(C, 11, 11); const sx = C.x, sz = C.z, dx = Math.sin(C.yaw), dz = Math.cos(C.yaw); let best = null, bt = 11;
      for (const o of units) { if (!enemy(o, C.team) || !hittable(o) || bigU(o) || (o.kind === 'hero' && !visible(o))) continue; const ox = o.x - sx, oz = o.z - sz, a = ox * dx + oz * dz; if (a < 0 || a > bt) continue; if (Math.abs(-ox * dz + oz * dx) < o.radius + .9) { bt = a; best = o; } }
      const end = V3(sx + dx * bt, C.y + 1.6, sz + dz * bt), dur = Math.max(.12, bt / 40);
      for (let k = 1; k <= 6; k++) after(dur * k / 6, () => fx.burst(V3(sx + dx * bt * k / 6, C.y + 1.6, sz + dz * bt * k / 6), '#dfe6f0', 2, 2, .22));
      fx.fxBall(pos(C, 1.8), end, '#dfe6f0', dur, .38, () => { fx.impact3(end, '#ffd76a', .7); fx.spr('impact_white', end, { size: 3.2, dur: .3 });
        if (!best || !best.alive) return; deal(C, best, 140 + .6 * C.atk); const px = C.x + dx * 2.2, pz = C.z + dz * 2.2; if (!NC()) { if (best.kind === 'hero') moveTo(best, V3(px, 0, pz), .3, .8); else { best.x = px; best.z = pz; } } stun(best, 1.05);
        fx.fxBall(end, pos(C, 1.8), '#dfe6f0', .3, .3); after(.3, () => { fx.dust(pos(best), 3, 2); fx.burst(pos(best, 2), '#ffd76a', 9, 7); }); }); },
    C => { const c = pos(C); C.dr = .3; C.drEnd = G.T + 5; fx.shockwave(c, 1.2); shk(C, .9); fx.flashLight(V3(c.x, c.y + 3, c.z), '#ffd76a', 180, .6);
      for (let k = 0; k < 3; k++) after(k * .12, () => fx.fxRing(pos(C), '#ffd76a', 7 + k * 1.5, .5, .4));
      fx.spr('star_explosion', pos(C, 2.5), { size: 9, dur: .7, tint: '#ffd76a', i: 1.4 }); fx.spr('magic_05', c, { ground: true, size: 14, dur: .8, tint: '#ffcf4a', i: 1.5, grow: .3 }); fx.fxDome(() => pos(C), '#ffd76a', 3.4, 5);
      aoe(C, C.x, C.z, 6.5, o => { deal(C, o, 200 + .8 * C.atk + .03 * C.max); knockUp(o, 1); fx.burst(pos(o, 1), '#ffe9a0', 6, 6); });
      if (P && dist(C, P) < 34) A.popText(C.x, C.y + 6, C.z, 'คำราม!', '#ffd76a'); (C === P) && fx.hitStop(80); });
  SK.fighter.push(
    C => { tgtPt(C, 12, 12); const sx = C.x, sz = C.z, dx = Math.sin(C.yaw), dz = Math.cos(C.yaw), L = 12, ex = sx + dx * L, ez = sz + dz * L, y = C.y + 1.8, h1 = new Set(), h2 = new Set();
      const dmg = o => { deal(C, o, 110 + .7 * C.atk); slowU(o, .3, 2); fx.impact3(pos(o, 2), '#ffb36b', .5); };
      const ball = fx.fxBall(V3(sx, y, sz), V3(ex, y, ez), '#ffb36b', .42, .55, () => { fx.spr('slash_02', V3(ex, y, ez), { size: 4, dur: .3, tint: '#ffd9a8', i: 1.3 });
        const back = fx.fxBall(V3(ex, y, ez), pos(C, 1.8), '#ffb36b', .42, .55); if (back && back.position) fx.spr('slash_01', back.position, { size: 3.6, dur: .42, follow: () => back.position, spin: 18, tint: '#ffe0b8', i: 1.2, fadeOut: .05 });
        for (let k = 1; k <= 6; k++) after(k * .07, () => { const f0 = (k - 1) / 6, f1 = k / 6; segHit(C, ex + (C.x - ex) * f0, ez + (C.z - ez) * f0, ex + (C.x - ex) * f1, ez + (C.z - ez) * f1, 1.8, dmg, h2); }); });
      if (ball && ball.position) fx.spr('slash_01', ball.position, { size: 3.6, dur: .42, follow: () => ball.position, spin: 18, tint: '#ffe0b8', i: 1.2, fadeOut: .05 });
      for (let k = 1; k <= 6; k++) after(k * .07, () => segHit(C, sx + dx * L * (k - 1) / 6, sz + dz * L * (k - 1) / 6, sx + dx * L * k / 6, sz + dz * L * k / 6, 1.8, dmg, h1)); },
    C => { C.spinEnd = G.T + 4; C.spdK = .3; C.spdEnd = G.T + 4; C.ccImmEnd = Math.max(C.ccImmEnd || 0, G.T + .6); shk(C, .4);
      fx.spr('vortex', pos(C, 2), { size: 7.5, dur: 4, loop: 6, follow: () => pos(C, 2), tint: '#cfe8ff', i: 1.1, fadeIn: .2, fadeOut: .1 });
      fx.spr('wispy_smoke_01', pos(C, 1), { size: 8, dur: 4, loop: 4, follow: () => pos(C, 1), mono: true, tint: '#9fb8d0', i: .7, fadeIn: .2, fadeOut: .15 });
      for (let n = 0; n < 16; n++) after(.1 + n * .25, () => { if (!C.alive) return; let tot = 0; aoe(C, C.x, C.z, 4.8, o => { tot += deal(C, o, 45 + .32 * C.atk) || 0; pullTo(o, C.x, C.z, .22); }); if (tot > 0) heal(C, tot * .25, true);
        fx.fxRing(pos(C), '#cfe8ff', 5.2, .3, .3); if (n % 3 === 0) fx.dust(pos(C), 3, 3); }); });
  SK.assassin.push(
    C => { tgtPt(C, 11, 10); for (const k of [-1, 0, 1]) { const yaw = C.yaw + k * .22, dx = Math.sin(yaw), dz = Math.cos(yaw); let best = null, bt = 11;
        for (const o of units) { if (!enemy(o, C.team) || !hittable(o)) continue; const ox = o.x - C.x, oz = o.z - C.z, a = ox * dx + oz * dz; if (a < 0 || a > bt) continue; if (Math.abs(-ox * dz + oz * dx) < o.radius + .6) { bt = a; best = o; } }
        const end = V3(C.x + dx * bt, C.y + 1.8, C.z + dz * bt), dur = Math.max(.1, bt / 34), b = fx.fxBall(pos(C, 1.8), end, '#c9a2ff', dur, .2, () => { fx.spr('star_06', end, { size: 2.6, dur: .3, tint: '#a8ff7a', i: 1.3 });
          if (best && best.alive) { deal(C, best, 90 + .6 * C.atk); burn(best, 18 + .12 * C.atk, C, 'พิษ (ดาวกระจาย)'); best.markEnd = G.T + 3; fx.burst(pos(best, 2), '#a8ff7a', 8, 6); } });
        if (b && b.position) fx.spr('star_06', b.position, { size: 1.9, dur, follow: () => b.position, spin: 22, tint: '#e9d8ff', i: 1.3, fadeOut: .05 }); } },
    C => { const { t, to } = tgtPt(C, 10, 7), cx = to.x, cz = to.z, hit = new Set(), L = 7, y = A.gy(cx, cz) + 1.6;
      C.invulnUntil = Math.max(C.invulnUntil || 0, G.T + .7); fx.spr('wispy_smoke_01', pos(C, 1.5), { size: 6, dur: .7, mono: true, tint: '#a07ae0', i: .9, grow: 1 });
      for (const sg of [-1, 1]) { const a = C.yaw + sg * Math.PI / 4, dx = Math.sin(a), dz = Math.cos(a), x1 = cx - dx * L, z1 = cz - dz * L, x2 = cx + dx * L, z2 = cz + dz * L;
        after(.12 + (sg > 0 ? .18 : 0), () => { const b = fx.fxBall(V3(x1, y, z1), V3(x2, y, z2), '#8a5ad0', .22, .5); if (b && b.position) fx.spr('wispy_smoke_01', b.position, { size: 3.2, dur: .3, follow: () => b.position, mono: true, tint: '#b89aff', i: 1 });
          fx.spr('slash_03', V3(cx, y, cz), { size: 9, dur: .35, rot: -a, tint: '#d6b0ff', i: 1.5 });
          segHit(C, x1, z1, x2, z2, 1.6, o => { deal(C, o, 260 + 1.15 * C.atk); fx.impact3(pos(o, 2), '#d6b0ff', .8); fx.burst(pos(o, 2), '#ffb0ec', 10, 8); }, hit); }); }
      after(.55, () => { if (!C.alive) return; const tt = t && t.alive ? t : null, px = tt ? tt.x - Math.sin(C.yaw) * 1.4 : cx, pz = tt ? tt.z - Math.cos(C.yaw) * 1.4 : cz; moveTo(C, V3(px, 0, pz), .15);
        after(.16, () => { if (fx.xCross) fx.xCross(pos(C, 2), '#d6b0ff', 1.6); if (tt && tt.alive) deal(C, tt, (120 + .5 * C.atk) * (1 + (1 - tt.hp / tt.max))); (C === P) && fx.hitStop(70); shk(C, .4); }); }); });
  SK.mage.push(
    C => { tgtPt(C, 18, 16); const dx = Math.sin(C.yaw), dz = Math.cos(C.yaw), L = 20, sx = C.x, sz = C.z, ex = sx + dx * L, ez = sz + dz * L, y = C.y + 2.2, hit = new Set(), sp = 26, dur = L / sp;
      const b = fx.fxBall(V3(sx, y, sz), V3(ex, y, ez), '#ff8a2a', dur, .8, () => fx.boom(V3(ex, A.gy(ex, ez), ez), '#ff7a1a', 3));
      if (b && b.position) { fx.spr('fire_01', b.position, { size: 5, dur, loop: 3, follow: () => b.position, i: 1.3 }); fx.spr('flame_01', b.position, { size: 3.4, dur, loop: 4, follow: () => b.position, dy: .6, i: 1.2 }); }
      fx.flashLight(pos(C, 2.4), '#ff8a2a', 120, .5);
      for (let k = 1; k <= 8; k++) after(k * dur / 8, () => { const f0 = (k - 1) / 8, f1 = k / 8, x = sx + dx * L * f1, z = sz + dz * L * f1;
        segHit(C, sx + dx * L * f0, sz + dz * L * f0, x, z, 2.2, o => { deal(C, o, 200 + .85 * C.ap, 'mag'); burn(o, 30 + .1 * C.ap, C); fx.impact3(pos(o, 2), '#ff8a2a', .7); }, hit);
        fx.spr('fire_point', V3(x, A.gy(x, z) + 1.2, z), { size: 2.8, dur: 3, loop: 3, fadeIn: .1, fadeOut: .4 }); });
      for (let n = 0; n < 6; n++) after(.6 + n * .5, () => segHit(C, sx, sz, ex, ez, 1.4, o => { deal(C, o, 25 + .12 * C.ap, 'mag', { lbl: 'ทางไฟ (หงส์เพลิง)' }); slowU(o, .2, .6); })); },
    C => { const { to } = tgtPt(C, 14, 10), x = to.x, z = to.z, g = V3(x, A.gy(x, z), z), sky = V3(x, g.y + 5, z);
      fx.magicCircle(() => g, { dur: 2.1, size: 16, col: '#ff7a1a', i: 1.5, drawIn: .3, fadeOut: .3, spinMul: 2 });
      fx.spr('fire_01', sky, { size: 7, dur: 1.6, loop: 4, i: 1.6, fadeIn: .3, grow: .6 }); fx.spr('vortex', g, { ground: true, size: 14, dur: 1.6, loop: 4, tint: '#ff9a3a', i: 1.2, spin: -3 }); fx.flashLight(sky, '#ffb347', 140, 1.6);
      for (let n = 0; n < 15; n++) after(.1 + n * .1, () => aoe(C, x, z, 9, o => pullTo(o, x, z, .09)));
      after(1.6, () => { fx.fireBoom(g, 2, 140, 1.2); fx.shockwave(g, 1.3); fx.boom(g, '#ff7a1a', 7); fx.spr('explosion', V3(x, g.y + 3, z), { size: 14, dur: .8 }); fx.spr('star_explosion', V3(x, g.y + 2, z), { size: 10, dur: .6, tint: '#ffcf6a' }); shk(C, 1.3);
        aoe(C, x, z, 6.5, o => { deal(C, o, 420 + 1.5 * C.ap, 'mag'); burn(o, 40 + .12 * C.ap, C); }); (C === P) && fx.hitStop(110); }); });
  SK.marksman.push(
    C => { const { to } = tgtPt(C, 10, 6), x = to.x, z = to.z, g = V3(x, A.gy(x, z), z), t0 = G.T, team = C.team; let done = false;
      fx.spr('electric_ring', g, { ground: true, size: 4, dur: 1.2, loop: 2, tint: '#9fe8ff', i: 1.3 });
      zones.push({ upd: () => { if (done || G.T - t0 > 20 || !G.on) return true; if (Math.random() < .02) fx.spr('electric_ring', g, { ground: true, size: 3, dur: .5, tint: '#9fe8ff', i: .9 });
        const v = units.find(o => o.alive && o.team !== team && hittable(o) && !bigU(o) && Math.hypot(o.x - x, o.z - z) < 2.2 + (o.radius || .5)); if (!v) return false; done = true;
        fx.spr('lightstreaks', V3(x, g.y + 4, z), { size: 8, dur: .4, tint: '#fff6a8', i: 1.6 }); fx.spr('electric_ring', g, { ground: true, size: 7, dur: .6, i: 1.6 }); fx.flashLight(V3(x, g.y + 3, z), '#9fe8ff', 120, .4);
        slowU(v, 1, 1.2); deal(C, v, 120 + .5 * C.atk, 'mag'); for (let n = 1; n <= 3; n++) after(n * .35, () => { if (!v.alive) return; deal(C, v, 40 + .2 * C.atk, 'mag'); fx.spr('electric_ring', pos(v, 1), { size: 3, dur: .3, tint: '#9fe8ff', mono: true, i: 1.6 }); }); return true; } }); },
    C => { const { to } = tgtPt(C, 13, 9), x = to.x, z = to.z, g = V3(x, A.gy(x, z), z); if (!NC() && !C.dash) moveTo(C, pos(C), .7, 4); C.invulnUntil = Math.max(C.invulnUntil || 0, G.T + .5);
      fx.magicCircle(() => g, { dur: 3, size: 11, col: '#9fe8ff', i: 1.2, drawIn: .25, fadeOut: .3 });
      for (let n = 0; n < 12; n++) after(.45 + n * .2, () => { for (let k = 0; k < 3; k++) { const a = R() * 6.28, r = Math.sqrt(R()) * 5, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, gp = V3(px, A.gy(px, pz) + .3, pz);
          fx.fxArrow(V3(px - 2, gp.y + 16, pz - 1), gp, '#d9f0c0', .18, () => { fx.burst(gp, '#d9f0c0', 3, 3, .2); aoe(C, px, pz, 1.7, o => deal(C, o, 42 + .3 * C.atk)); }); } });
      for (let n = 0; n < 3; n++) after(.8 + n * .8, () => { const a = R() * 6.28, r = R() * 3.5, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, gp = V3(px, A.gy(px, pz), pz);
        fx.spr('lightstreaks', V3(px, gp.y + 4, pz), { size: 9, dur: .35, tint: '#fff6a8', i: 1.6 }); fx.spr('electric_ring', gp, { ground: true, size: 7, dur: .5, i: 1.6 }); fx.flashLight(V3(px, gp.y + 4, pz), '#9fe8ff', 160, .3); shk(C, .35);
        aoe(C, px, pz, 2.6, o => { deal(C, o, 130 + .55 * C.atk, 'mag'); stun(o, .3); }); }); });
  SK.support.push(
    C => { const mate = units.filter(o => o.kind === 'hero' && o.alive && o.team === C.team && o !== C && dist(o, C) < 11).sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || null;
      if (mate) { mate.spdK = .3; mate.spdEnd = G.T + 4; } fx.spr('magic_05', pos(C, 2), { size: 5, dur: .5, tint: '#ffe9a0', i: 1.4 });
      for (let n = 0; n < 8; n++) after(.05 + n * .5, () => { if (!C.alive) return; heal(C, C.max * .025 + .1 * C.ap, true); const m = mate && mate.alive && dist(mate, C) < 16 ? mate : null; if (!m) return;
        heal(m, m.max * .035 + .15 * C.ap); fx.fxBall(pos(C, 2), pos(m, 2), '#ffe9a0', .22, .22); fx.spr('magic_05', pos(m, 2), { size: 2.6, dur: .35, tint: '#ffe9a0', i: 1.2 });
        segHit(C, C.x, C.z, m.x, m.z, .9, o => { deal(C, o, 35 + .25 * C.ap, 'mag'); slowU(o, .4, 1); }); }); },
    C => { const { to } = tgtPt(C, 12, 7), x = to.x, z = to.z, g = V3(x, A.gy(x, z), z);
      fx.magicCircle(() => g, { dur: 1.5, size: 12, col: '#ffe08a', i: 1.5, drawIn: .2, fadeOut: .4 }); fx.flashLight(V3(x, g.y + 8, z), '#fff3c4', 120, .8);
      const sw = fx.fxBall(V3(x, g.y + 32, z), V3(x, g.y + 1, z), '#fff3c4', .55, .9, () => { fx.slam(g, '#ffe08a', 6, P && dist(C, P) < 24 ? .9 : 0); fx.shockwave(g, 1.1);
        fx.spr('star_explosion', V3(x, g.y + 2, z), { size: 11, dur: .6, tint: '#fff3c4', i: 1.5 }); fx.spr('magic_05', g, { ground: true, size: 15, dur: .9, tint: '#ffe08a', i: 1.6, grow: .4 });
        aoe(C, x, z, 5.5, o => { deal(C, o, 260 + .9 * C.ap, 'mag'); stun(o, 1.25); });
        for (const o of units) if (o.kind === 'hero' && o.alive && o.team === C.team && Math.hypot(o.x - x, o.z - z) < 7) { heal(o, o.max * .25); fx.spr('magic_05', pos(o, 2), { size: 4, dur: .6, tint: '#9dff9a', i: 1.3 }); } (C === P) && fx.hitStop(90); });
      if (sw && sw.position) fx.spr('lightstreaks', sw.position, { size: 8, dur: .55, follow: () => sw.position, tint: '#fff3c4', i: 1.5 }); });
  /* ---------- status effects for the new heroes: poison, silence, root, blind, taunt, cleanse, armour shred ---------- */
  const realT = (C, r) => { const t = aimT(C, r); return t && t.kind !== 'pt' ? t : pickFoe(C, r, o => o.kind !== 'nexus' || hittable(o)); };
  const ccNo = o => !o || bigU(o) || o.ccImmEnd > G.T;
  const ccTxt = (o, t, c) => { if (P && dist(o, P) < 34) A.popText(o.x, o.y + (o.bh || 4) + 1.4, o.z, t, c); };
  /* 3D effects (vfx3d.js): every visual of the new heroes is a real mesh — smoke puffs, glows, beams, rings */
  const VX = fx.V, gpos = (x, z, dy = 0) => V3(x, A.gy(x, z) + dy, z), fpos = (u, dy = 0) => () => pos(u, dy), near = u => !P || dist(u, P) < 46;
  const vfx = (f) => { try { if (VX) f(VX); } catch (e) { console.warn('vfx', e); } };
  const poison = (o, dps, src, dur = 3) => { if (NC() || !o || bigU(o) && o.kind !== 'jungle') return; if (!(o.psnEnd > G.T) && near(o)) vfx(V => V.puff(pos(o, 1.2), '#6adf3a', { n: 4, size: .45, rise: .6, emi: .4, op: .7 })); o.burn = { dps, end: G.T + dur, t: 0, src, lbl: 'พิษ' }; o.psnEnd = G.T + dur; };
  const silenceU = (o, dur) => { if (ccNo(o)) return; o.silEnd = Math.max(o.silEnd || 0, G.T + dur); if (o.kind === 'hero') { ccTxt(o, 'ใบ้!', '#c9a2ff'); vfx(V => V.glow(fpos(o, (o.bh || 4) + .3), '#b07cff', { size: .35, dur, hold: true, light: false, pulse: 14 })); } };
  const rootU = (o, dur) => { if (ccNo(o)) return; slowU(o, 1, dur); if (o.kind === 'hero') ccTxt(o, 'ตรึง!', '#9fe8ff'); };
  const blindU = (o, dur) => { if (ccNo(o)) return; o.blindEnd = Math.max(o.blindEnd || 0, G.T + dur); if (o.kind === 'hero') { ccTxt(o, 'ตาบอด!', '#b0b0c0'); vfx(V => V.puff(pos(o, (o.bh || 4) - .6), '#1a0a24', { n: 4, size: .6, rise: .1, spread: .3, life: 1.6, op: .8 })); } };
  const tauntU = (o, by, dur) => { if (ccNo(o)) return; o.tauntBy = by; o.tauntEnd = G.T + dur; if (o.kind === 'hero') ccTxt(o, 'ยั่วยุ!', '#ff9a6a'); };
  const shredU = (o, k, dur) => { o.shredK = k; o.shredEnd = G.T + dur; };
  function cleanseU(u, imm = 0) { u.stunEnd = 0; u.slowEnd = 0; u.silEnd = 0; u.blindEnd = 0; u.tauntEnd = 0; u.burn = null; if (imm) u.ccImmEnd = Math.max(u.ccImmEnd || 0, G.T + imm);
    vfx(V => { V.wave(pos(u), '#ffffff', { r: 3.2, dur: .4, dust: false }); V.glow(fpos(u, 2), '#ffffff', { size: 1.3, dur: .45, I: 60 }); V.sparks(pos(u, 2), '#ffffff', { n: 10, speed: 4 }); }); ccTxt(u, 'ล้าง CC', '#ffffff'); }
  /* the skeleton warlord gets back up once every 90 s; ราชันย์อมตะ keeps everyone at 1 hp for 3 s */
  function cheatDeath(u) { if (u.undyEnd > G.T) { u.hp = 1; return true; }
    if (u.kit === 'skwar' && !u.dummy && G.T - (u.undT === undefined ? -999 : u.undT) > 90) { u.undT = G.T; u.hp = 1; u.invulnUntil = G.T + 1.6; u.stunEnd = G.T + 1.5; setAnim(['Skeletons_Death_Resurrect', 1.3], 1.5, u);
      vfx(V => { V.puff(pos(u, .3), '#7adf9a', { n: 14, size: .8, rise: 1.2, spread: 1.6, emi: .5, op: .7 }); V.pillar(pos(u), '#9dffb0', { r: 1.1, h: 7, dur: 1.4 }); }); ccTxt(u, 'ไม่ยอมตาย!', '#9dffb0');
      after(1.5, () => { if (u.alive) { u.hp = Math.max(u.hp, u.max * .25); syncBar(u); vfx(V => { V.wave(pos(u), '#9dffb0', { r: 5, dur: .5 }); V.glow(fpos(u, 1.6), '#9dffb0', { size: 1.6, dur: .4 }); }); } }); return true; }
    return false; }
  /* a soul chain thrown along the facing: first enemy is pulled in and stunned */
  function hookAt(C, len, col, dmg, stunD) { const sx = C.x, sz = C.z, dx = Math.sin(C.yaw), dz = Math.cos(C.yaw); let best = null, bt = len;
    for (const o of units) { if (!enemy(o, C.team) || !hittable(o) || bigU(o) || (o.kind === 'hero' && !visible(o))) continue; const ox = o.x - sx, oz = o.z - sz, a = ox * dx + oz * dz; if (a < 0 || a > bt) continue; if (Math.abs(-ox * dz + oz * dx) < o.radius + .9) { bt = a; best = o; } }
    const end = V3(sx + dx * bt, C.y + 1.6, sz + dz * bt), dur = Math.max(.12, bt / 40), tip = { p: pos(C, 1.6) }, t0 = G.T;
    vfx(V => { V.chain(fpos(C, 1.6), () => tip.p, col, { n: 14, dur: dur + .55 }); V.glow(() => tip.p, col, { size: .4, dur: dur + .5, light: false }); });
    zones.push({ upd: () => { const k = Math.min(1, (G.T - t0) / dur); tip.p = V3(sx + dx * bt * k, C.y + 1.6, sz + dz * bt * k); return k >= 1; } });
    after(dur, () => { vfx(V => { V.glow(end, col, { size: 1.1, dur: .3 }); V.sparks(end, col, { n: 10 }); }); if (!best || !best.alive) return; deal(C, best, dmg); const px = C.x + dx * 2.2, pz = C.z + dz * 2.2;
      if (!NC()) { if (best.kind === 'hero') moveTo(best, V3(px, 0, pz), .3, .8); else { best.x = px; best.z = pz; } } stun(best, stunD); const t1 = G.T; zones.push({ upd: () => { tip.p = pos(best, 1.6); return G.T - t1 > .45; } }); }); }
  /* glowing bolt flying to the first target on a line (stops at the first hit) */
  function vray(C, yaw, len, col, f, o = {}) { const dx = Math.sin(yaw), dz = Math.cos(yaw); let best = null, bt = len;
    for (const u of units) { if (!enemy(u, C.team) || !hittable(u)) continue; const ox = u.x - C.x, oz = u.z - C.z, a = ox * dx + oz * dz; if (a < 0 || a > bt) continue; if (Math.abs(-ox * dz + oz * dx) < u.radius + .6) { bt = a; best = u; } }
    const end = V3(C.x + dx * bt, C.y + 1.8, C.z + dz * bt), dur = Math.max(.1, bt / (o.speed || 50)); vfx(V => V.orb(pos(C, 2), end, col, { dur, size: o.size || .2, arc: 0, trail: 'glow', boom: !!best }));
    after(dur, () => { if (best && best.alive) f(best); }); }
  /* piercing bolt along a line (hits everything it passes) */
  function vline(C, len, w, speed, col, f, o = {}) { const dx = Math.sin(C.yaw), dz = Math.cos(C.yaw), sx = C.x, sz = C.z, a = pos(C, 1.8), b = V3(sx + dx * len, C.y + 1.8, sz + dz * len);
    for (const u of units) { if (!enemy(u, C.team) || !hittable(u)) continue; const ox = u.x - sx, oz = u.z - sz, along = ox * dx + oz * dz; if (along < 0 || along > len || Math.abs(-ox * dz + oz * dx) > w + u.radius) continue;
      after(along / speed, () => { if (u.alive) { f(u); vfx(V => V.sparks(pos(u, 1.8), col, { n: 8 })); } }); }
    vfx(V => { V.orb(a, b, col, { dur: len / speed, size: o.size || .3, arc: 0, trail: 'glow', boom: false }); if (o.beam) V.beam(a, b, col, { w: .1, dur: len / speed + .25 }); }); }
  function arrowRain(C, x, z, r, n, f, col = '#d9f0c0') { for (let i = 0; i < n; i++) after(.35 + i * .2, () => { for (let k = 0; k < 3; k++) { const a = R() * 6.28, rr_ = Math.sqrt(R()) * r, px = x + Math.cos(a) * rr_, pz = z + Math.sin(a) * rr_, gp = gpos(px, pz, .1);
    vfx(V => V.orb(V3(px - 2, gp.y + 14, pz - 1), gp, col, { dur: .22, size: .13, arc: 0, trail: 'glow', boom: false })); after(.22, () => { vfx(V => { V.puff(gp, '#5adf3a', { n: 2, size: .4, rise: .4, emi: .4, op: .7 }); V.sparks(gp, col, { n: 3, speed: 3 }); }); aoe(C, px, pz, 1.7, f); }); } }); }
  const coneHit = (C, r, ang, f) => inFront(C, r, ang).forEach(f);
  const hitFx = (o, col, big) => vfx(V => { V.sparks(pos(o, 1.8), col, { n: big ? 14 : 7, speed: big ? 7 : 5 }); if (big) V.glow(pos(o, 1.8), col, { size: 1.4, dur: .3, I: 70 }); });
  const nearest = (C, r, filt) => units.filter(o => enemy(o, C.team) && hittable(o) && dist(o, C) < r && (o.kind !== 'hero' || visible(o)) && (!filt || filt(o))).sort((a, b) => (a.kind === 'hero' ? 0 : 1) - (b.kind === 'hero' ? 0 : 1) || dist(a, C) - dist(b, C));
  const SKG = '#9dffb0', PSN = '#7dff5a', PUR = '#b07cff', ROSE = '#ff7ad0', BLOOD = '#ff3a5a', FIRE = '#ff8a2a';
  SK.skwar = [
    C => { const { to } = tgtPt(C, 7, 7), sx = C.x, sz = C.z, hit = new Set(); moveTo(C, to, .3); vfx(V => { V.puff(pos(C), '#8a9a8a', { n: 6, size: .6, rise: .4 }); V.glow(fpos(C, 1.6), '#cfe0ff', { size: .8, dur: .3, light: false }); });
      after(.3, () => { segHit(C, sx, sz, C.x, C.z, 1.8, o => { deal(C, o, 120 + .6 * C.atk); stun(o, .8); hitFx(o, '#cfe0ff', true); }, hit); vfx(V => { V.wave(pos(C), SKG, { r: 3.5, dur: .4 }); V.glow(fwd(C, 1.5), '#ffffff', { size: 1.2, dur: .25 }); }); shk(C, .3); }); },
    C => { const c = pos(C); vfx(V => { V.wave(c, SKG, { r: 6.5, dur: .6, dc: '#5a7a60' }); V.after(.1, () => V.wave(c, '#ffffff', { r: 5.5, dur: .5, dust: false })); V.puff(pos(C, 2.2), '#7adf9a', { n: 14, size: .9, rise: 1, spread: 2.5, op: .6, emi: .4 }); V.glow(fpos(C, 2.2), SKG, { size: 1.2, dur: .5 }); });
      aoe(C, C.x, C.z, 6, o => { deal(C, o, 80 + .3 * C.atk, 'mag'); slowU(o, .4, 3); o.weakEnd = G.T + 3; vfx(V => V.puff(pos(o, .4), '#7adf9a', { n: 3, size: .5, rise: .3, emi: .5 })); }); },
    C => { const { to } = tgtPt(C, 9, 6); C.invulnUntil = Math.max(C.invulnUntil || 0, G.T + .5); moveTo(C, to, .55, 5); vfx(V => V.puff(pos(C), '#8a9a8a', { n: 5, size: .6 }));
      after(.55, () => { const g = pos(C); fx.addShake(P && dist(C, P) < 24 ? .8 : 0); vfx(V => { V.wave(g, SKG, { r: 5, dur: .6 }); V.pillar(g, SKG, { r: 1.3, h: 6, dur: .6, I: 120 }); V.debris(g, '#8a8070', { n: 12 }); V.puff(g, '#7a8a7a', { n: 14, size: 1, rise: 1.2, spread: 3 }); });
        aoe(C, C.x, C.z, 4.5, o => { deal(C, o, 260 + 1 * C.atk); knockUp(o, 1); }); (C === P) && fx.hitStop(80); }); },
    C => { tgtPt(C, 11, 11); hookAt(C, 11, SKG, 130 + .6 * C.atk, 1); },
    C => { cleanseU(C, 1); C.undyEnd = G.T + 3; C.vampEnd = G.T + 5; vfx(V => { V.pillar(pos(C), '#ffffff', { r: 1.4, h: 9, dur: .7, I: 120 }); V.shell(fpos(C), SKG, { r: 1.8, dur: 3 }); V.swirl(fpos(C), SKG, { n: 4, r: 1.6, dur: 3, h: 1.4, size: .25 }); V.puff(pos(C), '#7adf9a', { n: 12, size: .8, rise: 1.5, emi: .5, op: .6 }); });
      ccTxt(C, 'ราชันย์อมตะ!', SKG); shk(C, .4); } ];
  SK.skmage = [
    C => { const { to } = tgtPt(C, 12, 9), x = to.x, z = to.z, g = gpos(x, z), dur = .45; vfx(V => V.orb(pos(C, 2.4), V3(x, g.y + 1, z), PSN, { dur, size: .42, trail: 'smoke', smoke: '#4a8a2a' }));
      after(dur, () => { vfx(V => { V.pool(V3(x, g.y + .02, z), '#4adf2a', { r: 2.8, dur: 3 }); V.puff(V3(x, g.y + .2, z), '#5adf3a', { n: 10, size: .8, emi: .4, op: .7 }); V.glow(V3(x, g.y + 1, z), PSN, { size: 1.6, dur: .3, I: 70 }); });
        aoe(C, x, z, 2.8, o => { deal(C, o, 150 + .6 * C.ap, 'mag'); poison(o, 28 + .12 * C.ap, C); }); for (let n = 1; n <= 6; n++) after(n * .5, () => aoe(C, x, z, 2.5, o => { deal(C, o, 20 + .08 * C.ap, 'mag', { lbl: 'แอ่งพิษ' }); })); }); },
    C => { const { to } = tgtPt(C, 11, 7), x = to.x, z = to.z, g = gpos(x, z); vfx(V => { V.wave(g, PUR, { r: 4, dur: 1, dust: false }); V.pillar(g, PUR, { r: 3.6, h: 3, dur: 1.2, I: 80 }); });
      after(.4, () => { vfx(V => V.puff(V3(x, g.y + .3, z), '#6a3a8a', { n: 10, size: .7, rise: .8, spread: 2.5, op: .6, emi: .3 })); aoe(C, x, z, 4, o => { deal(C, o, 120 + .5 * C.ap, 'mag'); silenceU(o, 1.5); poison(o, 20 + .08 * C.ap, C); }); }); },
    C => { const { to } = tgtPt(C, 12, 8), x = to.x, z = to.z, g = gpos(x, z); vfx(V => { V.claws(g, '#6a2a8a', { r: 6, n: 18, dur: 1.8 }); V.puff(g, '#4a2a5a', { n: 18, size: 1, rise: .5, spread: 4, op: .6, r: 3 }); });
      after(.5, () => { shk(C, .5); aoe(C, x, z, 6.5, o => { deal(C, o, 280 + 1 * C.ap, 'mag'); rootU(o, 1.5); poison(o, 25 + .1 * C.ap, C); }); }); },
    C => { const t = realT(C, 9); if (!t) return false; face(C, pos(t)); vfx(V => { V.beam(fpos(C, 1.8), fpos(t, 1.6), PSN, { w: .3, dur: 2, hold: true }); V.glow(fpos(C, 1.8), PSN, { size: .7, dur: 2, hold: true, pulse: 30 }); });
      for (let n = 0; n < 8; n++) after(n * .25, () => { if (!C.alive || !t.alive || dist(C, t) > 12) return; const d = deal(C, t, 35 + .18 * C.ap, 'mag', { lbl: 'ดูดชีวา' }); if (d) heal(C, d * .8, true); poison(t, 15 + .06 * C.ap, C); vfx(V => V.orb(pos(t, 1.6), fpos(C, 1.8), '#c8ff9a', { dur: .3, size: .18, arc: .4, boom: false })); }); },
    C => { let souls = []; vfx(V => { souls = V.swirl(fpos(C), '#b8ff9a', { n: 6, r: 2.6, dur: 1.5, h: 2.4, size: .35 }); });
      after(1.5, () => { const foes = nearest(C, 12); souls.forEach((f, k) => { const t = foes.length ? foes[k % foes.length] : null; if (!t) return; vfx(V => V.orb(f(), fpos(t, 1.8), '#b8ff9a', { dur: .35, size: .3, arc: .5, trail: 'smoke', smoke: '#9adf7a' }));
        after(.35, () => { if (t.alive) { deal(C, t, 120 + .45 * C.ap, 'mag'); poison(t, 20 + .08 * C.ap, C); } }); }); }); } ];
  SK.skrogue = [
    C => { const { to } = tgtPt(C, 7, 7), sx = C.x, sz = C.z; moveTo(C, to, .22); vfx(V => { V.puff(pos(C), '#6a5a7a', { n: 6, size: .5, rise: .3 }); V.after(.08, () => V.slash(fpos(C, 1.5), C.yaw, ROSE, { r: 1.8, arc: 1.4, tilt: .3 })); });
      after(.22, () => segHit(C, sx, sz, C.x, C.z, 1.4, o => { deal(C, o, 150 + .8 * C.atk); hitFx(o, ROSE); }, new Set())); },
    C => { C.invisUntil = G.T + 2; C.spdK = .4; C.spdEnd = G.T + 2; vfx(V => V.puff(pos(C, .6), '#4a3a5a', { n: 18, size: 1, rise: 1, spread: 2, op: .8 })); after(2, () => vfx(V => V.puff(pos(C, .6), '#4a3a5a', { n: 6, size: .6 }))); },
    C => { const t = realT(C, 8); if (!t || bigU(t)) return false; face(C, pos(t)); vfx(V => { V.glow(fpos(t, (t.bh || 4) + .6), BLOOD, { size: .5, dur: 2.5, hold: true, pulse: 20, light: false }); V.swirl(fpos(t), BLOOD, { n: 3, r: .9, dur: 2.5, h: (t.bh || 4) * .6, size: .15 }); });
      after(2.5, () => { if (!t.alive) return; const miss = 1 - t.hp / t.max; deal(C, t, (200 + .8 * C.atk) * (1 + miss * 1.5)); vfx(V => { const p = pos(t, 1.8); V.glow(p, BLOOD, { size: 2.2, dur: .35, I: 90 }); V.slash(p, 0, '#ff8aa0', { r: 1.6, arc: 3, tilt: 1 }); V.slash(p, 1.6, '#ffffff', { r: 1.6, arc: 3, tilt: -1 }); V.sparks(p, BLOOD, { n: 18, speed: 7 }); }); shk(C, .4); }); },
    C => { tgtPt(C, 11, 10); for (const k of [-1, 0, 1]) { const yaw = C.yaw + k * .22; vray(C, yaw, 11, PSN, o => { deal(C, o, 90 + .6 * C.atk); poison(o, 18 + .12 * C.atk, C); slowU(o, .3, 2); }, { size: .16 }); } },
    C => { const hit = new Set(); C.invulnUntil = Math.max(C.invulnUntil || 0, G.T + 1.1);
      for (let n = 0; n < 4; n++) after(n * .24, () => { if (!C.alive) return; const t = nearest(C, 9, o => !hit.has(o))[0]; if (!t) return; hit.add(t);
        const a = Math.atan2(C.x - t.x, C.z - t.z), px = t.x - Math.sin(a) * 1.3, pz = t.z - Math.cos(a) * 1.3; vfx(V => V.puff(pos(C, 1), '#4a3a5a', { n: 5, size: .6, rise: .3 })); if (!NC() && A.free(px, pz)) { C.x = px; C.z = pz; } face(C, pos(t));
        deal(C, t, 140 + .7 * C.atk); vfx(V => { V.slash(pos(t, 1.5), R() * 6, n % 2 ? '#ffffff' : ROSE, { r: 1.5, arc: 2.6, tilt: R() * 2 - 1 }); V.sparks(pos(t, 1.6), ROSE, { n: 8 }); }); (C === P) && fx.hitStop(35); }); } ];
  SK.skxbow = [
    C => { tgtPt(C, 16, 16); vline(C, 16, 1.2, 40, '#ffe8b0', o => { deal(C, o, 170 + .9 * C.atk); shredU(o, .25, 4); }, { size: .22, beam: true }); },
    C => { const sx = C.x, sz = C.z, back = V3(C.x - Math.sin(C.yaw) * 6, 0, C.z - Math.cos(C.yaw) * 6); moveTo(C, back, .35); const g = gpos(sx, sz); vfx(V => { V.puff(pos(C), '#8a8070', { n: 5, size: .5 }); V.glow(V3(g.x, g.y + .4, g.z), '#ffe08a', { size: .35, dur: .8, hold: true, pulse: 40, light: false }); });
      after(.8, () => { vfx(V => { V.glow(V3(g.x, g.y + .8, g.z), '#fff0c0', { size: 2.4, dur: .35, I: 100 }); V.debris(g, '#efe6c8', { n: 14, bone: true }); V.puff(g, '#8a8070', { n: 12, size: .9 }); V.wave(g, '#ffe0b0', { r: 3, dur: .4 }); }); aoe(C, sx, sz, 3, o => { deal(C, o, 120 + .5 * C.atk); slowU(o, .3, 1.5); }); }); },
    C => { const { to } = tgtPt(C, 13, 9), x = to.x, z = to.z, g = gpos(x, z); vfx(V => V.wave(g, PSN, { r: 5, dur: 2.4, dust: false }));
      arrowRain(C, x, z, 5, 10, o => { deal(C, o, 40 + .3 * C.atk); poison(o, 15 + .1 * C.atk, C); }, '#b8ff9a'); },
    C => { tgtPt(C, 14, 14); vray(C, C.yaw, 14, '#cfe8ff', o => { deal(C, o, 130 + .6 * C.atk); rootU(o, 1.2); vfx(V => { const p0 = pos(o); for (const a of [.8, 2.9, 4.9]) V.chain(fpos(o, .4), V3(p0.x + Math.cos(a) * 1.5, p0.y, p0.z + Math.sin(a) * 1.5), '#cfe8ff', { n: 7, dur: 1.2 }); V.wave(p0, '#cfe8ff', { r: 1.6, dur: .6, dust: false }); }); }, { size: .22 }); },
    C => { for (let n = 0; n < 10; n++) after(n * .3, () => { if (!C.alive) return; const t = nearest(C, 13)[0]; if (!t) return;
        face(C, pos(t)); const dur = Math.max(.1, dist(C, t) / 60); vfx(V => V.orb(pos(C, 2.2), fpos(t, 1.8), FIRE, { dur, size: .22, arc: .2, trail: 'smoke', smoke: '#5a3a2a' }));
        after(dur, () => { if (t.alive) { deal(C, t, 40 + .55 * C.atk); burn(t, 20 + .1 * C.atk, C); vfx(V => V.puff(pos(t, 1.6), FIRE, { n: 2, size: .4, glow: true })); } }); if (n % 3 === 0) setAnim(['Ranged_2H_Shoot', 2.2], .25, C); }); } ];
  SK.slime = [
    C => { const { to } = tgtPt(C, 8, 6); moveTo(C, to, .5, 4); after(.5, () => { const g = pos(C); fx.addShake(P && dist(C, P) < 24 ? .5 : 0); vfx(V => { V.wave(g, '#7dff6a', { r: 3.5, dur: .5, dc: '#6adf4a' }); V.pool(g, '#5adf3a', { r: 2.2, dur: 1.2 }); for (let k = 0; k < 10; k++) V.bubble(V3(g.x + R() * 3 - 1.5, g.y + .2, g.z + R() * 3 - 1.5), '#7dff6a'); });
      aoe(C, C.x, C.z, 3.5, o => { deal(C, o, 130 + .04 * C.max); stun(o, 1); }); }); },
    C => { const { to } = tgtPt(C, 10, 7), x = to.x, z = to.z, g = gpos(x, z); vfx(V => V.orb(pos(C, 1.5), V3(x, g.y + .3, z), '#7dff6a', { dur: .4, size: .5 }));
      after(.4, () => { vfx(V => V.pool(V3(x, g.y + .02, z), '#6adf4a', { r: 3.8, dur: 3 })); aoe(C, x, z, 4, o => deal(C, o, 60 + .3 * C.atk)); for (let n = 0; n < 6; n++) after(n * .5, () => aoe(C, x, z, 4, o => slowU(o, .5, .6))); }); },
    C => { const t = nearest(C, 6, o => !bigU(o) && dist(o, C) < 5 + o.radius)[0]; if (!t) return false;
      if (ccNo(t)) return false; t.swallowBy = C; t.swallowEnd = G.T + 1.5; t.stunEnd = Math.max(t.stunEnd || 0, G.T + 1.5); ccTxt(t, 'ถูกกลืน!', '#7dff6a'); const tg = t.g; if (tg) tg.visible = false;
      vfx(V => { V.puff(pos(C, 1), '#7dff6a', { n: 10, size: .7, emi: .4 }); V.glow(fpos(C, 1.2), '#7dff6a', { size: 1.4, dur: 1.5, hold: true, light: false, pulse: 12 }); });
      for (let n = 0; n < 6; n++) after(n * .25, () => { if (!t.alive || !C.alive) return; if (!NC()) { t.x = C.x; t.z = C.z; } deal(C, t, 30 + .02 * C.max, 'mag', { lbl: 'กลืนกิน' }); vfx(V => V.bubble(pos(C, 1.5), '#7dff6a')); });
      after(1.5, () => { t.swallowBy = null; if (tg) tg.visible = true; if (!t.alive || !C.alive) return; const to = fwd(C, 6); if (!NC()) moveTo(t, to, .3, 2); deal(C, t, 150 + .5 * C.atk); stun(t, .5); vfx(V => { V.puff(pos(C, 1.2), '#7dff6a', { n: 10, size: .7, spread: 3 }); V.sparks(pos(C, 1.2), '#7dff6a', { n: 10 }); }); }); },
    C => { const pud = []; for (let n = 0; n < 16; n++) after(n * .25, () => { if (!C.alive) return; const p = { x: C.x, z: C.z, t: G.T }; pud.push(p); vfx(V => V.pool(gpos(p.x, p.z, .02), '#3adf2a', { r: 1, dur: 2, rate: .3 })); });
      for (let n = 0; n < 24; n++) after(.25 + n * .25, () => { for (const p of pud) if (G.T - p.t < 2) aoe(C, p.x, p.z, 1.6, o => { if (!(o.psnHit > G.T)) { o.psnHit = G.T + .5; poison(o, 30 + .1 * C.atk, C); slowU(o, .2, .6); } }); }); },
    C => { const add = NC() ? 0 : C.max * .3; C.max += add; C.hp += add; C.bigEnd = G.T + 6; if (C.H && C.H.body) C.H.body.scale.setScalar(1.4); syncBar(C); shk(C, .4);
      vfx(V => { V.pillar(pos(C), '#7dff6a', { r: 2, h: 5, dur: .8 }); V.wave(pos(C), '#7dff6a', { r: 4, dur: .6 }); });
      for (let n = 0; n < 12; n++) after(.5 + n * .5, () => { if (C.alive) { heal(C, C.max * .02, true); if (n % 2 === 0) vfx(V => V.puff(pos(C, 2.6), '#b8ff9a', { n: 2, size: .35, glow: true, rise: 1.5 })); } });
      after(6, () => { if (C.H && C.H.body) C.H.body.scale.setScalar(1); if (!add) return; C.max -= add; C.hp = Math.min(C.hp, C.max); syncBar(C); }); } ];
  SK.bat = [
    C => { const { t, to } = tgtPt(C, 8, 7), end = t ? V3(t.x - Math.sin(C.yaw) * 1.2, 0, t.z - Math.cos(C.yaw) * 1.2) : to; moveTo(C, end, .25, 1.2); vfx(V => V.puff(pos(C, 1.6), '#3a2a4a', { n: 5, size: .5, rise: .2 }));
      after(.25, () => { const tt = t && t.alive ? t : units.find(o => enemy(o, C.team) && hittable(o) && dist(o, C) < 3); if (!tt) return; const d = deal(C, tt, 140 + .8 * C.atk); if (d) heal(C, d * .6, true);
        vfx(V => { V.slash(pos(tt, 1.6), C.yaw, BLOOD, { r: 1, arc: 2, tilt: .8 }); V.sparks(pos(tt, 1.6), BLOOD, { n: 10 }); V.orb(pos(tt, 1.4), fpos(C, 1.6), BLOOD, { dur: .35, size: .2, arc: .6, boom: false }); }); }); },
    C => { tgtPt(C, 8, 6); vfx(V => { for (let k = 0; k < 4; k++) V.after(k * .08, () => V.wave(fwd(C, 1 + k * 1.9), '#c9a2ff', { r: 1.4 + k * .9, dur: .45, dust: false, y: 1.4 })); });
      coneHit(C, 8, .55, o => { deal(C, o, 90 + .5 * C.atk, 'mag'); silenceU(o, 1); }); },
    C => { const c = pos(C); vfx(V => { V.puff(pos(C, .5), '#1a0a24', { n: 30, size: 1.6, rise: .6, spread: 5, life: 2.2, op: .85, r: 2 }); V.bats(pos(C, 1.6), { n: 10, dur: 1.6 }); V.glow(pos(C, 1.4), '#6a2a9a', { size: 2, dur: .6 }); });
      aoe(C, C.x, C.z, 7, o => { deal(C, o, 150 + .6 * C.atk, 'mag'); blindU(o, 3); }); shk(C, .4); },
    C => { const t = realT(C, 10); if (!t) return false; face(C, pos(t)); vfx(V => V.bats(pos(C, 1.8), { n: 14, dur: 2.2, to: fpos(t, 1.8) }));
      for (let n = 0; n < 8; n++) after(n * .25, () => { if (!t.alive) return; deal(C, t, 30 + .2 * C.atk, 'phy', { lbl: 'ฝูงค้างคาว' }); slowU(t, .25, .6); if (n % 2) vfx(V => V.sparks(pos(t, 1.8), BLOOD, { n: 3, speed: 3 })); }); },
    C => { const t = realT(C, 5); if (!t) return false; face(C, pos(t)); moveTo(C, V3(t.x - Math.sin(C.yaw) * 1.2, 0, t.z - Math.cos(C.yaw) * 1.2), .15);
      after(.18, () => { if (!t.alive) return; const d = deal(C, t, (300 + 1.4 * C.atk) * (1 + .5 * (1 - t.hp / t.max))); if (d) heal(C, d, true);
        vfx(V => { const p = pos(t, 1.7); V.slash(p, 0, BLOOD, { r: 1.2, arc: 3, tilt: 1.2, th: .2 }); V.glow(p, BLOOD, { size: 2, dur: .35, I: 90 }); V.sparks(p, BLOOD, { n: 20, speed: 7 }); for (let k = 0; k < 6; k++) V.after(.1 + k * .07, () => V.orb(pos(t, 1.4), fpos(C, 1.6), BLOOD, { dur: .3, size: .18, arc: .5, boom: false })); V.bats(p, { n: 6, dur: 1 }); });
        shk(C, .5); (C === P) && fx.hitStop(90); }); } ];
  const breath = (C, len, w, d) => { const dx = Math.sin(C.yaw), dz = Math.cos(C.yaw); segHit(C, C.x, C.z, C.x + dx * len, C.z + dz * len, w, d); };
  const mouth = C => () => V3(C.x + Math.sin(C.yaw) * 1.4, C.y + 2.2, C.z + Math.cos(C.yaw) * 1.4), facing = C => () => V3(Math.sin(C.yaw), 0, Math.cos(C.yaw));
  SK.dragon = [
    C => { tgtPt(C, 7, 7); vfx(V => V.jet(mouth(C), facing(C), FIRE, { len: 7.5, w: 2.6, dur: .45, rate: 90, I: 110 })); after(.12, () => coneHit(C, 7, .55, o => { deal(C, o, 110 + .6 * C.atk, 'mag'); burn(o, 25 + .1 * C.atk, C); })); },
    C => { const { to } = tgtPt(C, 9, 9), sx = C.x, sz = C.z, hit = new Set(); moveTo(C, to, .45, 3); vfx(V => { V.puff(pos(C), '#a09080', { n: 8, size: .7 }); for (let n = 0; n < 6; n++) V.after(n * .07, () => V.puff(pos(C, 1.6), '#ffb08a', { n: 1, size: .5, glow: true })); });
      after(.45, () => { segHit(C, sx, sz, C.x, C.z, 1.8, o => { deal(C, o, 130 + .6 * C.atk); knockUp(o, .75); hitFx(o, '#ffb08a'); }, hit); vfx(V => V.wave(pos(C), '#ffb08a', { r: 3, dur: .4 })); }); },
    C => { tgtPt(C, 14, 14); const yaw = C.yaw; C.spdK = -.5; C.spdEnd = G.T + 2; vfx(V => V.jet(mouth(C), facing(C), FIRE, { len: 14, w: 1.8, dur: 2, rate: 80, I: 120 }));
      for (let n = 0; n < 10; n++) after(n * .2, () => { if (!C.alive) return; C.yaw = yaw; breath(C, 14, 2, o => { deal(C, o, 45 + .25 * C.atk, 'mag'); burn(o, 30 + .1 * C.atk, C); }); }); shk(C, .3); },
    C => { vfx(V => { V.slash(pos(C, .8), 0, '#ffb08a', { r: 3.6, arc: 6.2, th: .25, dur: .4 }); V.wave(pos(C), '#ffb08a', { r: 4.5, dur: .45 }); V.puff(pos(C), '#a09080', { n: 12, size: .7, spread: 4 }); }); aoe(C, C.x, C.z, 4.2, o => { deal(C, o, 120 + .5 * C.atk); stun(o, .75); }); },
    C => { const { to } = tgtPt(C, 12, 8); C.invulnUntil = Math.max(C.invulnUntil || 0, G.T + 1); moveTo(C, to, .9, 9); vfx(V => { for (let n = 0; n < 14; n++) V.after(n * .06, () => V.puff(pos(C, 1.4), FIRE, { n: 2, size: .7, glow: true, rise: 0 })); });
      after(.9, () => { const g = pos(C); vfx(V => { V.glow(V3(g.x, g.y + 1.5, g.z), '#fff0b0', { size: 4, dur: .5, I: 160 }); V.wave(g, FIRE, { r: 6, dur: .6 }); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; V.jet(V3(g.x, g.y + .4, g.z), V3(Math.cos(a), 0, Math.sin(a)), FIRE, { len: 4.5, w: 1.6, dur: .35, rate: 30, light: false }); } V.puff(g, '#3a2a24', { n: 20, size: 1.3, rise: 2, spread: 4, life: 1.8 }); V.debris(g, '#6a5040', { n: 14 }); });
        fx.addShake(P && dist(C, P) < 30 ? 1.1 : 0); aoe(C, C.x, C.z, 5.5, o => { deal(C, o, 320 + 1.1 * C.atk); knockUp(o, 1); burn(o, 30 + .1 * C.atk, C); }); (C === P) && fx.hitStop(100); }); } ];
  const SKS = { tank: ['dash', 'shield', 'charge', 'clang', 'quake'], fighter: ['heavy', 'dash', 'charge', 'swing', 'whoomp'], assassin: ['dash', 'slash', 'charge', 'stab', 'slash'], mage: ['fireCast', 'fireCast', 'meteor', 'fireCast', 'meteor'], marksman: ['shot', 'dash', 'charge', 'zap', 'charge'], support: ['magic', 'shield', 'circle', 'magic', 'circle'] }; Object.assign(SKS, { skwar: ['clang', 'quake', 'quake', 'clang', 'charge'], skmage: ['magic', 'circle', 'quake', 'magic', 'charge'], skrogue: ['dash', 'dash', 'slash', 'stab', 'slash'], skxbow: ['shot', 'dash', 'charge', 'shot', 'shot'], slime: ['quake', 'whoomp', 'charge', 'whoomp', 'charge'], bat: ['dash', 'zap', 'charge', 'magic', 'slash'], dragon: ['fireCast', 'dash', 'fireCast', 'heavy', 'meteor'] });
  for (const k in SK) SK[k] = SK[k].map((f, i) => C => { C.lastSkI = i; C.lastSkT = G.T; const r = f(C); if (r !== false) { SFX.play((SKS[k] || [])[i] || 'magic', C); if (i === 2 || i === 4 || C === P || Math.random() < .6) vocal(C, 'eff', i === 2 || i === 4 ? 1.1 : .8); } return r; });
  function burn(o, dps, src = P, lbl) { if (NC()) return; o.burn = { dps, end: G.T + 3, t: 0, src, lbl }; }
  function ray(C, yaw, len, f, col) { const dx = Math.sin(yaw), dz = Math.cos(yaw); let best = null, bt = len;
    for (const o of units) { if (!enemy(o, C.team) || !hittable(o)) continue; const ox = o.x - C.x, oz = o.z - C.z, a = ox * dx + oz * dz; if (a < 0 || a > bt) continue; if (Math.abs(-ox * dz + oz * dx) < o.radius + .6) { bt = a; best = o; } }
    const end = V3(C.x + dx * bt, C.y + 1.8, C.z + dz * bt); fx.fxArrow(pos(C, 2.2), end, col, Math.max(.1, bt / 50), () => { if (best) { f(best); fx.impact3(end, '#9dff9a', .5); } }); }
  function line(C, len, w, speed, f, col, kind) { const dx = Math.sin(C.yaw), dz = Math.cos(C.yaw), sx = C.x, sz = C.z, a = pos(C, 1.6), b = V3(sx + dx * len, C.y + 1.6, sz + dz * len);
    for (const o of units) { if (!enemy(o, C.team) || !hittable(o)) continue; const ox = o.x - sx, oz = o.z - sz, along = ox * dx + oz * dz; if (along < 0 || along > len || Math.abs(-ox * dz + oz * dx) > w + o.radius) continue; after(along / speed, () => { if (o.alive) { f(o); fx.impact3(pos(o, 2), col, .8); } }); }
    if (kind === 'arrow') { fx.fxArrow(a, b, col, len / speed, null, 4.5); fx.flashLight(a, col, 90, .4); } else { fx.fxBall(a, b, col, len / speed, 1.1); fx.spr('electric_ring', a, { ground: true, size: 6, dur: .4, i: 1.2 }); } }
  /* buffs and statuses the showcase effects cannot carry; damage comes from where the effects land (dum hook) */
  const BUFF = { tank: [null, () => { P.dr = .4; P.drEnd = G.T + 3; shieldU(P, P.max * .15, 3); }, null], fighter: [null, null, null],
    assassin: [() => { P.invisUntil = G.T + 3; P.spdK = .3; P.spdEnd = G.T + 3; }, null, null], mage: [null, null, null], marksman: [null, () => { P.spdK = .4; P.spdEnd = G.T + 2.5; }, null],
    support: [() => after(.45, () => heal(P, P.max * .1)), () => { shieldU(P, 500 + .1 * P.max, 4); P.spdK = .25; P.spdEnd = G.T + 2; }, () => { const cx = P.x, cz = P.z; P.invulnUntil = G.T + 2; for (let n = 0; n < 8; n++) after(.5 + n * .5, () => { if (P.alive && Math.hypot(P.x - cx, P.z - cz) < 8) heal(P, P.max * .05); }); }] };
  /* skills whose showcase only hit the training dummies: damage everything along the real path instead */
  function lineHit(sx, sz, yaw, len, w, speed, delay, f) { const dx = Math.sin(yaw), dz = Math.cos(yaw);
    for (const o of units) { if (!enemy(o, 'b') || !hittable(o)) continue; const ox = o.x - sx, oz = o.z - sz, al = ox * dx + oz * dz; if (al < -1 || al > len || Math.abs(-ox * dz + oz * dx) > w + o.radius) continue;
      after(delay + Math.max(0, al) / speed, () => { if (o.alive && hittable(o)) { f(o); fx.impact3(pos(o, 2), '#9fe8ff', .7); } }); } }
  function firstOnRay(sx, sz, yaw, len) { const dx = Math.sin(yaw), dz = Math.cos(yaw); let best = null, bt = len;
    for (const o of units) { if (!enemy(o, 'b') || !hittable(o)) continue; const ox = o.x - sx, oz = o.z - sz, a = ox * dx + oz * dz; if (a < 0 || a > bt) continue; if (Math.abs(-ox * dz + oz * dx) < o.radius + .7) { bt = a; best = o; } } return best; }
  const PATHDMG = {
    mark3: (x, z, y) => lineHit(x, z, y, 230, 2.5, 125, .8, o => deal(P, o, 450 + 1.6 * P.atk)),
    fighter3: (x, z, y) => lineHit(x, z, y, 24, 3.5, 30, .5, o => deal(P, o, 380 + 1.3 * P.atk)),
    mark1: (x, z, y) => { for (let k = -2; k <= 2; k++) { const o = firstOnRay(x, z, y + k * .2, 13); if (o) after(.35 + dist(P, o) / 60, () => { if (o.alive) deal(P, o, 80 + .55 * P.atk); }); } },
    sup1: (x, z, y) => after(.3, () => { for (const o of units) { if (!enemy(o, 'b') || !hittable(o) || Math.hypot(o.x - x, o.z - z) > 7.5) continue; const df = Math.abs(((Math.atan2(o.x - x, o.z - z) - y) + Math.PI * 3) % (Math.PI * 2) - Math.PI); if (df < .6) deal(P, o, 80 + .5 * P.ap, 'mag'); } }) };
  const ONHIT = { tank3: o => { o.stunEnd = G.T + 1.5; }, fighter2: o => { o.slowK = .4; o.slowEnd = G.T + 2; }, mage1: o => burn(o, 30 + .1 * P.ap), mage2: o => { o.slowK = .35; o.slowEnd = G.T + 1; } };
  A.setDumHook && A.setDumHook((w, dmg) => { if (!G.on || !P) return; const kit = KIT(), type = kit === 'mage' || kit === 'support' ? 'mag' : 'phy', b = BASE[kit];
    const sc = type === 'phy' ? P.atk / b.atk : (P.ap + 80) / (b.ap + 80), id = P.lastSk; if (PATHDMG[id]) return;
    for (const o of enemiesIn('b', w.x, w.z, 4)) { if (o.dumT !== undefined && G.T - o.dumT < .08) continue; o.dumT = G.T; deal(P, o, dmg * sc * .8, type); if (ONHIT[id]) ONHIT[id](o); if (id === 'assa2' && !o.alive) { P.sk[1] = 0; A.popText(P.x, P.y + 5.4, P.z, 'รีเซ็ตคูลดาวน์!', '#ff8ad8'); } } });
  /* point skills: [impact distance in the showcase, hero travel in the showcase, min, max] */
  const POINT = { tank1: [12.6, 10.5, 3, 12.6], tank3: [9.5, 8, 3, 12], fighter2: [12, 11, 3, 12], assa2: [12.6, 11.5, 3, 12.6], mage1: [13, 0, 3, 19], mage2: [12, 0, 3, 18], mage3: [13.5, 0, 3, 19] };
  const MOVE = new Set(['tank1', 'tank3', 'fighter2', 'assa2', 'assa3', 'mark2']), locked = () => P && P.fxs && P.fxs.some(a => a.locked);
  function cast(i, yawIn, distIn) { if (P && (P.silEnd > G.T || P.tauntEnd > G.T)) { A.popText(P.x, P.y + 5.4, P.z, P.silEnd > G.T ? 'ถูกใบ้' : 'ถูกยั่วยุ', '#c9a2ff'); return; } if (P && skLock(P, i)) { A.popText(P.x, P.y + 5.4, P.z, 'ปลดล็อกที่ Lv ' + LOCKLV[i], '#ffd66a'); return; } if (NC()) { if (!P || !P.alive || over || P.sk[i] > 0) return; const mt = HD().sk[i + 1]; if (P.mp < A.MPCOST[mt[0]]) { A.popText(P.x, P.y + 5.4, P.z, 'MP ไม่พอ', '#8cc4ff'); return; } if (recall) cancelRecall();
      G.net.api.send({ t: 'c', i, y: yawIn === undefined ? null : Math.round(yawIn * 1000) / 1000, d: distIn === undefined ? null : r1(distIn) }); P.sk[i] = Math.max(P.sk[i], .3); return; }
    if (!P || !P.alive || over || P.stunEnd > G.T || locked()) return; const h = HD(), meta = h.sk[i + 1], cost = A.MPCOST[meta[0]];
    if (P.sk[i] > 0) return; if (P.mp < cost) { A.popText(P.x, P.y + 5.4, P.z, 'MP ไม่พอ', '#8cc4ff'); return; } P.lastSkI = i; P.lastSkT = G.T;
    cancelRecall(); const pt = POINT[meta[4]]; let tg = null;
    if (yawIn !== undefined) P.yaw = yawIn; else { tg = aimTarget(pt ? pt[3] + 2 : 16); if (tg) face(P, tg); }
    let dd = pt ? (distIn !== undefined ? distIn : tg ? dist(P, tg) : pt[3]) : 0; if (pt) dd = Math.max(pt[2], Math.min(pt[3], dd));
    const shift = pt ? dd - pt[0] : 0, kM = pt && pt[1] ? Math.max(.12, (dd - (pt[0] - pt[1])) / pt[1]) : 1;
    const fh = A.fxCast && meta[4] ? A.fxCast(meta[4], P.H, pos(P), P.yaw, shift) : null;
    if (fh) { const ph = P.yaw - Math.PI / 2, id = meta[4], mv = MOVE.has(id); P.fxs.push({ h: fh, id, kM, sx: P.x, sz: P.z, yaw0: P.yaw, c: Math.cos(ph), s: Math.sin(ph), locked: true, move: mv, lockEnd: G.T + (mv ? 1.6 : id === 'mark3' ? .85 : .3) }); P.lastSk = id; if (PATHDMG[id]) PATHDMG[id](P.x, P.z, P.yaw); if (BUFF[h.kit] && BUFF[h.kit][i]) BUFF[h.kit][i](); if (meta[0] === 'อัลติ' && A.ultCinema) A.ultCinema(meta[1], h.c); }
    else { if (yawIn !== undefined && (AR(h.kit) !== h.kit ? AIM[meta[4]] && AIM[meta[4]][0] !== 'self' : i >= 3)) { const d0 = distIn !== undefined ? distIn : 8; P.forceT = fakePt(P.x + Math.sin(P.yaw) * d0, P.z + Math.cos(P.yaw) * d0); } let r; try { r = SK[h.kit][i](P); } finally { P.forceT = null; } if (r !== false && meta[0] === 'อัลติ 2' && A.ultCinema) A.ultCinema(meta[1], h.c); if (r === false) { A.popText(P.x, P.y + 5.4, P.z, 'ไม่มีเป้าหมายในระยะ', '#ffd66a'); return; } setAnim(SK_CLIP[h.kit][i], i === 0 && h.kit === 'fighter' ? 2.2 : .7); }
    if (NH()) { const d0 = distIn !== undefined ? distIn : 8, ap = tg ? [r1(tg.x), r1(tg.z)] : pt ? [r1(P.x + Math.sin(P.yaw) * dd), r1(P.z + Math.cos(P.yaw) * dd)] : (AR(h.kit) !== h.kit ? AIM[meta[4]] && AIM[meta[4]][0] !== 'self' : i >= 3) && yawIn !== undefined ? [r1(P.x + Math.sin(P.yaw) * d0), r1(P.z + Math.cos(P.yaw) * d0)] : null; bc({ t: 'k', u: P.id, i, at: ap, tg: tg && tg.id ? tg.id : 0, y: Math.round(P.yaw * 1000) / 1000 }); }
    P.mp -= cost; P.sk[i] = parseFloat(meta[2]) * (1 - P.cdr - (P.buffB > G.T ? .2 : 0)); syncBar(P); }
  function startRecall() { if (P && P.alive && !recall && !over) { SFX.play('recall', P); } if (NC()) { if (!P || !P.alive || recall || over) return; recall = { t0: G.T }; G.net.api.send({ t: 'rc' }); msg('กำลังวาปกลับบ้าน · ขยับเพื่อยกเลิก', '#bfe6ff', 2); return; }
    if (!P.alive || recall || over) return; bc({ t: 'rc', u: P.id }); recall = { t0: G.T, mc: fx.magicCircle(() => pos(P), { dur: 6.05, size: 7.5, col: '#ffd66a', i: 1.2, ramp: true, drawIn: .9, fadeOut: .06 }) }; msg('กำลังวาปกลับบ้าน · ขยับเพื่อยกเลิก', '#bfe6ff', 2); }
  function cancelRecall() { if (!recall) return; recall = null; if (NC()) G.net.api.send({ t: 'rcx' }); else bc({ t: 'rcx', u: P.id }); msg('ยกเลิกวาป', '#ff9a8a', 1.2); }

  /* ---------- drag-to-aim skills + settings ---------- */
  const SET = Object.assign({ mode: 'mix', lock: true, ring: true, sens: 70, pri: 'hero', mark: true, tapLock: true }, (() => { try { return JSON.parse(localStorage.getItem('tv_aim') || '{}'); } catch (e) { return {}; } })());
  const saveSet = () => { try { localStorage.setItem('tv_aim', JSON.stringify(SET)); } catch (e) {} };
  const AIM = { tank1: ['line', 12.6, 2.4], tank2: ['self', 3.4], tank3: ['circle', 12, 6], fighter1: ['self', 4], fighter2: ['circle', 12, 4], fighter3: ['line', 22, 3.5], assa1: ['self', 2.5], assa2: ['line', 12.6, 1.6], assa3: ['line', 12, 2],
    mage1: ['circle', 19, 3.2], mage2: ['wall', 18, 7], mage3: ['circle', 19, 5], mark1: ['fan', 12, .84], mark2: ['back', 6, 2], mark3: ['line', 60, 2.5], sup1: ['cone', 7, 1.1], sup2: ['self', 3.2], sup3: ['self', 7],
    skw1: ['line', 7, 1.6], skw2: ['self', 6], skw3: ['circle', 9, 4.5], skw4: ['line', 11, 1.2], skw5: ['self', 3], skm1: ['circle', 12, 2.8], skm2: ['circle', 11, 4], skm3: ['circle', 12, 6.5], skm4: ['self', 9], skm5: ['self', 12],
    skr1: ['line', 7, 1.4], skr2: ['self', 3], skr3: ['self', 8], skr4: ['fan', 11, .44], skr5: ['self', 9], skx1: ['line', 16, 1.2], skx2: ['self', 6], skx3: ['circle', 13, 5], skx4: ['line', 14, .8], skx5: ['self', 13],
    sl1: ['circle', 8, 3.5], sl2: ['circle', 10, 4], sl3: ['self', 5], sl4: ['self', 3], sl5: ['self', 4], bat1: ['line', 8, 1.2], bat2: ['cone', 8, 1.1], bat3: ['self', 7], bat4: ['self', 10], bat5: ['self', 5],
    dr1: ['cone', 7, 1.1], dr2: ['line', 9, 1.8], dr3: ['line', 14, 2], dr4: ['self', 4.2], dr5: ['circle', 12, 5.5],
    tank4: ['line', 11, 1.2], tank5: ['self', 6.5], fighter4: ['line', 12, 1.8], fighter5: ['self', 4.8], assa4: ['fan', 11, .44], assa5: ['circle', 10, 7], mage4: ['line', 20, 2.2], mage5: ['circle', 14, 6.5], mark4: ['circle', 10, 2.2], mark5: ['circle', 13, 5], sup4: ['self', 11], sup5: ['circle', 12, 5.5] };
  let aimS = null, ind = null, mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const rayC = new THREE.Raycaster(), gplane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3(), ndc = new THREE.Vector2();
  const matI = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  function buildInd(id) { const a = AIM[id] || ['self', 3], g = new THREE.Group(), fill = matI('#7fd0ff', .32), ringM = matI('#ffffff', .45), [kind, r, w] = a; g.renderOrder = 5;
    const add = (geo, m, z = 0) => { const x = new THREE.Mesh(geo, m); x.position.z = z; x.renderOrder = 50; x.frustumCulled = false; g.add(x); return x; };
    if (kind !== 'self' && SET.ring) add(new THREE.RingGeometry(Math.min(r, 40) - .12, Math.min(r, 40) + .12, 96).rotateX(Math.PI / 2), ringM);
    let lineM = null; if (kind === 'line') lineM = add(new THREE.PlaneGeometry(w, r).translate(0, r / 2, 0).rotateX(Math.PI / 2), fill);
    else if (kind === 'back') add(new THREE.PlaneGeometry(w, r).translate(0, -r / 2, 0).rotateX(Math.PI / 2), fill);
    let tip = null, stem = null;
    if (kind === 'circle') { stem = add(new THREE.PlaneGeometry(.3, r).translate(0, r / 2, 0).rotateX(Math.PI / 2), ringM); tip = add(new THREE.CircleGeometry(w, 48).rotateX(Math.PI / 2), fill, r); }
    else if (kind === 'wall') tip = add(new THREE.PlaneGeometry(w, 2.4).rotateX(Math.PI / 2), fill, r);
    else if (kind === 'fan' || kind === 'cone') { const h = kind === 'fan' ? w / 2 : w / 2; add(new THREE.CircleGeometry(r, 40, Math.PI / 2 - h, h * 2).rotateX(Math.PI / 2), fill); }
    else add(new THREE.CircleGeometry(r, 48).rotateX(Math.PI / 2), fill);
    const lock = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.75, 40).rotateX(Math.PI / 2), matI('#ffd66a', .9)); lock.visible = false; lock.renderOrder = 51; lock.frustumCulled = false; scene.add(lock);
    scene.add(g); return { g, fill, lock, a, tip, stem, lineM }; }
  function dropInd() { if (!ind) return; for (const o of [ind.g, ind.lock]) { scene.remove(o); o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); } ind = null; }
  const skId = i => HD().sk[i + 1][4];
  const skR = i => { const id = skId(i), pt = POINT[id], a = AIM[id]; if (pt) return pt[3] + 1; if (!a) return 8; return a[0] === 'self' ? Math.max(4, a[1] + 1) : Math.min(a[1], 30) + 1; };
  function canStart(i) { if (P && (P.silEnd > G.T || P.tauntEnd > G.T)) { A.popText(P.x, P.y + 5.4, P.z, P.silEnd > G.T ? 'ถูกใบ้' : 'ถูกยั่วยุ', '#c9a2ff'); return false; } if (P && skLock(P, i)) { A.popText(P.x, P.y + 5.4, P.z, 'ปลดล็อกที่ Lv ' + LOCKLV[i], '#ffd66a'); return false; } if (!P || !P.alive || over || locked() || P.stunEnd > G.T || P.sk[i] > 0) return false; if (P.mp < A.MPCOST[HD().sk[i + 1][0]]) { A.popText(P.x, P.y + 5.4, P.z, 'MP ไม่พอ', '#8cc4ff'); return false; } return true; }
  function startAim(i, o) { if (aimS || !canStart(i)) return; if (SET.mode === 'auto') { cast(i); return; }
    aimS = Object.assign({ i, dx: 0, dy: 0, drag: false, cancel: false, t0: performance.now() }, o); ind = buildInd(skId(i)); const b = hud && hud.querySelector(`[data-sk="${i}"]`); if (b) b.classList.add('aiming');
    if (!o.key) hud.querySelector('[data-cx]').style.display = 'grid'; }
  let lastAimDist;
  function aimDist(yaw) { const a = aimS, pt = POINT[skId(a.i)]; if (!pt) return undefined;
    if (a.key) { const d = Math.hypot(hitV.x - P.x, hitV.z - P.z); return Math.max(pt[2], Math.min(pt[3], d || pt[3])); }
    if (a.drag) return pt[2] + (pt[3] - pt[2]) * Math.min(1, Math.hypot(a.dx, a.dy));
    const t = SET.mode === 'manual' ? null : aimTarget(pt[3] + 2); return Math.max(pt[2], Math.min(pt[3], t ? dist(P, t) : pt[3])); }
  function aimYaw() { const a = aimS; if (!a) return P.yaw;
    if (a.key) { ndc.set(mouse.x / innerWidth * 2 - 1, -(mouse.y / innerHeight) * 2 + 1); rayC.setFromCamera(ndc, A.camera); gplane.constant = -P.y; if (rayC.ray.intersectPlane(gplane, hitV)) { const dx = hitV.x - P.x, dz = hitV.z - P.z; if (dx * dx + dz * dz > .5) return Math.atan2(dx, dz); } return P.yaw; }
    if (!a.drag) { if (SET.mode === 'manual') return P.yaw; const t = aimTarget(skR(a.i)); return t ? Math.atan2(t.x - P.x, t.z - P.z) : P.yaw; }
    const th = A.WK.th, c = Math.cos(th), s = Math.sin(th), wx = a.dx * c + a.dy * s, wz = -a.dx * s + a.dy * c; return Math.atan2(wx, wz); }
  function lockOn(yaw) { if (!SET.lock || !aimS || !(aimS.drag || aimS.key) || POINT[skId(aimS.i)]) return null; const a = AIM[skId(aimS.i)]; if (!a || a[0] === 'self') return null; let best = null, bd = .45;
    for (const o of units) { if (!enemy(o, 'b') || !hittable(o) || o.kind === 'nexus') continue; const d = dist(P, o); if (d > Math.min(a[1], 30) + 4) continue; const df = Math.abs(((Math.atan2(o.x - P.x, o.z - P.z) - yaw) + Math.PI * 3) % (Math.PI * 2) - Math.PI); if (df < bd) { bd = df; best = o; } } return best; }
  function moveAim(x, y, pid) { const a = aimS; if (!a || a.key || (a.pid !== undefined && pid !== undefined && pid !== a.pid)) return; a.dx = (x - a.cx) / SET.sens; a.dy = (y - a.cy) / SET.sens; const l = Math.hypot(a.dx, a.dy); if (l > 1) { a.dx /= l; a.dy /= l; } if (l > .15) a.drag = true;
    const c = hud.querySelector('[data-cx]').getBoundingClientRect(); a.cancel = x > c.left - 8 && x < c.right + 8 && y > c.top - 8 && y < c.bottom + 8; hud.querySelector('[data-cx]').classList.toggle('hot', a.cancel); }
  function endAim(cancel) { const a = aimS; if (!a) return; aimS = null; let yaw = aimYawFinal(a); dropInd(); if (hud) { hud.querySelectorAll('.aiming').forEach(b => b.classList.remove('aiming')); const cx = hud.querySelector('[data-cx]'); cx.style.display = 'none'; cx.classList.remove('hot'); }
    if (cancel || a.cancel) { A.popText(P.x, P.y + 5.4, P.z, 'ยกเลิก', '#ff9a8a'); return; }
    const tap = a.key ? performance.now() - a.t0 < 200 : !a.drag; if (tap) { if (SET.mode === 'manual') cast(a.i, P.yaw); else cast(a.i); } else cast(a.i, yaw, lastAimDist); }
  let lastAimYaw = 0; const aimYawFinal = a => lastAimYaw;
  let MK = null;
  function updMark() { if (!P || !G.on) return; if (!MK) { const g = new THREE.Group(), m1 = matI('#ff4a3a', .95), m2 = matI('#ff4a3a', .35);
      const r1 = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.55, 40).rotateX(-Math.PI / 2), m1), r2 = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40).rotateX(-Math.PI / 2), m2), ar = new THREE.Mesh(new THREE.ConeGeometry(.42, .8, 4).rotateX(Math.PI), m1);
      ar.position.y = 4.6; [r1, r2, ar].forEach(x => { x.renderOrder = 52; x.frustumCulled = false; g.add(x); }); scene.add(g); MK = { g, m1, m2, ar }; }
    let t = null; if (P.alive && !over && SET.mark) { const r = aimS ? skR(aimS.i) : Math.max(P.range + .6, 9); t = lockOk(P, r + 4, LOCK) ? LOCK : aimS && aimS.drag ? null : aimTarget(r); }
    MK.g.visible = !!t; if (!t) return; const lk = t === LOCK, col = lk ? '#ffd66a' : '#ff4a3a'; MK.m1.color.set(col); MK.m2.color.set(col);
    const sc = Math.max(.8, (t.radius || .6) * 1.3); MK.g.position.set(t.x, (t.y || 0) + .18, t.z); MK.g.scale.setScalar(sc * (1 + .06 * Math.sin(G.T * 8))); MK.ar.position.y = ((t.bh || 4) + .9) / sc; MK.ar.rotation.y = G.T * 2; }
  function dropMark() { if (!MK) return; scene.remove(MK.g); MK.g.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); MK = null; }
  function updAim() { try { updMark(); } catch (e) { } if (!aimS || !ind) return; let yaw = aimYaw(); const t = lockOn(yaw); if (t) yaw = Math.atan2(t.x - P.x, t.z - P.z); lastAimYaw = yaw;
    ind.g.position.set(P.x, Math.max(P.y, A.waterY !== undefined ? A.waterY : -9) + .25, P.z); ind.g.rotation.y = yaw;
    const dd = aimDist(yaw); lastAimDist = dd; if (dd !== undefined) { const r = ind.a[1]; if (ind.tip) ind.tip.position.z = dd; if (ind.stem) ind.stem.scale.z = dd / r; if (ind.lineM) ind.lineM.scale.z = dd / r; } ind.fill.color.set(aimS.cancel ? '#ff5a4a' : '#7fd0ff'); ind.lock.visible = !!t; if (t) ind.lock.position.set(t.x, t.y + .2, t.z);
    if (!canStartQuiet(aimS.i)) endAim(true); }
  const canStartQuiet = i => P && P.alive && !over && !locked() && P.stunEnd <= G.T;
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (G.on) moveAim(e.clientX, e.clientY, e.pointerId); });
  { const cv = A.overlay && A.overlay.renderer && A.overlay.renderer.domElement; let td = null;
    if (cv) { cv.addEventListener('pointerdown', e => { td = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; });
      cv.addEventListener('pointerup', e => { const d = td; td = null; if (!d || d.id !== e.pointerId || !G.on || !P || !SET.tapLock || aimS) return; if (performance.now() - d.t > 300 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
        const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rayC.setFromCamera(ndc, A.camera); let best = null, bd = 1e9;
        for (const o of units) { if (!enemy(o, P.team) || !o.alive || !hittable(o) || (o.kind === 'hero' && !visible(o))) continue; const c = V3(o.x, (o.y || 0) + (o.bh || 3) * .5, o.z), dd = rayC.ray.distanceToPoint(c), lim = Math.max(1.6, (o.radius || .6) * 1.6) + (o.kind === 'hero' ? .8 : 0); if (dd < lim && dd < bd) { bd = dd; best = o; } }
        if (best) { LOCK = best; A.popText(best.x, (best.y || 0) + (best.bh || 4) + 1.2, best.z, 'ล็อกเป้า', '#ffd66a'); } else if (LOCK) { LOCK = null; A.popText(P.x, P.y + 5.4, P.z, 'ยกเลิกล็อกเป้า', '#bfe6ff'); } }); } }
  addEventListener('pointerup', e => { if (G.on && aimS && !aimS.key && (aimS.pid === undefined || aimS.pid === e.pointerId)) endAim(false); });
  addEventListener('pointercancel', e => { if (G.on && aimS && !aimS.key && aimS.pid === e.pointerId) endAim(true); });
  addEventListener('contextmenu', e => { if (G.on && aimS) { e.preventDefault(); endAim(true); } });
  addEventListener('keyup', e => { if (!G.on || !aimS || !aimS.key) return; if (e.code === ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'][aimS.i]) endAim(false); });
  function openSettings() { const ov = document.createElement('div'); ov.className = 'gov'; ov.innerHTML = `<div class="gcard"><h2>ตั้งค่า</h2><div class="gopt">
    <b>วิธีใช้สกิล</b>${[['mix', 'แตะ = เล็งศัตรูใกล้สุดอัตโนมัติ · ลาก = เล็งเอง'], ['manual', 'เล็งเองทุกครั้ง (แตะเฉย ๆ = ใช้ไปทางที่ฮีโร่หัน)'], ['auto', 'อัตโนมัติอย่างเดียว (ปิดการลาก)']].map(([v, t]) => `<label><input type="radio" name="gm" value="${v}" ${SET.mode === v ? 'checked' : ''}> ${t}</label>`).join('')}
    <b>เลือกเป้าอัตโนมัติจาก</b>${[['hero', 'ฮีโร่ก่อน'], ['near', 'ใกล้สุด'], ['low', 'เลือดน้อยสุด']].map(([v, t]) => `<label><input type="radio" name="gp" value="${v}" ${(SET.pri || 'hero') === v ? 'checked' : ''}> ${t}</label>`).join('')}
    <b>ตัวเลือกเพิ่ม</b><label><input type="checkbox" data-o="mark" ${SET.mark ? 'checked' : ''}> แสดงวงแดงใต้เป้าอัตโนมัติ</label><label><input type="checkbox" data-o="tapLock" ${SET.tapLock ? 'checked' : ''}> แตะศัตรูบนจอเพื่อล็อกเป้า (แตะพื้นว่าง = ยกเลิก)</label><label><input type="checkbox" data-o="lock" ${SET.lock ? 'checked' : ''}> ล็อกเป้าศัตรูที่ใกล้เส้นเล็งตอนลาก</label><label><input type="checkbox" data-o="ring" ${SET.ring ? 'checked' : ''}> แสดงวงระยะสกิลรอบตัวตอนเล็ง</label>
    <label>ความไวการลาก <input type="range" min="40" max="120" step="1" value="${SET.sens}" data-o="sens"></label>
    <b>บนคอม</b><p style="margin:0;color:#aab6d6;font-size:13px">กด 1 · 2 · 3 แล้วปล่อยเร็ว = ใช้อัตโนมัติ · กดค้างแล้วชี้เมาส์ = เล็งตามเมาส์ ปล่อยปุ่มเพื่อใช้ · คลิกขวาระหว่างเล็ง = ยกเลิก</p>${A.wx ? `<b>สภาพอากาศ</b>${[['sun', 'แดด'], ['drizzle', 'ฝนปรอย'], ['rain', 'ฝนหนัก']].map(([v, t]) => `<label><input type="radio" name="gwx" value="${v}" ${A.wx.get() === v ? 'checked' : ''}> ${t}</label>`).join('')}<label><input type="checkbox" data-wxs ${A.wx.snd() ? 'checked' : ''}> เสียงฝน</label>` : ''}</div>
    ${A.settings && A.settings.vols ? '<b>เสียง</b>' + [['m', 'เพลงล็อบบี้'], ['s', 'เสียงเอฟเฟกต์'], ['v', 'เสียงร้องฮีโร่'], ['a', 'เสียงบรรยากาศ']].map(([k, t]) => `<label>${t} <input type="range" min="0" max="100" step="1" value="${A.settings.vols[k]}" data-vk="${k}"></label>`).join('') : ''}
    <p></p><button class="ggo" data-close>เสร็จ</button></div>`; hud.appendChild(ov);
    ov.addEventListener('change', e => { const t = e.target; if (t.name === 'gwx') { A.wx.set(t.value); return; } if (t.hasAttribute('data-wxs')) { A.wx.setSnd(t.checked); return; } if (t.name === 'gm') SET.mode = t.value; else if (t.name === 'gp') SET.pri = t.value; else if (t.dataset.o === 'sens') SET.sens = +t.value; else if (t.dataset.o) SET[t.dataset.o] = t.checked; saveSet(); });
    ov.addEventListener('input', e => { if (e.target.dataset.o === 'sens') { SET.sens = +e.target.value; saveSet(); } if (e.target.dataset.vk) { A.settings.setVol(e.target.dataset.vk, +e.target.value); SFX.applyVol(); } });
    ov.querySelector('[data-close]').onclick = () => ov.remove(); }
  /* ---------- HUD ---------- */
  function buildHud() { hud = document.createElement('div'); hud.className = 'gh';
    const h = HD(); hud.innerHTML = `<div class="gtop"><span>เวลา <b data-t>0:00</b></span><span class="gsc"><b style="color:#7fc0ff" data-sb>0</b> : <b style="color:#ff8a7a" data-sr>0</b></span><span>ป้อมศัตรูเหลือ <b data-tw>9</b></span><span>ฆ่าครีป <b data-k>0</b></span></div>
      <button class="gexit pe" data-exit>ออกจากเกม</button><button class="gset pe" data-set>ตั้งค่า</button><div class="gcx" data-cx>ยกเลิก</div><div class="gmsg" data-msg></div>
      <div class="gsk pe">${[0, 1, 2, 3, 4].map(i => { const p = [[118, 6], [86, 78], [16, 116], [170, 90], [108, 160]][i]; return `<button class="gbtn s" data-sk="${i}" title="${h.sk[i + 1][1]}" style="right:${p[0]}px;bottom:${p[1]}px">${icon(h.sk[i + 1][4] || h.kit + (i + 1))}<span class="cd"></span><span class="cn"></span><span class="kh">${i + 1}</span></button>`; }).join('')}
      <button class="gbtn grc" data-rc title="วาปกลับฐาน" style="right:196px;bottom:0">${icon('recall')}<span class="cd"></span><span class="kh">B</span></button><button class="gbtn gsp" data-spl title="${SPD[mySpell].n}" style="right:262px;bottom:0">${icon(mySpell)}<span class="cd"></span><span class="cn"></span><span class="kh">F</span></button><button class="gbtn atk" data-atk title="ตี">${icon('atk:' + h.kit)}<span class="kh">Space</span></button></div>
      <div class="gbuf" data-buf></div><div class="gpas pe" data-pas title="${h.sk[0][1]} · ${h.sk[0][3]}">${icon(PICON[h.kit] || 'tank2')}<svg class="gxp" viewBox="0 0 52 52"><circle class="bg" cx="26" cy="26" r="23.5"/><circle class="fg" data-xp cx="26" cy="26" r="23.5" stroke-dasharray="147.7" stroke-dashoffset="147.7"/></svg><b class="glv" data-lv>1</b><span class="pv"></span></div>
      <canvas class="gmm pe" data-mm></canvas><div class="glvup" data-lvup></div><div class="gmk" data-mk></div><div class="gdim" data-dim></div><div class="gdim2" data-dim2></div><div class="grsp" data-rsp><small>เกิดใหม่ใน</small><b data-rspn></b></div>`;
    document.body.appendChild(hud); socHud();
    hud.querySelector('[data-exit]').addEventListener('click', () => stop(true));
    hud.querySelector('[data-set]').addEventListener('click', openSettings);
    hud.querySelectorAll('[data-sk]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); const r = b.getBoundingClientRect(); startAim(+b.dataset.sk, { pid: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }); }));
    hud.querySelector('[data-rc]').addEventListener('pointerdown', e => { e.preventDefault(); startRecall(); });
    hud.querySelector('[data-spl]').addEventListener('pointerdown', e => { e.preventDefault(); useSpell(); });
    hud.querySelector('[data-pas]').addEventListener('click', () => msg(h.sk[0][1] + ' · ' + h.sk[0][3], '#ffe6a0', 3));
    const ab = hud.querySelector('[data-atk]'); ab.addEventListener('pointerdown', e => { e.preventDefault(); atkHeld = true; ab.setPointerCapture(e.pointerId); }); const up = () => { atkHeld = false; }; ab.addEventListener('pointerup', up); ab.addEventListener('pointercancel', up); }
  /* ---------- social: emotes, team signals / pings, multikill banners ---------- */
  const EMOS = ['😎', '👍', '😂', '😭', '😡', 'GG'], SIGS = [['โจมตี!', '#ff5a4a'], ['ถอย!', '#f2b632'], ['รวมตัว!', '#4aa8ff'], ['ระวังป่า!', '#3fcf6a']];
  const MKN = ['', '', 'DOUBLE KILL', 'TRIPLE KILL', 'QUADRA KILL', 'PENTA KILL'], sv3 = new THREE.Vector3();
  let FLT = [], PINGS = [], emoT = 0, pingT = 0, mkTO = 0;
  function socHud() { const w = document.createElement('div'); w.className = 'gsoc pe';
    w.innerHTML = `<button class="gsb" data-emo aria-label="อีโมต">☺</button><button class="gsb" data-sig aria-label="สัญญาณทีม">⚑</button><div class="gsm" data-emom>${EMOS.map((e, i) => `<button data-e="${i}">${e}</button>`).join('')}</div><div class="gsm gsl" data-sigm>${SIGS.map(([t, c], i) => `<button data-s="${i}"><i style="background:${c}"></i>${t}</button>`).join('')}</div>`;
    hud.appendChild(w); const em = w.querySelector('[data-emom]'), sm = w.querySelector('[data-sigm]');
    w.addEventListener('pointerdown', e => e.stopPropagation());
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.hasAttribute('data-emo')) { sm.classList.remove('on'); em.classList.toggle('on'); }
      else if (b.hasAttribute('data-sig')) { em.classList.remove('on'); sm.classList.toggle('on'); }
      else if (b.dataset.e !== undefined) { em.classList.remove('on'); sendEmote(+b.dataset.e); }
      else if (b.dataset.s !== undefined) { sm.classList.remove('on'); if (P) sendPing(+b.dataset.s, P.x, P.z); } }); }
  function sendEmote(i) { if (!P || G.T < emoT) return; emoT = G.T + 1.5; showEmote(P, i);
    if (NC()) G.net.api.send({ t: 'em', e: i }); else bc({ t: 'em', u: P.id, e: i }); }
  function showEmote(u, i) { if (!u || !hud || EMOS[i] === undefined) return; FLT = FLT.filter(f => { if (f.u === u) { f.el.remove(); return false; } return true; });
    const el = document.createElement('div'); el.className = 'gemo' + (i === 5 ? ' txt' : ''); el.textContent = EMOS[i]; el.style.opacity = 0; hud.appendChild(el); FLT.push({ u, el, t0: G.T }); SFX.play('emote', u, .8); }
  function sendPing(s, x, z) { if (!P || G.T < pingT || !SIGS[s]) return; pingT = G.T + 1; showPing(s, x, z, P);
    if (NC()) G.net.api.send({ t: 'pg', s, x: r1(x), z: r1(z) }); else { fwdPing(s, x, z, P, null); botsHear(s, x, z, P); } }
  function fwdPing(s, x, z, from, skip) { if (!G.net || !G.net.host) return; for (const b of bots) if (b.remote && b.team === from.team && b.pid !== skip) G.net.api.send(b.pid, { t: 'pg', s, x: r1(x), z: r1(z), u: from.id }); }
  function showPing(s, x, z, from) { const sg = SIGS[s]; if (!sg || !hud || !isFinite(x) || !isFinite(z)) return; const y = A.gy(x, z);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.1, 40), matI(sg[1], .9)); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + .35, z); ring.renderOrder = 6; scene.add(ring);
    const el = document.createElement('div'); el.className = 'gpin'; el.style.setProperty('--c', sg[1]); el.textContent = sg[0] + (from && from !== P && from.name ? ' · ' + from.name : ''); el.style.opacity = 0; hud.appendChild(el);
    PINGS.push({ x, z, y, s, ring, el, t0: G.T }); if (PINGS.length > 6) dropPing(PINGS.shift()); SFX.play('ping', null, .9); if (from && from !== P) msg((from.name || 'เพื่อน') + ': ' + sg[0], sg[1], 1.8); }
  function dropPing(q) { scene.remove(q.ring); q.ring.geometry.dispose(); q.ring.material.dispose(); q.el.remove(); }
  function updSoc() { const c = A.camera, cv = A.overlay && A.overlay.renderer && A.overlay.renderer.domElement; if (!c || !cv || !P) return; const r = cv.getBoundingClientRect();
    const scr = (x, y, z) => { sv3.set(x, y, z).project(c); return sv3.z > 1 || Math.abs(sv3.x) > 1.3 || Math.abs(sv3.y) > 1.3 ? null : [r.left + (sv3.x * .5 + .5) * r.width, r.top + (-sv3.y * .5 + .5) * r.height]; };
    FLT = FLT.filter(f => { const k = G.T - f.t0; if (k > 2.2) { f.el.remove(); return false; } const u = f.u, p = u.alive === false ? null : scr(u.x, (u.y || 0) + (u.bh || 4) + 1.4 + Math.min(.5, k * 1.5), u.z);
      if (!p || (u.team !== P.team && !visible(u))) { f.el.style.opacity = 0; return true; } f.el.style.opacity = k > 1.8 ? ((2.2 - k) / .4).toFixed(2) : 1; f.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%) scale(${k < .15 ? (.6 + k / .15 * .4).toFixed(2) : 1})`; return true; });
    PINGS = PINGS.filter(q => { const k = G.T - q.t0; if (k > 4) { dropPing(q); return false; } const fade = k > 3.4 ? (4 - k) / .6 : 1, ph = (k * 2.2) % 1; q.ring.scale.setScalar(1 + ph * 1.3); q.ring.material.opacity = .9 * (1 - ph) * fade;
      const p = scr(q.x, q.y + 4.2, q.z); if (!p) { q.el.style.opacity = 0; return true; } q.el.style.opacity = fade.toFixed(2); q.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`; return true; }); }
  function mmPings(g, P2, dpr) { mmOrders(g, P2, dpr); for (const q of PINGS) { const [a, b] = P2(q.x, q.z), ph = ((G.T - q.t0) * 2.2) % 1; g.beginPath(); g.arc(a, b, (3 + ph * 9) * dpr, 0, 7); g.globalAlpha = 1 - ph; g.lineWidth = 2.2 * dpr; g.strokeStyle = SIGS[q.s][1]; g.stroke(); g.globalAlpha = 1; g.beginPath(); g.arc(a, b, 2.4 * dpr, 0, 7); g.fillStyle = SIGS[q.s][1]; g.fill(); } }
  function multiKill(k) { if (!k || k.kind !== 'hero') return; k.mkN = G.T - (k.mkT === undefined ? -99 : k.mkT) < 10 ? (k.mkN || 1) + 1 : 1; k.mkT = G.T; if (k.mkN < 2 || !hud) return;
    const n = Math.min(5, k.mkN), el = hud.querySelector('[data-mk]'); if (!el) return; const ours = P && k.team === P.team;
    el.innerHTML = `<span class="hi" style="background:${k.team === 'b' ? '#2f6fd0' : '#c8433a'}">${icon(PICON[k.kit] || 'tank2')}</span><div><b>${MKN[n]}</b><small>${escH(k.name || '')} ฆ่าต่อเนื่อง ${k.mkN} ตัว</small></div>`;
    el.className = 'gmk' + (ours ? '' : ' foe'); void el.offsetWidth; el.classList.add('on'); clearTimeout(mkTO); mkTO = setTimeout(() => el.classList.remove('on'), 2600);
    setTimeout(() => SFX.play('multi', null, k === P ? 1 : ours ? .8 : .6, n / 2), 250); }
  /* ---------- death recap: who killed you and with what (last 10 s of damage) ---------- */
  const JGN = { dragon: 'มังกร', golem: DMK ? 'โกเลม' : 'ยักษ์หิน', blue: 'ภูตน้ำเงิน', red: 'ภูตแดง', small: 'สไลม์', frog: 'กบ', crab: 'ปู' };
  function dmgLabel(src, o) { if (o.lbl) return o.lbl; if (!src) return 'พื้นที่ฐานศัตรู'; if (src.kind === 'tower') return 'ยิงป้อม'; if (src.kind === 'nexus') return 'คริสตัลหลัก'; if (src.kind === 'minion') return 'ครีป';
    if (src.kind === 'jungle') return JGN[src.sub] || 'มอนป่า'; if (o.ba) return 'ตีปกติ';
    const hd = src === P ? HD() : A.HD[src.hi], i = G.T - (src.lastSkT === undefined ? -99 : src.lastSkT) < 4.5 ? src.lastSkI : -1, sk = hd && i >= 0 ? hd.sk[i + 1] : null;
    return sk ? sk[1] + ' (' + (sk[0] === 'อัลติ' ? 'อัลติ' : 'สกิล ' + sk[0]) + ')' : hd ? hd.sk[0][1] + ' (ติดตัว)' : 'สกิล'; }
  function logDmg(src, dst, v, type, o) { const L = dst.dlog || (dst.dlog = []); L.push({ t: G.T, s: src, lb: dmgLabel(src, o), ty: type, v }); if (L.length > 90 || L[0].t < G.T - 12) dst.dlog = L.filter(e => e.t >= G.T - 12).slice(-80); }
  function recapOf(u, kb) { const L = (u.dlog || []).filter(e => e.t >= G.T - 10), rows = new Map(), split = { phy: 0, mag: 0, true: 0 }, as = new Set(); let tot = 0;
    for (const e of L) { const s_ = e.s, who = s_ ? (s_.kind === 'hero' ? s_.name : s_.kind === 'tower' ? 'ป้อมศัตรู' : s_.kind === 'minion' ? 'ครีปศัตรู' : s_.kind === 'jungle' ? 'มอนป่า' : 'คริสตัลหลัก') : 'ฐานศัตรู', key = who + '|' + e.lb;
      const r = rows.get(key) || { who, lb: e.lb, ty: e.ty, v: 0, n: 0, kit: s_ && s_.kind === 'hero' ? s_.kit : s_ ? s_.kind : 'x', team: s_ ? s_.team : '' }; r.v += e.v; r.n++; rows.set(key, r); tot += e.v; split[e.ty in split ? e.ty : 'phy'] += e.v;
      if (s_ && s_.kind === 'hero' && s_ !== kb && s_.team !== u.team) as.add(s_.name); }
    const list = [...rows.values()].sort((a, b) => b.v - a.v).slice(0, 5).map(r => [r.who, r.lb + (r.lb === 'ตีปกติ' && r.n > 1 ? ' ×' + r.n : ''), r.ty, Math.round(r.v), r.kit, r.team]);
    return { k: kb ? { n: kb.name, kit: kb.kit, lv: kb.lv || 1, tm: kb.team } : null, as: [...as].slice(0, 3), tot: Math.round(tot), sp: [Math.round(split.phy), Math.round(split.mag), Math.round(split.true)], rows: list }; }
  const RCPC = { phy: '#f0d9a8', mag: '#b07cff', true: '#ffffff' };
  function showRecap(r, rt) { if (!hud || !r) return; hideRecap(); const tot = Math.max(1, r.tot), pc = v => Math.round(v / tot * 100), mx = Math.max(1, ...r.rows.map(x => x[3]));
    const ic = (kit, tm) => `<span class="ic" style="background:${tm === 'b' ? '#2f6fd0' : tm === 'r' ? '#c8433a' : '#666'}">${PICON[kit] ? icon(PICON[kit]) : ''}</span>`;
    const top = r.sp.indexOf(Math.max(...r.sp)), tip = !r.tot ? '' : top === 1 ? 'คำแนะนำ: โดนเวทเยอะ ลองซื้อ ผ้าคลุมกันเวท หรือ หมวกศักดิ์สิทธิ์' : top === 0 ? 'คำแนะนำ: โดนกายภาพเยอะ ลองซื้อ เสื้อหนัง หรือ เกราะหนาม' : 'คำแนะนำ: โดนดาเมจจริงเยอะ เพิ่มเลือดด้วย อัญมณีชีวิต หรือ หัวใจยักษ์';
    const el = document.createElement('div'); el.className = 'grcp pe'; el.setAttribute('data-rcp', '');
    el.innerHTML = `<div class="kh">${r.k ? `<span class="hi" style="background:${r.k.tm === 'b' ? '#2f6fd0' : '#c8433a'}">${icon(PICON[r.k.kit] || 'tank2')}</span>` : ''}<div><div class="kl">ถูกกำจัดโดย</div><div class="kn">${escH(r.k ? r.k.n : 'ป้อม / ครีป / มอนป่า')}${r.k ? `<em>Lv ${r.k.lv}</em>` : ''}</div>${r.as.length ? `<div class="ka">ช่วยฆ่า: ${r.as.map(escH).join(', ')}</div>` : ''}</div></div>
      <div class="tt"><span>ดาเมจที่โดนใน 10 วิสุดท้าย</span><b>${r.tot.toLocaleString('en-US')}</b></div>
      <div class="sp"><i style="width:${pc(r.sp[0])}%;background:${RCPC.phy}"></i><i style="width:${pc(r.sp[1])}%;background:${RCPC.mag}"></i><i style="width:${pc(r.sp[2])}%;background:${RCPC.true}"></i></div>
      <div class="lg"><span style="color:${RCPC.phy}">■ กายภาพ ${pc(r.sp[0])}%</span><span style="color:${RCPC.mag}">■ เวท ${pc(r.sp[1])}%</span><span>■ ดาเมจจริง ${pc(r.sp[2])}%</span></div>
      ${r.rows.map(x => `<div class="rw">${ic(x[4], x[5])}<div class="t"><div>${escH(x[1])}</div><small>${escH(x[0])}</small></div><div class="v"><b style="color:${RCPC[x[2]] || '#fff'}">${x[3].toLocaleString('en-US')}</b><div class="bar"><i style="width:${Math.round(x[3] / mx * 100)}%;background:${RCPC[x[2]] || '#fff'}"></i></div></div></div>`).join('')}
      ${tip ? `<div class="tip">${tip}</div>` : ''}`;
    hud.appendChild(el); el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', () => el.remove());
    deadLook(true); hud.querySelector('[data-dim2]').classList.add('on'); const sp = hud.querySelector('[data-rsp]'); sp.classList.add('on'); if (P && rt) P.deadUntil = G.T + rt; }
  function deadLook(on) { const cv = A.overlay && A.overlay.renderer && A.overlay.renderer.domElement; if (!cv) return; cv.style.transition = 'filter .6s'; cv.style.filter = on ? 'grayscale(1) contrast(1.05) brightness(.92)' : ''; }
  function hideRecap() { deadLook(false); if (!hud) return; const el = hud.querySelector('[data-rcp]'); if (el) el.remove(); for (const k of ['[data-dim]', '[data-dim2]', '[data-rsp]']) { const e = hud.querySelector(k); if (e) e.classList.remove('on'); } }
  /* ---------- bots answer team signals ---------- */
  const BSAY = ['ไปแล้ว!', 'กำลังไป', 'ถอยแล้ว', 'รับทราบ', 'เลือดน้อย ขอกลับฐาน'];
  function sayU(u, k) { if (!u || !hud || !BSAY[k]) return; FLT = FLT.filter(f => { if (f.u === u) { f.el.remove(); return false; } return true; }); const el = document.createElement('div'); el.className = 'gemo say'; el.textContent = BSAY[k]; el.style.opacity = 0; hud.appendChild(el); FLT.push({ u, el, t0: G.T }); }
  function botsHear(s, x, z, from) { if (NC() || !from) return; const team = from.team, dur = [10, 6, 12, 15][s];
    const cand = bots.filter(b => !b.remote && b.team === team && b !== from && b.alive);
    let pick = []; if (s === 0 || s === 2) pick = cand.filter(b => Math.hypot(b.x - x, b.z - z) < 90).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 2);
    else pick = cand.filter(b => Math.hypot(b.x - x, b.z - z) < (s === 1 ? 26 : 40));
    let going = 0; pick.forEach((b, n) => { const low = b.hp / b.max < .35 || b.mode === 'heal' || b.recall || b.mode === 'flee', k = low ? 4 : s === 1 ? 2 : s === 3 ? 3 : n ? 1 : 0;
      if (!low) { b.order = { s, x, z, until: G.T + dur }; if (s !== 1 && s !== 3) going++; }
      after(.35 + n * .45, () => { if (!b.alive) return; if (P && P.team === b.team) sayU(b, k); botSay(b, k, low ? null : b.order); }); });
    if (s === 0 || s === 2) { const t = going ? `บอท ${going} ตัวกำลังไปที่จุด${s === 2 ? 'รวมตัว' : 'โจมตี'}` : 'บอทใกล้ ๆ ไม่ว่าง'; if (from === P) after(.4, () => msg(t, going ? '#9fd0ff' : '#ffb08a', 2)); else if (from.remote) G.net.api.send(from.pid, { t: 'bm', s: t, c: going ? '#9fd0ff' : '#ffb08a' }); } }
  function botSay(b, k, od) { if (!G.net || !G.net.host) return; const m = { t: 'bt', u: b.id, k }; if (od) Object.assign(m, { s: od.s, x: r1(od.x), z: r1(od.z), d: Math.round(od.until - G.T) }); for (const r of bots) if (r.remote && r.team === b.team) G.net.api.send(r.pid, m); }
  function mmOrders(g, P2, dpr) { g.save(); g.setLineDash([4 * dpr, 3 * dpr]); g.lineWidth = 1.6 * dpr; for (const u of units) { const od = u.order; if (u.kind !== 'hero' || !u.alive || !od || od.until < G.T || (od.s !== 0 && od.s !== 2) || !P || u.team !== P.team) continue;
      const [a, b] = P2(u.x, u.z), [c, d] = P2(od.x, od.z); g.strokeStyle = SIGS[od.s][1]; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.restore(); }
  function socClear() { hideRecap(); for (const q of PINGS) dropPing(q); PINGS = []; for (const f of FLT) f.el.remove(); FLT = []; emoT = pingT = 0; }
  let MODE = (() => { try { return localStorage.getItem('tv_mode') === '3' ? 3 : 5; } catch (e) { return 5; } })(); G.mode = 5;
  const GMUL = () => G.mode === 3 ? 1.5 : 1;
  const SKST = (() => { try { return JSON.parse(localStorage.getItem('tv_skin') || '{}') || {}; } catch (e) { return {}; } })();
  const skinOf = hi => Math.max(0, Math.min(3, SKST[hi] | 0)), setSkin = (hi, sk) => { SKST[hi] = sk; try { localStorage.setItem('tv_skin', JSON.stringify(SKST)); } catch (e) { } };
  const skinU = (u, sk) => { u.skin = sk | 0; if (u.H && A.applySkin) A.applySkin(u.H, u.skin); };
  let msgT = 0; function msg(t, c = '#fff', s = 2.2) { if (!hud) return; const m = hud.querySelector('[data-msg]'); m.textContent = t; m.style.color = c; msgT = s; }
  function updHud(dt) { if (G.trial) trialTick(); const q = s => hud.querySelector(s), t = Math.floor(G.T); q('[data-t]').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    q('[data-tw]').textContent = units.filter(u => u.kind === 'tower' && u.team === (P.team === 'r' ? 'b' : 'r') && u.alive).length; q('[data-k]').textContent = kills; q('[data-sb]').textContent = score.b; q('[data-sr]').textContent = score.r;
    const h = HD(); hud.querySelectorAll('[data-sk]').forEach(b => { const i = +b.dataset.sk, full = parseFloat(h.sk[i + 1][2]) * (1 - P.cdr), left = P.sk[i];
      b.querySelector('.cd').style.background = left > 0 ? `conic-gradient(rgba(0,0,0,.68) ${(left / full * 360).toFixed(0)}deg, transparent 0)` : 'none'; b.querySelector('.cn').textContent = left > 0 ? Math.ceil(left) : '';
      b.classList.toggle('lowmp', P.mp < A.MPCOST[h.sk[i + 1][0]]); { const lk = skLock(P, i); b.classList.toggle('lock', lk); if (lk) b.querySelector('.cn').textContent = 'Lv ' + LOCKLV[i]; } });
    { const lv = P.lv || 1, xp = lv >= LVMAX ? 1 : NC() ? (P.xpP || 0) / 100 : (P.xp || 0) / XPN(lv), e = q('[data-xp]'), l = q('[data-lv]'); if (l.textContent !== String(lv)) l.textContent = lv; e.setAttribute('stroke-dashoffset', (147.7 * (1 - Math.min(1, xp))).toFixed(1)); }
    updMM(dt); updSoc();
    { const left = NC() ? (P.spCd || 0) : P.spell ? P.spell.cd : 0, full = SPD[mySpell].cd, b = q('[data-spl]'); b.querySelector('.cd').style.background = left > 0 ? `conic-gradient(rgba(0,0,0,.7) ${(left / full * 360).toFixed(0)}deg, transparent 0)` : 'none'; b.querySelector('.cn').textContent = left > 0 ? Math.ceil(left) : ''; }
    { const pv = NC() ? (P.pv || 0) : passVal(P), k = HD().kit, el = q('[data-pas]'), t = el.querySelector('.pv'); let txt = '', glow = false;
      if (k === 'tank') { txt = pv > 0 ? Math.ceil(pv) + ' วิ' : 'พร้อม'; glow = pv <= 0; } else if (k === 'fighter') { txt = '+' + pv + '%'; glow = pv >= 15; } else if (k === 'assassin') { txt = pv ? 'หลังศัตรู' : 'อ้อมหลัง'; glow = !!pv; }
      else if (k === 'mage') { txt = 'ไหม้ ' + pv; glow = pv > 0; } else if (k === 'marksman') { txt = '●'.repeat(pv) + '○'.repeat(2 - pv) + '⚡'; glow = pv === 2; }
      else if (k === 'skwar') { txt = pv > 0 ? pv + ' วิ' : 'พร้อม'; glow = pv <= 0; } else if (k === 'skmage') { txt = 'พิษ ' + pv; glow = pv > 0; } else if (k === 'skrogue') { txt = pv ? 'หลังศัตรู' : 'อ้อมหลัง'; glow = !!pv; }
      else if (k === 'skxbow') { txt = '●'.repeat(pv) + '○'.repeat(3 - pv) + '➶'; glow = pv === 3; } else if (k === 'slime') { txt = '-20%'; glow = false; } else if (k === 'bat') { txt = 'ดูด 15%'; glow = false; } else if (k === 'dragon') { txt = pv > 0 ? pv + ' วิ' : 'โล่'; glow = pv <= 0; }
      else { txt = Math.ceil(pv) + ' วิ'; glow = pv <= 1; }
      if (t.textContent !== txt) t.textContent = txt; el.classList.toggle('glow', glow); }
    { const B = [[P.buffB, '#2f7fe0'], [P.buffR, '#d9473d'], [P.dragonEnd, '#8a5ad8']].filter(x => x[0] > G.T), el = q('[data-buf]'), h2 = B.map(([e, c]) => `<i style="background:${c}">${Math.ceil(e - G.T)}</i>`).join(''); if (el.innerHTML !== h2) el.innerHTML = h2; }
    q('[data-rc] .cd').style.background = recall ? `conic-gradient(rgba(127,208,255,.55) ${((G.T - recall.t0) / 6 * 360).toFixed(0)}deg, transparent 0)` : 'none';
    if (msgT > 0 && (msgT -= dt) <= 0) q('[data-msg]').textContent = '';
    if (!P.alive) { const n = Math.max(1, Math.ceil((P.deadUntil || G.T) - G.T)), rs = q('[data-rsp]'); if (rs.classList.contains('on')) { const b = q('[data-rspn]'); if (b.textContent !== String(n)) b.textContent = n; } else q('[data-msg]').textContent = 'เกิดใหม่ใน ' + n + ' วิ'; } else if (q('[data-rsp].on')) hideRecap(); }
  const escH = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* ---------- minimap ---------- */
  let MM = null, mmLook = null; const MMX = DMK ? 232 : 114;
  function mmInit() { const cv = hud && hud.querySelector('[data-mm]'); if (!cv) return null; const S = cv.clientWidth || 170, dpr = Math.min(2, devicePixelRatio || 1); cv.width = S * dpr; cv.height = S * dpr;
    const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const g = bg.getContext('2d'), k = cv.width / (2 * MMX), P2 = (x, z) => [(x + MMX) * k, (z + MMX) * k];
    g.fillStyle = '#25402d'; g.fillRect(0, 0, bg.width, bg.height); g.fillStyle = 'rgba(20,50,30,.55)'; [[-45, -45], [45, 45], [-60, 10], [10, -60], [60, -10], [-10, 60]].forEach(([x, z]) => { g.beginPath(); g.arc(...P2(x, z), 18 * k, 0, 7); g.fill(); });
    if (DMK && A.mapShape) { g.fillStyle = '#140d1c'; g.fillRect(0, 0, bg.width, bg.height); g.fillStyle = '#3a2c4a'; g.beginPath(); A.mapShape.forEach(([x, z], i) => { const [a, b] = P2(x, z); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.fill(); }
    else { g.strokeStyle = '#3f86b8'; g.lineCap = 'round'; g.lineWidth = 9 * k; g.beginPath(); for (let i = 0; i <= 60; i++) { const sv = -1 + 2 * i / 60, b = sv * 126, off = Math.sin(sv * Math.PI * 2.3) * 7, [x, y] = P2(b + off * .7071, b - off * .7071); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.strokeStyle = '#c4a46c'; g.lineWidth = 4.2 * k; for (const C of A.lanes) { g.beginPath(); for (let i = 0; i <= 60; i++) { const p = C.getPointAt(i / 60), [x, y] = P2(p.x, p.z); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (const [t, c] of [['b', '#2f6fd6'], ['r', '#d64a3a']]) { const [x, y] = P2(A.FOUNT[t][0], A.FOUNT[t][1]); g.fillStyle = c; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5 * dpr; g.beginPath(); g.arc(x, y, 12 * k, 0, 7); g.fill(); g.stroke(); }
    const look = e => { const r = cv.getBoundingClientRect(); mmLook = { x: ((e.clientX - r.left) / r.width) * 2 * MMX - MMX, z: ((e.clientY - r.top) / r.height) * 2 * MMX - MMX }; };
    let lp = null; const lpOff = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { cv.setPointerCapture(e.pointerId); } catch (er) { } look(e); lpOff();
      lp = { x: e.clientX, y: e.clientY, t: setTimeout(() => { const at = mmLook; lp = null; if (at) { sendPing(2, at.x, at.z); mmLook = null; } }, 550) }; });
    cv.addEventListener('pointermove', e => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 9) lpOff(); if (mmLook) look(e); }); const up = () => { lpOff(); mmLook = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    return { cv, ctx: cv.getContext('2d'), bg, k, P2, dpr, t: 0 }; }
  function updMM(dt) { if (!MM) MM = mmInit(); if (!MM || (MM.t -= dt) > 0) return; MM.t = .1; const { ctx: g, bg, k, P2, dpr } = MM, me = P.team;
    g.drawImage(bg, 0, 0); const dot = (x, z, r, c, st) => { const [a, b] = P2(x, z); g.beginPath(); g.arc(a, b, r * dpr, 0, 7); g.fillStyle = c; g.fill(); if (st) { g.lineWidth = 1.3 * dpr; g.strokeStyle = st; g.stroke(); } };
    for (const u of units) { if (!u.alive) continue; const mine = u.team === me;
      if (u.kind === 'minion') dot(u.x, u.z, 1.4, mine ? '#9fd0ff' : '#ff9a8a');
      else if (u.kind === 'tower' || u.kind === 'nexus') { const [a, b] = P2(u.x, u.z), s = (u.kind === 'nexus' ? 5 : 3.6) * dpr; g.fillStyle = (u.team === 'b') ? '#5aa8ff' : '#ff6a5a'; g.fillRect(a - s, b - s, s * 2, s * 2); g.lineWidth = 1 * dpr; g.strokeStyle = '#fff'; g.strokeRect(a - s, b - s, s * 2, s * 2); }
      else if (u.kind === 'jungle' && (u.sub === 'dragon' || u.sub === 'golem')) dot(u.x, u.z, 4, u.sub === 'dragon' ? '#ff9a4a' : '#b58aff', '#fff'); }
    for (const u of units) { if (u.kind !== 'hero' || !u.alive || u === P) continue; if (u.team !== me && !visible(u)) continue; dot(u.x, u.z, 3.6, u.team === 'b' ? '#4a8ee0' : '#e05a4a', '#fff'); }
    if (P.alive) { const [a, b] = P2(P.x, P.z); g.save(); g.translate(a, b); g.rotate(-(P.yaw || 0) + Math.PI); g.beginPath(); g.moveTo(0, -6 * dpr); g.lineTo(4.5 * dpr, 4 * dpr); g.lineTo(-4.5 * dpr, 4 * dpr); g.closePath(); g.fillStyle = '#ffd66a'; g.fill(); g.lineWidth = 1.4 * dpr; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
    mmPings(g, P2, dpr);
    const c = A.camera, f = mmLook || P, dd = c ? Math.hypot(c.position.x - f.x, c.position.y - (f.y || 0), c.position.z - f.z) : 70, hw = dd * .62, hh = dd * .36, [a, b] = P2(f.x - hw, f.z - hh * 1.15);
    g.lineWidth = 1.4 * dpr; g.strokeStyle = 'rgba(255,255,255,.85)'; g.strokeRect(a, b, hw * 2 * k, hh * 2 * k); }
  /* ---------- end-of-match summary ---------- */
  function heroRows(extra) { const ex = new Map((extra || []).map(r => [r[0], r])); return units.filter(u => u.kind === 'hero').map(u => { const e = ex.get(u.id), st = e ? { k: e[2], d: e[3], a: e[4], gold: e[5], dmg: e[6] } : u.st || { k: 0, d: 0, a: 0, gold: 0, dmg: 0 };
      const hi = u === P ? G.heroIdx : (u.hi !== undefined ? u.hi : 0), hd = A.HD[hi] || A.HD[0]; return { u, team: u.team, lv: e ? e[1] : u.lv || 1, nm: u.name || hd.n, hn: hd.n, kit: hd.kit, col: hd.c, st, score: st.k * 3 + st.a * 1.5 - st.d + st.dmg / 3000 }; }); }
  G._end = (w, x) => endGame(w, x);
  function endStats() { return units.filter(u => u.kind === 'hero').map(u => { const t = u.st || {}; return [u.id, u.lv || 1, t.k || 0, t.d || 0, t.a || 0, Math.round(t.gold || 0), Math.round(t.dmg || 0)]; }); }
  function endGame(win, extra) { over = true; SFX.ambient(false); mmLook = null; SFX.play(win ? 'win' : 'lose'); const rows = heroRows(extra), me = P ? P.team : 'b', tm = hud.querySelector('[data-t]').textContent;
    const tw = t => units.filter(u => u.kind === 'tower' && u.team !== t && !u.alive).length, mx = Math.max(1, ...rows.map(r => r.st.dmg));
    const tbl = t => { const rs = rows.filter(r => r.team === t).sort((a, b) => b.score - a.score), mvp = rs[0];
      return `<table class="${t === 'b' ? 'tb' : 'tr'}"><tr><th>Lv</th><th>${t === me ? 'ทีมเรา' : 'ทีมศัตรู'}</th><th>ฆ่า/ตาย/ช่วย</th><th>ทอง</th><th>ดาเมจใส่ฮีโร่</th></tr>${rs.map(r => `<tr class="${r.u === P ? 'me' : ''}"><td>${r.lv}</td><td class="n"><span class="hi" style="background:${r.col || '#555'}">${icon(PICON[r.kit] || 'tank2')}</span>${escH(r.nm)}${r.nm !== r.hn ? ` <small style="color:#9fb0d6">${escH(r.hn)}</small>` : ''}${r === mvp && (r.st.k + r.st.a) > 0 ? '<span class="mvp">MVP</span>' : ''}</td><td>${r.st.k}/${r.st.d}/${r.st.a}</td><td>${Math.round(r.st.gold).toLocaleString()}</td><td><span class="dm" style="width:${Math.round(r.st.dmg / mx * 60)}px"></span>${(r.st.dmg / 1000).toFixed(1)}k</td></tr>`).join('')}</table>`; };
    const ov = document.createElement('div'); ov.className = 'gend'; const other = me === 'b' ? 'r' : 'b';
    ov.innerHTML = `<div class="ban${win ? '' : ' l'}">${win ? 'VICTORY' : 'DEFEAT'}</div><div class="sub">${win ? 'ทีมเราชนะ' : 'ทีมเราแพ้'} · ${tm} · ฆ่า ${score[me]} : ${score[other]} · ทำลายป้อม ${tw(me)} : ${tw(other)}</div>
      <div class="tbls">${tbl(me)}${tbl(other)}</div><div class="btns">${G.net ? '' : '<button class="g" data-again>เล่นอีกครั้ง</button>'}<button data-out>กลับเมนู</button></div>`;
    hud.appendChild(ov); if (ov.querySelector('[data-again]')) ov.querySelector('[data-again]').onclick = () => { const i = G.heroIdx; stop(false); start(i); }; ov.querySelector('[data-out]').onclick = () => stop(true); }

  /* ---------- bots: 5v5, lanes, 3 difficulty levels ---------- */
  const DIFF = { easy: { n: 'ง่าย', think: .65, err: 2.6, lead: 0, dmg: .8, hp: .9, ret: .16, sk: .35, react: .9, aggro: .45, respect: .55, kite: 0, gold: .75, cdK: 1.35, lh: 0 },
    normal: { n: 'ปกติ', think: .35, err: 1.1, lead: .5, dmg: 1, hp: 1, ret: .28, sk: .7, react: .45, aggro: .75, respect: .9, kite: .35, gold: 1, cdK: 1, lh: .6 },
    hard: { n: 'ยาก', think: .18, err: .3, lead: 1, dmg: 1.12, hp: 1.08, ret: .34, sk: 1, react: .15, aggro: 1, respect: 1, kite: 1, gold: 1.3, cdK: .9, lh: 1 } };
  const BOTCFG = Object.assign({ b: 'normal', r: 'normal' }, (() => { try { return JSON.parse(localStorage.getItem('tv_bots') || '{}'); } catch (e) { return {}; } })());
  let bots = [], score = { b: 0, r: 0 }, RUNCFG = BOTCFG;
  const ROLE_LANE = { tank: 0, fighter: 0, mage: 1, marksman: 2, support: 2, assassin: -1 }; for (const k in ARCH) if (!(k in ROLE_LANE)) ROLE_LANE[k] = ROLE_LANE[ARCH[k]];
  const LS = A.lanes.map(C => { const n = 240, pts = []; for (let i = 0; i <= n; i++) { const p = C.getPointAt(i / n); pts.push([p.x, p.z]); } return { pts, n, len: C.getLength() }; });
  function laneU(li, x, z) { const L = LS[li]; let bi = 0, bd = 1e9; for (let i = 0; i <= L.n; i++) { const d = (L.pts[i][0] - x) ** 2 + (L.pts[i][1] - z) ** 2; if (d < bd) { bd = d; bi = i; } } return { u: bi / L.n, d: Math.sqrt(bd) }; }
  function lanePt(li, u) { const L = LS[li], f = Math.min(1, Math.max(0, u)) * L.n, i = Math.min(L.n - 1, Math.floor(f)), k = f - i, a = L.pts[i], b = L.pts[i + 1];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0], b[1] - a[1]]; }
  /* walking out of base without cutting through the nexus: blue waypoints per lane; red uses the mirror of the opposite lane */
  const WPB = [[[-97, 78]], [[-97, 76]], [[-78, 97]]];
  const wayPts = (team, li) => { if (DMK) { const p = A.lanes[li].getPointAt(team === 'b' ? .01 : .99); return [[p.x, p.z]]; } return team === 'b' ? WPB[li] : WPB[2 - li].map(([x, z]) => [-x, -z]); };
  const spawnPt = team => team === 'b' ? [A.FOUNT.b[0] + 6, A.FOUNT.b[1] - 6] : [A.FOUNT.r[0] - 6, A.FOUNT.r[1] + 6];
  const ringG = new THREE.RingGeometry(1.15, 1.45, 36), ringM = { b: new THREE.MeshBasicMaterial({ color: '#4fa3ff', transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide }), r: new THREE.MeshBasicMaterial({ color: '#ff5a4a', transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide }) };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function assignLanes(list, extra) { /* list: bots of one team; extra: lane already covered by the player */ const cnt = Array(NL).fill(0); if (extra >= 0) cnt[extra]++;
    for (const b of list) { let l = ROLE_LANE[b.kit]; if (NL === 2 && l >= 0) l = l === 2 ? 1 : 0; if (l >= 0) { b.lane = l; cnt[l]++; } else b.roam = true; }
    for (const b of list) if (b.roam) { b.lane = cnt.indexOf(Math.min(...cnt)); cnt[b.lane]++; }
    for (let li = 0; li < NL; li++) if (!cnt[li]) { const mx = cnt.indexOf(Math.max(...cnt)), b = list.find(o => o.lane === mx && !o.roam) || list.find(o => o.lane === mx); if (b) { b.lane = li; cnt[mx]--; cnt[li]++; } } }
  function makeBot(hi, team, opt = {}) { const h = A.HD[hi], b0 = BASE[h.kit], D = opt.D || DIFF[RUNCFG[team]] || DIFF.normal, H = A.makeRigHero(h.kit); H.root.visible = true; const [sx, sz] = spawnPt(team);
    const u = mkUnit({ kind: 'hero', bot: true, team, kit: h.kit, hi, name: opt.name || h.n, H, g: H.root, x: sx + rr(-3, 3), z: sz + rr(-3, 3), max: A.HPMAX(h) * D.hp, mpMax: A.MPMAX[h.kit], atk: b0.atk, ap: b0.ap, armor: b0.armor, mr: b0.mr, as: b0.as, range: b0.range, ranged: b0.ranged, speed: 9, radius: .9, bw: 96, col: team === 'b' ? '#4fa3ff' : '#e24b4a', bh: 4.5 });
    Object.assign(u, { D, mp: u.mpMax, base: { ...b0, hp: u.max, mp: u.mpMax }, yaw: team === 'b' ? Math.PI * .75 : -Math.PI * .25, sk: [0, 0, 0, 0, 0], anim: null, animEnd: 0, atkN: 0, crit: 0, cdr: 0, ls: 0, apen: 0, mpen: 0, mpenF: 0, passT: 0, tankShT: -99, gold: 300, inv: [], thinkT: R() * .5, mode: 'go', path: [], lat: rr(-1.8, 1.8), engT: -99, stuckT: 0, roamT: rr(70, 100), vx: 0, vz: 0 });
    u.ring = new THREE.Mesh(ringG, ringM[team]); u.ring.rotation.x = -Math.PI / 2; scene.add(u.ring); u.spell = { id: opt.spell || BOT_SPELL[h.kit] || 'flicker', cd: 0 }; botStats(u); return u; }
  function spawnBots(remotes = []) { bots = []; score = { b: 0, r: 0 };
    for (const p of remotes) { const b = makeBot(p.hi, p.team, { name: p.name, D: DIFF.normal, spell: SPD[p.sp] ? p.sp : 'flicker' }); Object.assign(b, { remote: true, pid: p.id, cid: p.cid || '', inp: {}, mode: 'lane', lane: ROLE_LANE[b.kit] >= 0 ? ROLE_LANE[b.kit] : 1 }); b.path = []; skinU(b, p.sk); bots.push(b); units.push(b); }
    const heroesFor = (n, used) => { const a = shuffle([...A.HD.keys()].filter(i => !used.has(i))); while (a.length < n) a.push(Math.floor(R() * A.HD.length)); return a.slice(0, Math.max(0, n)); };
    const rb = remotes.filter(p => p.team === 'b'), rr_ = remotes.filter(p => p.team === 'r');
    const NT = G.mode === 3 ? 3 : 5, allies = heroesFor(NT - 1 - rb.length, new Set([G.heroIdx, ...rb.map(p => p.hi)])).map(i => makeBot(i, 'b'));
    const foes = heroesFor(NT - rr_.length, new Set(rr_.map(p => p.hi))).map(i => makeBot(i, 'r'));
    assignLanes(allies, ROLE_LANE[KIT()] >= 0 ? (NL === 2 ? (ROLE_LANE[KIT()] === 2 ? 1 : 0) : ROLE_LANE[KIT()]) : MIDI); assignLanes(foes, -1); if (G.mode === 3) for (const b of [...allies, ...foes, ...bots]) { b.lane = MIDI; b.roam = false; }
    for (const b of [...allies, ...foes]) { skinU(b, R() < .45 ? 0 : 1 + Math.floor(R() * 3)); b.path = [...wayPts(b.team, b.lane).map(p => [...p]), lanePt(b.lane, b.team === 'b' ? .05 : .95).slice(0, 2)]; bots.push(b); units.push(b); } }
  function botStats(b) { const s = parseSt(b.inv), bs = b.base, D = b.D, hr = b.hp / b.max, mr = b.mp / b.mpMax;
    b.atk = (bs.atk + s.atk) * D.dmg; b.ap = (bs.ap + s.ap) * D.dmg; b.armor = bs.armor + s.armor; b.mr = bs.mr + s.mr; b.as = bs.as * (1 + s.as); b.crit = Math.min(1, s.crit); b.cdr = Math.min(.4, s.cdr);
    b.speed = 9 + s.spd * .015; b.ls = s.ls; b.apen = Math.min(.6, s.apen); b.mpen = Math.min(.6, s.mpen); b.mpenF = s.mpenF; b.max = bs.hp + s.hp * D.hp; b.mpMax = bs.mp + s.mp; b.hp = b.max * hr; b.mp = b.mpMax * mr; b.bigHeart = b.inv.some(i => i.n === 'หัวใจยักษ์'); syncBar(b); }
  function botShop(b) { if (b.remote) return; const nx = (SETS[b.hi] || [])[b.inv.length]; if (!nx) return; const it = ITEMS.find(x => x.n === nx); if (!it) { b.inv.push({ n: nx, st: '' }); return; }
    if (b.gold >= it.price) { b.gold -= it.price; b.inv.push(it); botStats(b); } }
  function botDie(b, src) { const kb = killer(b, src); b.dash = null; b.recall && botRecallCancel(b, true); b.mode = 'dead'; b.tgt = null; b.goal = null; const rt = respawnT(); b.deadUntil = G.T + rt; setAnim('Death_A', rt + 1, b); b.ring.visible = false;
    if (b.remote && G.net && G.net.host) try { G.net.api.send(b.pid, { t: 'rcp', r: recapOf(b, kb), rt: Math.round(rt) }); } catch (e) { } b.dlog = []; b.order = null;
    score[b.team === 'b' ? 'r' : 'b']++; if (kb && kb.bot) earn(kb, 300, b); assist(b, kb); bc({ t: 'kf', k: kb ? kb.id : 0, v: b.id, kn: kb ? kb.name : '', vn: b.name, vt: b.team }); killSnd(b, kb); killStat(b, kb);
    if (kb === P) { gold(300, b); msg('คุณกำจัด ' + b.name + '!', '#ffd66a'); } else if (b.team === 'r') { if (P.alive && dist(P, b) < 16) gold(100, b); msg((kb ? kb.name + ' (ทีมเรา) ' : 'ทีมเรา') + 'กำจัด ' + b.name, '#bfe6ff', 1.8); }
    else msg(b.name + ' (ทีมเรา) ถูก' + (kb ? ' ' + kb.name + ' ' : '') + 'กำจัด', '#ff9a8a', 1.8); }
  function botRespawn(b) { const [sx, sz] = spawnPt(b.team); b.alive = true; b.hp = b.max; b.mp = b.mpMax; b.x = sx + rr(-3, 3); b.z = sz + rr(-3, 3); b.y = A.gy(b.x, b.z); b.anim = null; b.animEnd = 0; b.stunEnd = 0; b.slowEnd = 0; b.burn = null; b.ring.visible = true; botShop(b); botGo(b); syncBar(b); }
  function botGo(b) { b.mode = 'go'; b.path = [...wayPts(b.team, b.lane).map(p => [...p]), lanePt(b.lane, b.team === 'b' ? .05 : .95).slice(0, 2)]; }
  function botRecall(b) { if (b.recall) return; bc({ t: 'rc', u: b.id }); const rc = b.recall = { t0: G.T, mc: dist(b, P) < 60 ? fx.magicCircle(() => b.recall === rc ? pos(b) : V3(500, 0, 500), { dur: 6.05, size: 7.5, col: b.team === 'b' ? '#7fd0ff' : '#ff9a7a', i: 1, ramp: true, drawIn: .9, fadeOut: .06 }) : null }; }
  function botRecallCancel(b, quiet) { const r = b.recall; if (!r) return; bc({ t: 'rcx', u: b.id }); b.recall = null; try { if (r.mc && r.mc.stop) r.mc.stop(); else if (r.mc && r.mc.end) r.mc.end(); } catch (e) { } }
  const advU = (team, u) => team === 'b' ? u : 1 - u, fromAdv = (team, a) => team === 'b' ? a : 1 - a;
  function carrot(b, gu) { const L = LS[b.lane], step = Math.max(5, b.speed * b.D.think * 1.6) / L.len, du = gu - b.u;
    if (Math.abs(du) * L.len < .8 && b.ld < 3) return null; const nu = b.u + Math.max(-step, Math.min(step, du)), p = lanePt(b.lane, nu), tl = Math.hypot(p[2], p[3]) || 1; return [p[0] - p[3] / tl * b.lat, p[1] + p[2] / tl * b.lat]; }
  function aimPt(b, t) { if (t.kind !== 'hero') return t; const D = b.D, d = dist(b, t), lead = (.35 + d / 40) * D.lead, a = R() * 6.283, e = R() * D.err;
    const x = t.x + (t.vx || 0) * lead + Math.cos(a) * e, z = t.z + (t.vz || 0) * lead + Math.sin(a) * e; return { alive: true, x, z, y: A.gy(x, z), radius: .5, max: 1, hp: 1, bh: 3, kind: 'pt' }; }
  /* skill use for the new heroes: ult 2 > ult > skill 3 > skill 2 > skill 1, each with its own conditions */
  const allyLow = (b, r = 10, k = .6) => units.some(o => o.kind === 'hero' && o.alive && o.team === b.team && o !== b && dist(o, b) < r && o.hp / o.max < k);
  const NEWBOT = {
    skwar: (b, t, d, th, hr, near, A_, fh) => (fh && hr < .45 && botCast(b, 4)) || (fh && d < 9 && (near(5) >= 2 || th < .5) && botCast(b, 2, A_())) || (fh && d > 3.5 && d < 10.5 && botCast(b, 3, A_())) || (d < 6 && botCast(b, 1)) || (d < 7 && botCast(b, 0, A_())),
    skmage: (b, t, d, th, hr, near, A_, fh) => (fh && d < 12 && (near(6) >= 2 || th < .5) && botCast(b, 4)) || (fh && d < 12 && (near(6) >= 2 || th < .45) && botCast(b, 2, A_())) || (fh && d < 9 && hr < .7 && botCast(b, 3, t)) || (fh && d < 11 && botCast(b, 1, A_())) || (d < 12 && botCast(b, 0, A_())),
    skrogue: (b, t, d, th, hr, near, A_, fh) => (fh && d < 9 && th < .6 && botCast(b, 4)) || (fh && d < 8 && th < .7 && botCast(b, 2, t)) || (d < 10.5 && botCast(b, 3, A_())) || (d < 7 && botCast(b, 0, A_())) || (fh && hr < .4 && botCast(b, 1)),
    skxbow: (b, t, d, th, hr, near, A_, fh) => (fh && d < 13 && th < .6 && botCast(b, 4)) || (d < 13 && (near(5) >= 2 || th < .5) && botCast(b, 2, A_())) || (fh && d < 13 && botCast(b, 3, A_())) || (d < 4.5 && hr < .7 && botCast(b, 1)) || (d < 15 && botCast(b, 0, A_())),
    slime: (b, t, d, th, hr, near, A_, fh) => (hr < .45 && botCast(b, 4)) || (fh && d < 5 && botCast(b, 2)) || (d < 8 && botCast(b, 0, A_())) || (d < 9 && botCast(b, 1, A_())) || (d < 5 && botCast(b, 3)),
    bat: (b, t, d, th, hr, near, A_, fh) => (fh && d < 5 && (th < .5 || hr < .4) && botCast(b, 4, t)) || (fh && d < 6 && near(7) >= 2 && botCast(b, 2)) || (d < 10 && botCast(b, 3, t)) || (fh && d < 7 && botCast(b, 1, A_())) || (d < 8 && botCast(b, 0, A_())),
    dragon: (b, t, d, th, hr, near, A_, fh) => (fh && d < 11 && (th < .5 || near(5) >= 2) && botCast(b, 4, A_())) || (d < 12 && (near(5) >= 2 || th < .5) && botCast(b, 2, A_())) || (d < 4 && botCast(b, 3)) || (d < 8 && botCast(b, 1, A_())) || (d < 6.5 && botCast(b, 0, A_())) };
  function botCast(b, i, at) { if (skLock(b, i) || b.silEnd > G.T || b.tauntEnd > G.T) return false; const h = A.HD[b.hi], meta = h.sk[i + 1], cost = A.MPCOST[meta[0]]; if (b.sk[i] > 0 || b.mp < cost || b.dash || b.stunEnd > G.T || b.castLock > G.T) return false;
    b.forceT = at || null; let r; try { r = SK[b.kit][i](b); } catch (e) { console.warn('bot skill', e); r = false; } b.forceT = null; if (r === false) return false;
    setAnim(SK_CLIP[b.kit][i], i === 0 && b.kit === 'fighter' ? 2.2 : .7, b); b.castLock = G.T + (b.remote ? .12 : b.kit === 'fighter' && i === 0 ? .1 : .5); b.mp -= cost; b.sk[i] = parseFloat(meta[2]) * (1 - b.cdr - (b.buffB > G.T ? .2 : 0)) * b.D.cdK; syncBar(b);
    if (meta[0] === 'อัลติ' && P && dist(b, P) < 34) A.popText(b.x - 1, b.y + 6.2, b.z, meta[1], b.team === 'b' ? '#9fd0ff' : '#ff9a8a');
    bc({ t: 'k', u: b.id, i, at: at ? [r1(at.x), r1(at.z)] : null, tg: at && at.id ? at.id : 0, y: Math.round(b.yaw * 1000) / 1000 }); return true; }
  /* which skill to use on an enemy hero t at distance d (fight), or on a minion wave (farm) */
  function botSkills(b, t, d, foes, farm) { const k = b.kit, hr = b.hp / b.max, th = t.hp / t.max, near = n => foes.filter(f => dist(f, b) < n).length;
    const minions = r => units.filter(o => o.kind === 'minion' && o.alive && o.team !== b.team && dist(o, t) < r).length;
    if (farm) { if (b.mp < b.mpMax * .6) return; const n3 = minions(3.5);
      if (k === 'mage' && n3 >= 3 && d < 11) botCast(b, 0, t); else if (k === 'fighter' && minions(4) >= 3 && d < 4) botCast(b, 0); else if (k === 'marksman' && n3 >= 3 && d < 12) botCast(b, 0, t); else if (k === 'tank' && n3 >= 4 && d < 8) botCast(b, 0, t); return; }
    const A_ = () => aimPt(b, t);
    if (NEWBOT[k]) { if (NEWBOT[k](b, t, d, th, hr, near, A_, t.kind === 'hero')) return; return; }
    { const fh = t.kind === 'hero'; /* skill 3 / ult 2 */
      if (k === 'tank') { if (fh && d < 7 && (near(6.5) >= 2 || th < .5) && botCast(b, 4)) return; if (fh && d > 4 && d < 10.5 && botCast(b, 3, A_())) return; }
      else if (k === 'fighter') { if (fh && d < 5 && (near(5) >= 2 || th < .55) && botCast(b, 4)) return; if (d < 11 && botCast(b, 3, A_())) return; }
      else if (k === 'assassin') { if (fh && d < 9 && th < .55 && botCast(b, 4, t)) return; if (d < 10.5 && botCast(b, 3, A_())) return; }
      else if (k === 'mage') { if (fh && d < 13 && (near(9) >= 2 || th < .5) && botCast(b, 4, A_())) return; if (d < 16 && botCast(b, 3, A_())) return; }
      else if (k === 'marksman') { if (fh && d < 13 && (th < .6 || near(6) >= 2) && botCast(b, 4, A_())) return; if (fh && d < 9 && botCast(b, 3, A_())) return; }
      else if (k === 'support') { if (fh && d < 11 && (near(6) >= 2 || hr < .5) && botCast(b, 4, A_())) return; if ((hr < .75 || units.some(o => o.kind === 'hero' && o.alive && o.team === b.team && o !== b && dist(o, b) < 10 && o.hp / o.max < .6)) && botCast(b, 3)) return; } }
    if (k === 'tank') { if (d < 9 && (th < .7 || near(8) >= 2) && botCast(b, 2, A_())) return; if (d < 8.5 && botCast(b, 0, A_())) return; if (d < 7 && (hr < .75 || near(7) >= 2)) botCast(b, 1); }
    else if (k === 'fighter') { if (d < 15 && (th < .55 || near(10) >= 2) && botCast(b, 2, A_())) return; if (d > 4 && d < 9 && botCast(b, 1, A_())) return; if (d < 4.2) botCast(b, 0); }
    else if (k === 'assassin') { if (d < 6 && th < .6 && botCast(b, 2, t)) return; if (d < 8 && botCast(b, 1, t)) return; if (d > 5 && d < 14 && b.invisUntil < G.T) botCast(b, 0); }
    else if (k === 'mage') { if (d < 12 && (th < .6 || near(12) >= 2) && botCast(b, 2, A_())) return; if (d < 11.5 && botCast(b, 0, A_())) return; if (d < 10) botCast(b, 1, A_()); }
    else if (k === 'marksman') { if (d < 28 && th < .45 && botCast(b, 2, A_())) return; if (d < 4.5 && hr < .7 && botCast(b, 1, t)) return; if (d < 12) botCast(b, 0, A_()); }
    else if (k === 'support') { if (hr < .45 && botCast(b, 2)) return; if (d < 7 && botCast(b, 0, A_())) return; if (b.hitT > G.T - 1 && hr < .8) botCast(b, 1); } }
  function botThink(b) { const D = b.D, team = b.team, foe = team === 'b' ? 'r' : 'b', hr = b.hp / b.max; b.tgt = null; b.goal = null; b.coll = false; botShop(b);
    if (b.roam && G.mode !== 3 && b.mode === 'lane' && G.T > b.roamT) { b.roamT = G.T + rr(60, 100); const opts = LANES.map((_, i) => i).filter(l => l !== b.lane); b.lane = opts[Math.floor(R() * opts.length)]; }
    const heroesNear = units.filter(o => o.kind === 'hero' && o.alive && o !== b && dist(o, b) < 20), foes = heroesNear.filter(o => o.team !== team && visible(o)), mates = heroesNear.filter(o => o.team === team);
    if (b.recall) { if (foes.some(f => dist(f, b) < 9)) botRecallCancel(b); else return; }
    if (b.mode === 'heal') { const [sx, sz] = spawnPt(team); if (hr > .93 && b.mp > b.mpMax * .75) botGo(b); else { b.goal = Math.hypot(b.x - sx, b.z - sz) > 4 ? [sx, sz] : null; return; } }
    if (b.mode === 'go') { while (b.path.length && Math.hypot(b.path[0][0] - b.x, b.path[0][1] - b.z) < 2.5) b.path.shift(); if (b.path.length && !foes.some(f => dist(f, b) < b.range + 3)) { b.goal = b.path[0]; return; } b.mode = 'lane'; }
    const L = laneU(b.lane, b.x, b.z); b.u = L.u; b.ld = L.d; const len = LS[b.lane].len;
    const towers = units.filter(o => (o.kind === 'tower' || o.kind === 'nexus') && o.alive && o.team === foe);
    const tankers = t => units.some(o => o.kind === 'minion' && o.alive && o.team === team && dist(o, t) < t.range + .5);
    const underTower = (x, z) => towers.find(t => Math.hypot(t.x - x, t.z - z) < t.range + 2.5 && !tankers(t));
    const od = b.order && b.order.until > G.T ? b.order : null; if (b.order && !od) b.order = null;
    let dangerT = towers.find(t => dist(b, t) < t.range + 2.5 && (t.tgt === b || !tankers(t)));
    /* flee: low HP, or clearly outnumbered */
    if (b.mode === 'flee' || hr < D.ret || (hr < D.ret + .2 && foes.length > mates.length + 1)) { b.mode = 'flee';
      const close = foes.filter(f => dist(f, b) < 12);
      if (close.length) { const t = close[0], d = dist(b, t); if (b.kit === 'assassin') botCast(b, 0); else if (b.kit === 'marksman' && d < 8) botCast(b, 1, t); else if (b.kit === 'support') botCast(b, hr < .3 ? 2 : 1); else if (b.kit === 'tank') botCast(b, 1); }
      botSpell(b, hr, foes, true);
      if (!foes.some(f => dist(f, b) < 15) && G.T - (b.hitT || -99) > 2.2 && !dangerT) { botRecall(b); return; }
      b.goal = carrot(b, fromAdv(team, 0)); return; }
    if (od && od.s === 1) { /* ถอย: back under our nearest tower behind us */ const own = units.filter(o => (o.kind === 'tower' || o.kind === 'nexus') && o.alive && o.team === team && advU(team, laneU(b.lane, o.x, o.z).u) <= advU(team, b.u) + .02).sort((a, c) => dist(a, b) - dist(c, b))[0];
      const [sx, sz] = spawnPt(team); if (own) { const a = Math.atan2(sx - own.x, sz - own.z); b.goal = [own.x + Math.sin(a) * 4, own.z + Math.cos(a) * 4]; } else b.goal = [sx, sz]; b.coll = true;
      const close = foes.find(f => dist(f, b) < b.range + .5); if (close) { b.tgt = close; } return; }
    if (od && (od.s === 0 || od.s === 2)) { const dd = Math.hypot(b.x - od.x, b.z - od.z), near = G.T - (b.hitT || -99) < 1.2 ? foes.find(f => dist(f, b) < b.range + 1) : null;
      if (dd > 8 && !near) { b.goal = [od.x, od.z]; b.coll = true; return; }
      if (od.s === 0) { const tg = units.filter(o => enemy(o, team) && hittable(o) && Math.hypot(o.x - od.x, o.z - od.z) < 10 && (o.kind !== 'hero' || visible(o))).sort((a, c) => (a.kind === 'hero' ? 0 : a.kind === 'minion' ? 2 : 1) - (c.kind === 'hero' ? 0 : c.kind === 'minion' ? 2 : 1) || dist(a, b) - dist(c, b))[0];
        if (tg) { b.tgt = tg; dangerT = null; if (tg.kind === 'hero' && R() < D.sk) botSkills(b, tg, dist(b, tg), foes, false); const d = dist(b, tg) - tg.radius; if (d > b.range - .3) { b.goal = [tg.x, tg.z]; b.coll = true; } return; } } }
    if (!b.remote && !(od && od.s === 3) && botJungle(b, hr, foes)) return;
    /* pick an enemy hero worth fighting */
    let tH = null, bs = 1e9; for (const f of foes) { const d = dist(b, f); if (d > b.range + (b.ranged ? 6 : 8)) continue; const th = f.hp / f.max;
      if (underTower(f.x, f.z) && !(th < .2 && D.kite >= 1) && R() < D.respect) continue; const sc = th + d / 25; if (sc < bs) { bs = sc; tH = f; } }
    let fight = false; if (tH) { const th = tH.hp / tH.max, odds = mates.length + 1 - foes.filter(f => dist(f, tH) < 10).length;
      fight = (hr > .4 || th < hr - .1) && (odds >= 0 || th < .3 || D.aggro < .5) && (b.engaged === tH || R() < D.aggro + .25); }
    if (fight) { if (b.engaged !== tH) { b.engaged = tH; b.engT = G.T; } b.tgt = tH; } else b.engaged = null;
    if (!b.tgt && !dangerT) { /* farm minions: last-hit the weakest (smart) or the nearest (easy) */ let bm = null, bv = 1e9;
      for (const o of units) { if (o.kind !== 'minion' || !o.alive || o.team === team) continue; const d = dist(b, o); if (d > b.range + 6 || underTower(o.x, o.z)) continue; const v = R() < D.lh ? o.hp : d; if (v < bv) { bv = v; bm = o; } }
      b.tgt = bm;
      if (!b.tgt) for (const t of towers) if (hittable(t) && dist(b, t) < b.range + t.radius + 6 && (tankers(t) || (t.tgt && t.tgt !== b))) { b.tgt = t; break; }
      if (!b.tgt && (team === 'b' ? b.u > .93 : b.u < .07)) { const nx = towers.find(t => t.kind === 'nexus' && hittable(t) && dist(b, t) < 34); if (nx && units.some(o => o.kind === 'minion' && o.alive && o.team === team && dist(o, nx) < 14)) b.tgt = nx; }
      if (!b.tgt && foes.length && D.kite >= 1) { const f = foes.find(f => dist(b, f) < b.range + 1 && !underTower(f.x, f.z)); if (f) b.tgt = f; } }
    /* skills */
    if (b.tgt && b.tgt.kind === 'hero' && G.T - b.engT > D.react && R() < D.sk) botSkills(b, b.tgt, dist(b, b.tgt), foes, false);
    else if (b.tgt && b.tgt.kind === 'minion' && D.lh > 0 && R() < .25) botSkills(b, b.tgt, dist(b, b.tgt), foes, true);
    if (b.kit === 'support' && hr < .6 && foes.length) botCast(b, 1);
    botSpell(b, hr, foes, false);
    /* movement */
    if (dangerT && !(b.tgt && b.tgt.kind === 'hero' && b.tgt.hp / b.tgt.max < .15 && D.kite >= 1)) { b.tgt = b.tgt && dist(b, b.tgt) <= b.range + b.tgt.radius && !(dist(b.tgt, dangerT) < dangerT.range) ? b.tgt : null; const a = Math.atan2(b.x - dangerT.x, b.z - dangerT.z); b.goal = [b.x + Math.sin(a) * 6, b.z + Math.cos(a) * 6]; b.coll = true; return; }
    if (b.tgt) { const t = b.tgt, d = dist(b, t) - t.radius;
      const melee = foes.find(f => !f.ranged && dist(f, b) < 3.6); if (b.ranged && melee && R() < D.kite) { const a = Math.atan2(b.x - melee.x, b.z - melee.z); b.goal = [b.x + Math.sin(a) * 4, b.z + Math.cos(a) * 4]; b.coll = true; return; }
      if (d > b.range - .3) { b.goal = [t.x, t.z]; b.coll = true; } return; }
    if (od && od.s === 2) { const a = (b.id * 2.4) % 6.28; b.goal = [od.x + Math.sin(a) * 3, od.z + Math.cos(a) * 3]; b.coll = true; return; }
    /* hold the lane just behind our minion front, never past an untanked enemy tower */
    let ga; const mine = units.filter(o => o.kind === 'minion' && o.alive && o.team === team && o.lane === b.lane);
    if (mine.length) ga = Math.max(...mine.map(m => advU(team, m.u))) - (b.ranged ? 6 : 3) / len;
    else { const own = units.filter(o => o.kind === 'tower' && o.alive && o.team === team && LANES[b.lane] === o.laneK); ga = own.length ? Math.max(...own.map(t => advU(team, t.lu))) + 3 / len : .08; }
    for (const t of towers) if (t.kind === 'tower' && t.laneK === LANES[b.lane] && !tankers(t)) { const ta = advU(team, t.lu); if (ta > advU(team, b.u) - 2 / len) ga = Math.min(ga, ta - (t.range + 5) / len); }
    b.goal = carrot(b, fromAdv(team, Math.max(.03, Math.min(.97, ga)))); }
  function botMove(b, tx, tz, dt, coll) { const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz); if (d < .4) return false;
    const sp = Math.min(d, b.speed * (b.slowEnd > G.T ? 1 - b.slowK : 1) * (b.spdEnd > G.T ? 1 + b.spdK : 1) * (b.spinEnd > G.T ? .7 : 1) * dt), nx = b.x + dx / d * sp, nz = b.z + dz / d * sp, ox = b.x, oz = b.z;
    if (coll && b.stuckT < 1 && A.slide) [b.x, b.z] = A.slide(b.x, b.z, nx, nz); else { b.x = nx; b.z = nz; }
    const moved = Math.hypot(b.x - ox, b.z - oz); b.stuckT = moved < sp * .25 ? b.stuckT + dt : Math.max(0, b.stuckT - dt * .5); if (b.stuckT > 2.5) b.stuckT = 0;
    if (!AN.busy(b) || b.spinEnd > G.T) b.yaw = A.angLerp(b.yaw, Math.atan2(dx, dz), Math.min(1, dt * 12)); return true; }
  function updBot(b, dt) { const H = b.H; for (let i = 0; i < 5; i++) b.sk[i] = Math.max(0, (b.sk[i] || 0) - dt); if (b.spell) b.spell.cd = Math.max(0, b.spell.cd - dt); if (!b.remote && b.alive && b.stunEnd > G.T + .4 && b.spell && b.spell.id === 'purify' && b.spell.cd <= 0) castSpell(b); b.cd = Math.max(0, b.cd - dt);
    if (!b.alive) { if (G.T >= b.deadUntil) { if (b.dummy) dummyRevive(b); else botRespawn(b); } else { A.setClip(H, b.clipS = 'Death_A'); H.mixer.update(dt); } return; }
    const ff = A.FOUNT[b.team], ef = A.FOUNT[b.team === 'b' ? 'r' : 'b'];
    if (Math.hypot(b.x - ff[0], b.z - ff[1]) < 12) { heal(b, b.max * .15 * dt, true); b.mp = Math.min(b.mpMax, b.mp + b.mpMax * .15 * dt); if (b.mode === 'flee') b.mode = 'heal'; }
    if (Math.hypot(b.x - ef[0], b.z - ef[1]) < 13) deal(null, b, 900 * dt, 'true');
    if (b.bigHeart && G.T - (b.hitT || -99) > 5) heal(b, b.max * .02 * dt, true);
    if (b.kit === 'support') { b.passT += dt; if (b.passT >= 5) { b.passT = 0; supPassive(b); } }
    if (b.kit === 'dragon' && G.T - (b.drShT === undefined ? -99 : b.drShT) >= 10) { b.drShT = G.T; shieldU(b, b.max * .08, 10); }
    if (b.tauntEnd > G.T && b.tauntBy && b.tauntBy.alive) b.tgt = b.tauntBy;
    if (b.kit === 'tank' && b.hp < b.max * .3 && G.T - b.tankShT > 60) { b.tankShT = G.T; shieldU(b, b.max * .15, 4); }
    if (b.mp < b.mpMax) { b.mp = Math.min(b.mpMax, b.mp + (b.buffB > G.T ? 30 : 14) * dt); syncBar(b); }
    b.gold += 4 * b.D.gold * dt;
    if (b.dummy) dummyThink(b); else if (b.remote) remoteCtl(b); else if ((b.thinkT -= dt) <= 0) { b.thinkT = b.D.think * rr(.8, 1.2); try { botThink(b); } catch (e) { console.warn('bot think', e); } }
    if (b.recall && G.T - b.recall.t0 >= 6) { b.recall = null; const [sx, sz] = spawnPt(b.team); b.x = sx + rr(-2, 2); b.z = sz + rr(-2, 2); b.mode = 'heal'; b.goal = null; }
    const stunned = b.stunEnd > G.T; let moving = false;
    if (b.dash) { const d = b.dash, k = Math.min(1, (G.T - d.t0) / d.dur); b.x = d.fx + (d.tx - d.fx) * k; b.z = d.fz + (d.tz - d.fz) * k; b.y = A.gy(b.x, b.z) + Math.sin(k * Math.PI) * d.arc; if (k >= 1) { b.dash = null; b.y = A.gy(b.x, b.z); try { d.onEnd && d.onEnd(); } catch (e) { console.warn('bot dash', e); } } }
    else { if (!stunned && !b.recall && !(b.castLock > G.T) && b.goal) moving = botMove(b, b.goal[0], b.goal[1], dt, b.coll);
      for (const o of units) { if (o === b || o.kind !== 'hero' || !o.alive) continue; const dx = b.x - o.x, dz = b.z - o.z, d2 = dx * dx + dz * dz; if (d2 > 1e-4 && d2 < 2.6) { const d = Math.sqrt(d2), push = (1.62 - d) * .4; b.x += dx / d * push; b.z += dz / d * push; } }
      b.y = A.gy(b.x, b.z); }
    const t = b.tgt; if (t && !stunned && !b.dash && !b.recall && !(b.castLock > G.T) && b.cd <= 0 && t.alive && hittable(t) && dist(b, t) - t.radius <= b.range + .3) { moving = false; heroAttack(b, t); }
    H.root.position.set(b.x, b.y, b.z); H.root.rotation.y = b.yaw; b.ring.position.set(b.x, b.y + .08, b.z);
    const hide = b.invisUntil > G.T, op = hide ? (b.team === 'b' ? .35 : 0) : 1; for (const m of H.mats) m.opacity = op; H.root.visible = op > 0; b.ring.visible = op > 0; if (b.bar && hide && b.team !== 'b') b.bar.on = false;
    let clip = AN.busy(b) ? b.anim : moving ? ['Running_A', b.spdEnd > G.T ? 1.4 : 1.1] : b.recall ? ['PickUp', 0] : stunned ? 'Hit_A' : H.idle; if (b.spinEnd > G.T) clip = ['Melee_2H_Attack_Spinning', 1.8];
    b.clipS = clip; A.setClip(H, clip); mixUp(b, H, dt); if (H.carry) A.doCarry(H, AN.busy(b) && b.kit === 'tank' && b.anim !== 'Melee_Blocking' ? 0 : 1, dt); }
  /* ---------- pick screen ---------- */
  /* ---------- jungle: camps, buffs, river monsters, dragon and golem ---------- */
  let minBuff = { b: 0, r: 0 };
  const BOSSHP = { dragon: [6000, 9000, 13000], golem: [7000, 10000, 14000] }, BOSSATK = { dragon: [110, 150, 200], golem: [100, 140, 190] };
  function mkJungle() { const J = A.jungle; if (!J) return;
    const add = o => { const u = mkUnit(Object.assign({ kind: 'jungle', team: 'n', col: '#e8c35a' }, o)); u.alive = false; u.hp = u.max; u.respawnAt = o.first; units.push(u); return u; };
    J.slimes.forEach((g, i) => { const big = i % 3 === 0, h = J.home(g); add({ sub: 'small', g, x: h[0], z: h[1], hx: h[0], hz: h[1], max: big ? 1400 : 700, atk: big ? 45 : 28, as: .8, range: 2.4, armor: 20, mr: 20, radius: big ? 1.3 : .9, bw: big ? 56 : 40, bh: big ? 3.2 : 2.4, gold: big ? 30 : 15, re: 70, first: 30, speed: 6, leash: 10 }); });
    J.elems.forEach(g => { const h = J.home(g), blue = !!g.userData.blue; add({ sub: blue ? 'blue' : 'red', g, x: h[0], z: h[1], hx: h[0], hz: h[1], max: 3200, atk: 75, as: .7, range: 7, armor: 40, mr: 40, radius: 2, bw: 70, bh: 5.8, gold: 80, re: 90, first: 30, speed: 5, leash: 9 }); });
    for (const [sub, g] of DMK ? [['golem', J.golem]] : [['dragon', J.dragon], ['golem', J.golem]]) { const h = J.home(g); add({ sub, g, x: h[0], z: h[1], hx: h[0], hz: h[1], max: BOSSHP[sub][0], atk: BOSSATK[sub][0], as: .6, range: 12, armor: 60, mr: 60, radius: 4, bw: 120, bh: sub === 'dragon' ? 11 : 9.5, re: 180, first: 120, speed: 0, leash: 16 }); }
    J.frogCamps.forEach(c => c.frogs.forEach(f => add({ sub: 'frog', g: f.g, fr: f, x: f.g.position.x, z: f.g.position.z, hx: c.x, hz: c.z, max: 500, atk: 0, radius: .9, bw: 36, bh: 2.2, gold: 15, re: 60, first: 30, passive: true })));
    J.crabs.forEach(c => add({ sub: 'crab', g: c.g, fr: c, x: c.g.position.x, z: c.g.position.z, hx: c.g.position.x, hz: c.g.position.z, max: 1200, atk: 0, radius: 1.2, bw: 44, bh: 2.8, gold: 60, re: 120, first: 30, passive: true }));
    for (const u of units) if (u.kind === 'jungle') { u.ns = 1; jgHide(u, true); } J.form(0); J.setRiver(true); }
  function jgHide(u, quiet) { u.alive = false; u.aggro = null; if (u.bar) u.bar.on = false; if (u.fr) u.fr.dead = true; else if (u.g) u.g.visible = false;
    if (!quiet && P && dist(u, P) < 50) try { fx.fxHit(pos(u, u.sub === 'dragon' ? 8 : 1.5), '#fff6c8', u.sub === 'dragon' || u.sub === 'golem' ? 2.4 : .9); } catch (e) { } }
  function jgShow(u, form) { if (u.sub === 'dragon' || u.sub === 'golem') { const f = form || 1; u.form = f; if (A.jungle) A.jungle.form(f); for (const o of units) if ((o.sub === 'dragon' || o.sub === 'golem') && o !== u && !o.alive && o.g) o.g.visible = false; }
    u.alive = true; u.x = u.hx; u.z = u.hz; u.y = A.gy(u.x, u.z); if (u.fr) u.fr.dead = false; else if (u.g) { u.g.visible = true; u.g.position.x = u.x; u.g.position.z = u.z; } syncBar(u); }
  function jgSpawn(u) { if (u.sub === 'dragon' || u.sub === 'golem') { const f = G.T < 480 ? 1 : G.T < 840 ? 2 : 3; u.max = BOSSHP[u.sub][f - 1]; u.atk = BOSSATK[u.sub][f - 1]; u.re = f === 3 ? 240 : 180; jgShow(u, f); } else jgShow(u); u.hp = u.max; u.hitT = -99; syncBar(u);
    if ((DMK ? u.sub === 'golem' : u.sub === 'dragon') && G.T < 125) msg(DMK ? 'โกเลมกลางเกาะตื่นแล้ว' : 'มังกรกับยักษ์หินเกิดแล้ว', '#c9a8ff', 2.5); }
  function jgFx(u, t, hit) { const a = pos(u, u.sub === 'dragon' ? 9 : u.sub === 'golem' ? 6 : u.sub === 'small' ? 1 : 3), b = pos(t, (t.bh || 3) * .5), H = () => { try { hit && hit(); } catch (e) { } };
    try { if (u.sub === 'small') after(.15, () => { H(); fx.fxHit(b, '#c8ffa8', .45); });
      else if (u.sub === 'blue' || u.sub === 'red') { const c = u.sub === 'blue' ? '#7fd0ff' : '#ff9a5a'; fx.fxBall(a, b, c, Math.max(.15, a.distanceTo(b) / 30), .4, () => { H(); fx.fxHit(b, c, .6); }); }
      else if (u.sub === 'dragon') { const c = u.form >= 3 ? '#ffd76a' : u.form === 2 ? '#9fd8ff' : '#c49aff'; fx.fxBall(a, b, c, Math.max(.2, a.distanceTo(b) / 28), .8, () => { H(); fx.boom(b, c, 2.2); }); }
      else if (u.sub === 'golem') after(.35, () => { H(); fx.boom(b, '#ffae4a', 2.6); if (t === P) fx.addShake(.35); });
      else H(); } catch (e) { H(); } }
  function updJungle(u, dt) { if (!u.alive) { if (G.T >= u.respawnAt) jgSpawn(u); return; }
    if (u.passive) { if (u.g) { u.x = u.g.position.x; u.z = u.g.position.z; } u.y = A.gy(u.x, u.z); if (G.T - (u.hitT || -99) > 6 && u.hp < u.max) { u.hp = Math.min(u.max, u.hp + u.max * .1 * dt); syncBar(u); } return; }
    u.cd = Math.max(0, u.cd - dt); let t = u.aggro;
    if (t && (!t.alive || !visible(t) || Math.hypot(t.x - u.hx, t.z - u.hz) > u.leash + 7)) t = u.aggro = null;
    const dh = Math.hypot(u.x - u.hx, u.z - u.hz);
    if (!t) { if (dh > .5 && u.speed) { const a = Math.atan2(u.hx - u.x, u.hz - u.z), sp = Math.min(dh, u.speed * 1.6 * dt); u.x += Math.sin(a) * sp; u.z += Math.cos(a) * sp; u.yaw = a; }
      if (G.T - (u.hitT || -99) > 2.5 && u.hp < u.max) { u.hp = Math.min(u.max, u.hp + u.max * .25 * dt); syncBar(u); } }
    else { const d = dist(u, t) - t.radius;
      if (d > u.range) { if (u.speed && dh < u.leash) { const a = Math.atan2(t.x - u.x, t.z - u.z), sp = u.speed * dt; u.x += Math.sin(a) * sp; u.z += Math.cos(a) * sp; u.yaw = a; } else if (d > u.range + 5) u.aggro = null; }
      else { u.yaw = Math.atan2(t.x - u.x, t.z - u.z); if (u.cd <= 0) { u.cd = 1 / u.as; const tg = t, ty = u.sub === 'dragon' || u.sub === 'blue' ? 'mag' : 'phy'; jgFx(u, tg, () => deal(u, tg, u.atk, ty)); bc({ t: 's', u: u.id, tg: tg.id }); } } }
    u.y = A.gy(u.x, u.z); if (u.g) { u.g.position.x = u.x; u.g.position.z = u.z; if (u.sub === 'small') u.g.rotation.y = u.yaw || 0; } }
  function jgMsg(sub, team) { const ours = P && team === P.team;
    if (sub === 'dragon') msg(ours ? 'ทีมเราล้มมังกรได้! ตีแรงขึ้น 90 วิ' : 'ทีมศัตรูล้มมังกร!', ours ? '#c9a8ff' : '#ff9a8a', 3);
    else if (sub === 'golem') msg(DMK ? (ours ? 'ทีมเราล้มโกเลมได้! ตีแรงขึ้น 90 วิ ครีปแข็งแรงขึ้น 2 รอบ' : 'ทีมศัตรูล้มโกเลม!') : ours ? 'ทีมเราล้มยักษ์หินได้! ครีปแข็งแรงขึ้น 2 รอบ' : 'ทีมศัตรูล้มยักษ์หิน!', ours ? '#ffd08a' : '#ff9a8a', 3); }
  function jgDie(u, src) { const kb = src && src.kind === 'hero' ? src : u.lastHeroHit && u.lastHeroHit.kind === 'hero' && G.T - (u.hitT || -99) < 5 ? u.lastHeroHit : null;
    u.respawnAt = G.T + u.re; jgHide(u); if (!kb) return; const give = (h, v) => { if (h === P) gold(v, u); else if (h.bot) earn(h, v, u); };
    if (u.sub === 'dragon' || u.sub === 'golem') { const f = u.form || 1, v = [80, 120, 160][f - 1];
      for (const h of units) if (h.kind === 'hero' && h.team === kb.team) { give(h, v); addXP(h, 200); if (u.sub === 'dragon' || (DMK && u.sub === 'golem')) { h.dragonEnd = G.T + 90; h.dragonK = .08 * f; } }
      if (u.sub === 'golem') minBuff[kb.team] = 2; jgMsg(u.sub, kb.team); bc({ t: 'jk', sub: u.sub, tm: kb.team }); return; }
    give(kb, Math.round(u.gold * 1.5)); addXP(kb, Math.round(u.gold * 1.4));
    if (u.sub === 'blue') kb.buffB = G.T + 70; else if (u.sub === 'red') kb.buffR = G.T + 70;
    else if (u.sub === 'frog' || u.sub === 'crab') { kb.spdK = Math.max(kb.spdEnd > G.T ? kb.spdK : 0, .2); kb.spdEnd = Math.max(kb.spdEnd || 0, G.T + (u.sub === 'crab' ? 10 : 5)); }
    if ((u.sub === 'blue' || u.sub === 'red') && kb === P) msg(u.sub === 'blue' ? 'ได้บัฟน้ำเงิน · คูลดาวน์ลด 20% มานาฟื้นเร็ว' : 'ได้บัฟแดง · ตีติดไฟและทำให้ศัตรูช้า', u.sub === 'blue' ? '#9fd0ff' : '#ff9a8a', 2.5); }
  /* jungler bot: farm own-side camps; any bot: help on dragon / golem when the team is there */
  function botJungle(b, hr, foes) { const team = b.team, mine = o => team === 'b' ? o.hx - o.hz < 0 : o.hx - o.hz > 0;
    if (G.T > 125 && hr > .7 && !foes.some(f => dist(f, b) < 18)) for (const o of units) { if ((o.sub !== 'dragon' && o.sub !== 'golem') || !o.alive || dist(b, o) > 30) continue;
      const mates = units.filter(h => h.kind === 'hero' && h.alive && h.team === team && dist(h, o) < 32).length; if (mates >= 2 || (o.aggro && o.aggro.team === team)) { b.tgt = o; if (dist(b, o) - o.radius > b.range - .3) { b.goal = [o.x, o.z]; b.coll = true; } botSpell(b, hr, foes, false); return true; } }
    if (!b.roam || hr < .45 || foes.some(f => dist(f, b) < 14)) return false;
    let best = null, bd = 1e9; for (const o of units) { if (o.kind !== 'jungle' || !o.alive || o.passive || o.sub === 'dragon' || o.sub === 'golem' || !mine(o)) continue; const d = dist(b, o); if (d < bd) { bd = d; best = o; } }
    if (!best || bd > (DMK ? 140 : 95)) return false; b.tgt = best; if (dist(b, best) - best.radius > b.range - .3) { b.goal = [best.x, best.z]; b.coll = true; } botSpell(b, hr, foes, false); return true; }
  /* ---------- challenger spells + passive readouts ---------- */
  const SPD = Object.fromEntries(SPELLS.map(s => [s.id, s]));
  const PICON = { tank: 'tank2', fighter: 'fighter3', assassin: 'assa2', mage: 'mage1', marksman: 'atk:marksman', support: 'sup3', skwar: 'skw5', skmage: 'skm1', skrogue: 'skr2', skxbow: 'skx1', slime: 'sl5', bat: 'bat5', dragon: 'dr1' };
  const BOT_SPELL = { tank: 'flicker', fighter: 'execute', assassin: 'punish', mage: 'flicker', marksman: 'flicker', support: 'heal' }; for (const k in ARCH) if (!(k in BOT_SPELL)) BOT_SPELL[k] = BOT_SPELL[ARCH[k]];
  let mySpell = (() => { try { const v = localStorage.getItem('tv_spell'); return SPD[v] ? v : 'flicker'; } catch (e) { return 'flicker'; } })();
  function passVal(o) { if (!o || !o.alive) return 0; const k = o.kit;
    if (k === 'tank') return Math.max(0, Math.ceil(60 - (G.T - (o.tankShT === undefined ? -99 : o.tankShT))));
    if (k === 'fighter') return Math.round(30 * (1 - o.hp / o.max));
    if (k === 'assassin') { const t = nearestEnemy(o, 8, x => x.kind === 'hero'); return t && behind(o, t) ? 1 : 0; }
    if (k === 'mage') return units.filter(x => x.alive && x.team !== o.team && x.burn && x.burn.end > G.T && dist(x, o) < 25).length;
    if (k === 'marksman') return (o.atkN || 0) % 3;
    if (k === 'support') return Math.max(0, r1(5 - (o.passT || 0)));
    if (k === 'skwar') return Math.max(0, Math.ceil(90 - (G.T - (o.undT === undefined ? -999 : o.undT))));
    if (k === 'skmage') return units.filter(x => x.alive && x.team !== o.team && x.psnEnd > G.T && dist(x, o) < 25).length;
    if (k === 'skrogue') { const t = nearestEnemy(o, 8, x => x.kind === 'hero'); return t && behind(o, t) ? 1 : 0; }
    if (k === 'skxbow') return (o.atkN || 0) % 4;
    if (k === 'dragon') return Math.max(0, Math.ceil(10 - (G.T - (o.drShT === undefined ? -99 : o.drShT))));
    return 0; }
  function supPassive(C) { let best = null, br = 1; for (const o of units) { if (o.kind !== 'hero' || !o.alive || o.team !== C.team || dist(o, C) > 10) continue; const r = o.hp / o.max; if (r < br) { br = r; best = o; } }
    if (!best) return; const quiet = !P || dist(best, P) > 30; heal(best, best.max * .06, quiet); if (!quiet) try { fx.fxHit(pos(best, 2), '#ffe08a', .7); } catch (e) { } }
  function inDir() { const k = A.keys, jv = A.jv, ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + jv.x, iz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + jv.y;
    if (Math.hypot(ix, iz) < .1) return undefined; const th = A.WK.th, c = Math.cos(th), s = Math.sin(th); return Math.atan2(ix * c + iz * s, -ix * s + iz * c); }
  function spellFx(C, id, ex, ox = C.x, oz = C.z) { const d = SPD[id]; if (!d || (P && dist(C, P) > 45)) return; SFX.play(id === 'heal' ? 'heal' : id === 'flicker' ? 'warp' : id === 'purify' ? 'shield' : 'zap', C); const at = (x, z) => () => V3(x, A.gy(x, z) + .1, z);
    try { if (id === 'flicker') { fx.magicCircle(at(ox, oz), { dur: .5, size: 3.2, col: '#ffe08a', i: 1.6, drawIn: .08, fadeOut: .35 }); fx.magicCircle(() => pos(C, .1), { dur: .6, size: 3.6, col: '#fff3b0', i: 1.8, drawIn: .08, fadeOut: .4 }); }
      else if (id === 'heal') fx.magicCircle(() => pos(C, .1), { dur: 1, size: 10, col: '#8cffb0', i: 1.4, drawIn: .2, fadeOut: .5 });
      else if (id === 'sprint') fx.magicCircle(() => pos(C, .1), { dur: .8, size: 4, col: '#8fd4ff', i: 1.4, drawIn: .15, fadeOut: .5, spinMul: 3 });
      else if (id === 'punish') { const t = ex && byId.get(ex[0]); if (t) { fx.fxHit(pos(t, 2.4), '#fff6a8', 1.8); fx.fxHit(pos(t, 1), '#ffd66a', 1.2); } }
      else if (id === 'execute') { const t = ex && byId.get(ex[0]); if (t) { fx.fxHit(pos(t, 2.2), '#ffd66a', 1.6); fx.fxHit(pos(t, 1.2), '#ff6a4a', 1.2); if (t === P || C === P) fx.addShake(.5); } }
      else if (id === 'purify') fx.magicCircle(() => pos(C, .1), { dur: .8, size: 4.5, col: '#ffffff', i: 1.6, drawIn: .12, fadeOut: .5 });
      else if (id === 'disrupt') { for (const o of units) if ((o.kind === 'tower' || o.kind === 'nexus') && o.alive && o.team !== C.team && dist(o, C) < 18) fx.fxHit(pos(o, o.kind === 'tower' ? 11.2 : 8), '#ff8a7a', 1.8); }
      A.popText(C.x - 1, C.y + 6, C.z, d.n, '#ffe08a'); } catch (e) { console.warn('spell fx', e); } }
  function castSpell(C, yaw) { const s = C.spell; if (!s || s.cd > 0 || !C.alive || over) return false; const id = s.id, ox = C.x, oz = C.z; let ex = null;
    if (id === 'flicker') { const y = typeof yaw === 'number' ? yaw : C.yaw; let tx = C.x, tz = C.z; for (let d = 8; d >= 1; d -= .5) { const x = C.x + Math.sin(y) * d, z = C.z + Math.cos(y) * d; if (A.free(x, z)) { tx = x; tz = z; break; } }
      C.dash = null; C.x = tx; C.z = tz; C.y = A.gy(tx, tz); C.yaw = y; ex = [r1(tx), r1(tz)]; if (C === P && recall) cancelRecall(); if (C.recall) botRecallCancel(C); if (C === P && P.fxs) P.fxs.forEach(a => { a.locked = false; a.move = false; }); }
    else if (id === 'heal') { for (const o of units) if (o.kind === 'hero' && o.alive && o.team === C.team && dist(o, C) < 10) { heal(o, o.max * .15); o.spdK = Math.max(o.spdEnd > G.T ? o.spdK : 0, .3); o.spdEnd = Math.max(o.spdEnd || 0, G.T + 2); } }
    else if (id === 'sprint') { C.spdK = .5; C.spdEnd = G.T + 4; }
    else if (id === 'execute') { const t = nearestEnemy(C, 7, o => o.kind === 'hero'); if (!t) { if (C === P) A.popText(P.x, P.y + 5.4, P.z, 'ไม่มีฮีโร่ศัตรูในระยะ', '#ffd66a'); return false; } ex = [t.id]; deal(C, t, 300 + (t.max - t.hp) * .15, 'true'); }
    else if (id === 'punish') { const t = nearestEnemy(C, 6.5, o => o.kind === 'jungle' || o.kind === 'minion'); if (!t) { if (C === P) A.popText(P.x, P.y + 5.4, P.z, 'ไม่มีมอนในระยะ', '#ffd66a'); return false; } ex = [t.id]; deal(C, t, 520 + G.T / 60 * 40, 'true'); }
    else if (id === 'purify') { C.stunEnd = 0; C.slowEnd = 0; C.ccImmEnd = G.T + 1.5; }
    else if (id === 'disrupt') { const ts = units.filter(o => (o.kind === 'tower' || o.kind === 'nexus') && o.alive && o.team !== C.team && dist(o, C) < 18); if (!ts.length) { if (C === P) A.popText(P.x, P.y + 5.4, P.z, 'ไม่มีป้อมศัตรูในระยะ', '#ffd66a'); return false; } for (const t of ts) { t.silenceEnd = G.T + 4; t.tgt = null; } }
    s.cd = SPD[id].cd; spellFx(C, id, ex, ox, oz); bc({ t: 'sp', u: C.id, id, ex }); return true; }
  function useSpell() { if (!G.on || !P || !P.alive || over) return; const y = inDir();
    if (NC()) { if ((P.spCd || 0) > 0) return; G.net.api.send({ t: 'sp', y: y === undefined ? null : Math.round(y * 1000) / 1000 }); P.spCd = .5; return; }
    castSpell(P, y); }
  function botSpell(b, hr, foes, fleeing) { const s = b.spell; if (!s || s.cd > 0 || R() > b.D.sk + .2) return; const id = s.id, t = b.tgt && b.tgt.kind === 'hero' ? b.tgt : null, close = foes.filter(f => dist(f, b) < 10);
    if (id === 'punish') { const m = b.tgt; if (!fleeing && m && (m.kind === 'jungle' || m.kind === 'minion') && dist(b, m) < 6.5 && m.hp <= 520 + G.T / 60 * 40) castSpell(b); return; }
    if (fleeing) { if (close.length && (id === 'flicker' || id === 'sprint' || id === 'heal' || id === 'purify')) castSpell(b, Math.atan2(b.x - close[0].x, b.z - close[0].z)); return; }
    if (id === 'execute' && t && dist(b, t) < 7 && t.hp <= 300 + (t.max - t.hp) * .15 + 40) castSpell(b);
    else if (id === 'heal' && hr < .35 && close.length) castSpell(b);
    else if (id === 'flicker' && t && b.D.kite >= 1 && t.hp / t.max < .15 && dist(b, t) > b.range + 1 && dist(b, t) < b.range + 7) castSpell(b, Math.atan2(t.x - b.x, t.z - b.z)); }
  /* ---------- online: host runs the match, clients replay it ---------- */
  const NH = () => !!(G.net && G.net.host), NC = () => !!(G.net && G.net.client);
  const bc = m => { if (NH()) try { G.net.api.bcast(m); } catch (e) { } };
  const r1 = v => Math.round(v * 10) / 10;
  let uid = 0, byId = new Map(), netInvSig = '', netInT = 0, netLastIn = '', NETM = null;
  const CID = (() => { try { let c = localStorage.getItem('tv_cid'); if (!c) { c = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem('tv_cid', c); } return c; } catch (e) { return 'c' + Math.random().toString(36).slice(2, 10); } })();
  const loadNet = () => NETM ? Promise.resolve(NETM) : import('./net.js?v=1208b').then(m => (NETM = m));
  const fakePt = (x, z) => ({ alive: true, x, z, y: A.gy(x, z), radius: .5, max: 1, hp: 1, bh: 3, kind: 'pt' });
  const XPN = l => 110 + 65 * l, LVMAX = 15;
  const LVG = { tank: { hp: 150, atk: 4, ap: 0, armor: 4, mr: 2.5 }, fighter: { hp: 130, atk: 6, ap: 0, armor: 3.5, mr: 2 }, assassin: { hp: 100, atk: 7, ap: 0, armor: 2.5, mr: 1.5 }, mage: { hp: 90, atk: 2, ap: 12, armor: 2, mr: 1.5 }, marksman: { hp: 95, atk: 7, ap: 0, armor: 2.5, mr: 1.5 }, support: { hp: 110, atk: 2, ap: 8, armor: 3, mr: 2 } }; for (const k in ARCH) if (!(k in LVG)) LVG[k] = LVG[ARCH[k]];
  function addXP(u, v) { if (NC() || !u || u.kind !== 'hero' || !(v > 0)) return; v *= GMUL(); if (!u.lv) { u.lv = 1; u.xp = 0; } if (u.lv >= LVMAX) return; u.xp += v;
    while (u.lv < LVMAX && u.xp >= XPN(u.lv)) { u.xp -= XPN(u.lv); lvlUp(u); } if (u.lv >= LVMAX) u.xp = 0; }
  function lvlUp(u) { u.lv++; const g = LVG[u.kit] || LVG.fighter, b = u.base;
    if (b) { b.hp = (b.hp || u.max) + g.hp; b.atk = (b.atk || 0) + g.atk; b.ap = (b.ap || 0) + g.ap; b.armor = (b.armor || 0) + g.armor; b.mr = (b.mr || 0) + g.mr; b.mp = (b.mp || u.mpMax) + 25; }
    if (u === P) { lastStats = '#lv' + u.lv; applyItems(); } else if (u.bot) botStats(u); if (u.alive) { u.hp = Math.min(u.max, u.hp + g.hp); syncBar(u); } lvFx(u); }
  function lvFx(u) { if (u.bar) A.barMeta(u.bar, u.name, u.lv); if (P && dist(u, P) < 45) { fx.fxRing(pos(u, .2), '#ffd66a', 4.5, .6, .5); fx.burst(pos(u, 2), '#ffe6a0', 14, 7, .5); }
    if (u === P) { SFX.play('lvl'); const g = LVG[u.kit] || LVG.fighter, el = hud && hud.querySelector('[data-lvup]'); if (el) { el.innerHTML = `<b>LEVEL UP · ${u.lv}</b><small>เลือด +${g.hp} · ${g.ap ? 'พลังเวท +' + g.ap : 'พลังโจมตี +' + g.atk} · เกราะ +${g.armor}${u.lv === 4 ? ' · ปลดล็อกอัลติ!' : ''}</small>`; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); } } }
  function xpNear(at, team, v, r, killer) { for (const h of units) if (h.kind === 'hero' && h.alive && h.team !== team && dist(h, at) < r) addXP(h, h === killer ? v : v * .6); }
  const ultLocked = C => (C.lv || 1) < 4, LOCKLV = [1, 1, 4, 2, 8], skLock = (C, i) => (C.lv || 1) < (LOCKLV[i] || 1);
  function stt(u) { return u.st || (u.st = { k: 0, d: 0, a: 0, dmg: 0, gold: 0 }); }
  function killStat(v, kb) { stt(v).d++; if (kb && kb.kind === 'hero') { stt(kb).k++; const xv = 140 + 25 * (v.lv || 1); addXP(kb, xv); for (const o of units) if (o.kind === 'hero' && o !== kb && o.team === kb.team && o.alive && dist(o, v) < 16) { stt(o).a++; addXP(o, xv * .5); } } }
  function earn(b, v, at) { v = Math.round(v * GMUL()); stt(b).gold += v; if (!b.remote) { b.gold += v; return; } if (G.net && G.net.host) G.net.api.send(b.pid, { t: 'g', v, x: r1(at ? at.x : b.x), z: r1(at ? at.z : b.z), lh: at && at.kind === 'minion' && v > 12 ? 1 : 0 }); }
  function assist(v, kb) { for (const o of bots) if (o.remote && o.alive && o !== kb && o.team !== v.team && dist(o, v) < 16) earn(o, 100, v); }
  function snap() { const d = [], u = [];
    for (const o of units) { if (!o.ns) { o.ns = 1;
        if (o.kind === 'hero') d.push({ id: o.id, k: 'hero', hi: o === P ? G.heroIdx : o.hi, tm: o.team, nm: o.name, pid: o === P ? 'host' : o.pid || null, mx: Math.round(o.max), mm: Math.round(o.mpMax), sk: o.skin || 0 });
        else if (o.kind === 'minion') d.push({ id: o.id, k: 'minion', ty: o.type, tm: o.team, ln: o.lane, mx: o.max }); }
      const row = [o.id, r1(o.x), r1(o.z), Math.round((o.yaw || 0) * 100) / 100, Math.round(o.hp), o.alive ? 1 : 0];
      if (o.kind === 'hero') row.push(Math.round(o.mp), Math.round(o.max), Math.round(o.mpMax), o.clipS || null, r1(o.sk[0]), r1(o.sk[1]), r1(o.sk[2]), Math.round(o.shield > 0 && o.shieldEnd > G.T ? o.shield : 0), o.invisUntil > G.T ? 1 : 0,
        o.alive ? 0 : r1(Math.max(0, (o.deadUntil || 0) - G.T)), r1(o.speed * (o.spdEnd > G.T ? 1 + o.spdK : 1) * (o.slowEnd > G.T ? 1 - o.slowK : 1)), r1(Math.max(0, o.y - A.gy(o.x, o.z))), r1(o.spell ? o.spell.cd : 0), passVal(o), r1(Math.max(0, (o.buffB || 0) - G.T)), r1(Math.max(0, (o.buffR || 0) - G.T)), r1(Math.max(0, (o.dragonEnd || 0) - G.T)), o.lv || 1, Math.round((o.xp || 0) / XPN(o.lv || 1) * 100), r1(o.sk[3] || 0), r1(o.sk[4] || 0), r1(Math.max(0, Math.max(o.silEnd || 0, o.tauntEnd || 0) - G.T)));
      else if (o.kind === 'jungle') row.push(Math.round(o.max), o.form || 0);
      u.push(row); }
    return { t: 'S', T: r1(G.T), sc: [score.b, score.r], d, u }; }
  function remoteCtl(b) { const n = b.inp || {}, mx = +n.mx || 0, mz = +n.mz || 0, m = Math.hypot(mx, mz); b.tgt = null;
    if (m > .1 && !(b.castLock > G.T)) { b.goal = [b.x + mx / m * 4, b.z + mz / m * 4]; b.coll = true; if (b.recall) botRecallCancel(b); } else b.goal = null;
    if (n.atk && b.alive) { if (b.recall) botRecallCancel(b);
      if (b.cd <= 0 && !b.dash && !(b.castLock > G.T) && b.stunEnd <= G.T) { const t = pickFoe(b, b.range + .6); if (t) heroAttack(b, t); else { const t2 = m <= .1 && nearestEnemy(b, 16); if (t2) b.yaw = Math.atan2(t2.x - b.x, t2.z - b.z); heroAttack(b, null); } } } }
  function netHostMsg(pid, m) { if (!m || !G.on) return; const b = bots.find(o => o.remote && o.pid === pid);
    if (!b) { if (m.t === 'hi' && m.cid && !over) { const r = bots.find(o => o.cid && o.cid === m.cid); if (!r) { G.net.api.send(pid, { t: 'full' }); return; }
        if (r.remote && r.pid !== pid) netLeave(r.pid); r.remote = true; r.pid = pid; r.inp = {}; r.mode = r.mode === 'dead' ? 'dead' : 'lane'; r.path = [];
        for (const u of units) u.ns = 0; const players = [{ id: 'host', hi: G.heroIdx, team: P.team, name: P.name, sp: mySpell }, ...bots.filter(o => o.remote).map(o => ({ id: o.pid, hi: o.hi, team: o.team, name: o.name, sp: o.spell ? o.spell.id : 'flicker' }))];
        G.net.players = players; G.net.api.send(pid, { t: 'go', players, diff: RUNCFG.b, re: 1, mode: G.mode }); msg(r.name + ' กลับเข้าเกมแล้ว', '#9fd0ff', 2.5); } return; }
    if (m.t === 'em') { if (G.T >= (b.emT || 0) && EMOS[m.e] !== undefined) { b.emT = G.T + 1.5; showEmote(b, m.e); bc({ t: 'em', u: b.id, e: m.e }); } return; }
    if (m.t === 'pg') { if (G.T >= (b.pgT || 0) && SIGS[m.s] && isFinite(m.x) && isFinite(m.z)) { b.pgT = G.T + 1; if (P && b.team === P.team) showPing(m.s, +m.x, +m.z, b); fwdPing(m.s, +m.x, +m.z, b, pid); botsHear(m.s, +m.x, +m.z, b); } return; }
    if (m.t === 'in') b.inp = { mx: +m.mx || 0, mz: +m.mz || 0, atk: !!m.atk, pri: ['hero', 'near', 'low'].includes(m.pri) ? m.pri : 'hero', lk: +m.lk || 0 };
    else if (m.t === 'c') { if (!b.alive || over || !(m.i >= 0 && m.i < 5) || skLock(b, m.i) || b.silEnd > G.T || b.tauntEnd > G.T) return; let at = null;
      if (typeof m.y === 'number') { b.yaw = m.y; const d = typeof m.d === 'number' ? m.d : 8, x = b.x + Math.sin(m.y) * d, z = b.z + Math.cos(m.y) * d; let best = null, bd = 3.2;
        for (const o of units) { if (!enemy(o, b.team) || !hittable(o) || !visible(o)) continue; const e = Math.hypot(o.x - x, o.z - z) - o.radius; if (e < bd) { bd = e; best = o; } }
        at = best || fakePt(x, z); }
      botRecallCancel(b); botCast(b, m.i, at); }
    else if (m.t === 'sp') { if (b.alive && !over) castSpell(b, typeof m.y === 'number' ? m.y : undefined); }
    else if (m.t === 'rc') { if (b.alive && !over) botRecall(b); } else if (m.t === 'rcx') botRecallCancel(b);
    else if (m.t === 'inv') { b.inv = (Array.isArray(m.n) ? m.n : []).slice(0, 6).map(n => ITEMS.find(x => x.n === n)).filter(Boolean); botStats(b); } }
  function netLeave(pid) { const b = bots.find(o => o.remote && o.pid === pid); if (!b) return; if (G.on && !over) msg(b.name + ' หลุดการเชื่อมต่อ · บอทเล่นแทน', '#ffb38a', 2.5); b.remote = false; b.inp = null; b.D = DIFF[RUNCFG[b.team]] || DIFF.normal; b.thinkT = 0; b.path = []; if (b.mode !== 'dead') b.mode = 'lane';
    const s = b.name + ' ออกจากเกม · บอทเล่นแทน'; msg(s, '#ffd66a', 3); bc({ t: 'm', s }); }
  function startClient(m, api, me) { SFX.music(false); SFX.ambient(true); firstBlood = false; const mine = m.players.find(p => p.id === me); mySpell = mine && SPD[mine.sp] ? mine.sp : 'flicker';
    G.mode = m.mode === 3 ? 3 : 5; G.net = { client: true, api, me, players: m.players }; G.heroIdx = mine ? mine.hi : 0; G.T = 0; uid = 0; byId = new Map(); units = []; timers = []; zones = []; bots = []; over = false; kills = 0; lastStats = '#'; netInvSig = ''; netLastIn = ''; netInT = 0; recall = null; atkHeld = false; P = null; score = { b: 0, r: 0 };
    A.enter(); const sh = A.shop(); sh.S.inv.length = 0; sh.S.gold = 300; sh.setHero(G.heroIdx);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); structs(); for (const u of units) u.g.visible = true; mkJungle(); buildHud(); G.on = true;
    msg('เชื่อมต่อหัวห้องแล้ว · ' + (matchMedia('(pointer:coarse)').matches ? 'ลากจอยซ้ายล่างเพื่อเดิน' : 'W A S D เดิน'), '#bfe6ff', 5); }
  function clMake(d) { let u;
    if (d.k === 'minion') { const st = MIN[d.ty]; if (!st) return null; u = mkUnit({ kind: 'minion', type: d.ty, team: d.tm, lane: d.ln, x: 0, z: 0, max: d.mx, atk: st.atk, range: st.range, as: st.as, radius: d.ty === 'c' ? 1.4 : .7, col: d.tm === 'b' ? '#4fa3ff' : '#e24b4a', bw: d.ty === 'c' ? 54 : 40, bh: d.ty === 'c' ? 3.4 : 3.3, ph: R() * 6 });
      u.g = minionMesh(d.tm, d.ty); scene.add(u.g); }
    else if (d.k === 'hero') { const h = A.HD[d.hi] || A.HD[0], b0 = BASE[h.kit], H = A.makeRigHero(h.kit); H.root.visible = true; const mine = d.pid && d.pid === G.net.me;
      u = mkUnit({ kind: 'hero', team: d.tm, kit: h.kit, hi: d.hi, name: d.nm, pid: d.pid, H, g: H.root, x: 0, z: 0, max: d.mx, mpMax: d.mm, atk: b0.atk, ap: b0.ap, armor: b0.armor, mr: b0.mr, as: b0.as, range: b0.range, ranged: b0.ranged, speed: 9, radius: .9, bw: mine ? 104 : 96, col: mine ? '#5fd36a' : d.tm === 'b' ? '#4fa3ff' : '#e24b4a', bh: 4.5 }); skinU(u, d.sk);
      Object.assign(u, { mp: d.mm, sk: [0, 0, 0, 0, 0], anim: null, animEnd: 0, atkN: 0, crit: 0, cdr: 0, fxs: [], yaw: 0, clipS: null, base: { ...b0 } });
      if (mine) P = u; else { u.ring = new THREE.Mesh(ringG, ringM[d.tm] || ringM.b); u.ring.rotation.x = -Math.PI / 2; scene.add(u.ring); } }
    else return null;
    byId.delete(u.id); u.id = d.id; u.fresh = 1; byId.set(u.id, u); units.push(u); return u; }
  function clRemove(u) { const i = units.indexOf(u); if (i < 0) return; units.splice(i, 1); byId.delete(u.id); if (u.bar) { A.removeBar(u.bar); u.bar = null; }
    if (u.kind === 'minion') scene.remove(u.g); else if (u.kind === 'hero' && u !== P) { scene.remove(u.H.root); if (u.ring) scene.remove(u.ring); } }
  function clDeath(u) { if (u.kind === 'tower' || u.kind === 'nexus') SFX.play('tower', u); if (u.kind === 'jungle') { jgHide(u); return; } u.alive = false; if (u.bar) u.bar.on = false;
    if (u.kind === 'minion') { const g = u.g, t0 = G.T; zones.push({ upd: () => { const k = (G.T - t0) / .8; g.rotation.z = Math.min(1, k * 2) * 1.3; g.position.y -= .03; if (k >= 1) { clRemove(u); return true; } } }); }
    else if (u.kind === 'tower') { fx.fireBoom(pos(u), 1.2, 60, .8); fx.debris(pos(u), 8); if (P && dist(P, u) < 45) fx.addShake(.8); u.g.visible = false; const ours = P && u.team === P.team; msg(ours ? 'ป้อมทีมเราถูกทำลาย' : 'ทำลายป้อมศัตรูได้!', ours ? '#ff8a7a' : '#ffd66a'); }
    else if (u.kind === 'nexus') { fx.fireBoom(pos(u), 2, 120, 1.2); fx.addShake(1.4); u.g.visible = false; }
    else if (u.kind === 'hero') { u.dash = null; u.anim = null; u.animEnd = 0; if (u.ring) u.ring.visible = false; if (u === P && recall) recall = null; } }
  function clRevive(u) { if (u.kind === 'jungle') { jgShow(u, u.form); u.x = u.tx; u.z = u.tz; return; } u.alive = true; u.anim = null; u.animEnd = 0; u.dash = null; u.x = u.tx; u.z = u.tz; u.y = A.gy(u.x, u.z); if (u.ring) u.ring.visible = true; if (u === P) hideRecap(); if (u === P) msg('เกิดใหม่แล้ว', '#7dff9a', 1.2); }
  function clSnap(m) { if (Math.abs(m.T - G.T) > .6) G.T = m.T; score.b = m.sc[0]; score.r = m.sc[1];
    for (const d of m.d) if (!byId.has(d.id)) clMake(d);
    const seen = new Set();
    for (const r of m.u) { const u = byId.get(r[0]); if (!u) continue; seen.add(u); u.tx = r[1]; u.tz = r[2]; u.tyaw = r[3];
      if (u.fresh) { u.fresh = 0; u.x = r[1]; u.z = r[2]; u.yaw = r[3]; u.y = A.gy(u.x, u.z); }
      if (u.kind === 'hero') { if (r[23]) { const nl = r[23]; if (u.lv && nl > u.lv) { u.lv = nl; lvFx(u); } else if (u.lv !== nl) { u.lv = nl; if (u.bar) A.barMeta(u.bar, u.name, nl); } u.xpP = r[24] || 0; } u.mp = r[6]; u.max = r[7]; u.mpMax = r[8]; u.clipS = r[9]; u.sk = [r[10], r[11], r[12], r[25] || 0, r[26] || 0]; u.silEnd = r[27] ? G.T + r[27] : 0; u.shield = r[13]; u.shieldEnd = r[13] ? G.T + 1 : 0; u.invisUntil = r[14] ? G.T + .3 : 0; if (!r[5]) u.deadUntil = G.T + r[15]; u.speed = r[16] || 9; u.dy = r[17] || 0; u.spCd = r[18] || 0; u.pv = r[19] || 0; if (u === P && !(P.buffB > G.T) && r[20] > 0) msg('ได้บัฟน้ำเงิน · คูลดาวน์ลด 20% มานาฟื้นเร็ว', '#9fd0ff', 2.5); if (u === P && !(P.buffR > G.T) && r[21] > 0) msg('ได้บัฟแดง · ตีติดไฟและทำให้ศัตรูช้า', '#ff9a8a', 2.5); u.buffB = r[20] ? G.T + r[20] : 0; u.buffR = r[21] ? G.T + r[21] : 0; u.dragonEnd = r[22] ? G.T + r[22] : 0; }
      if (u.kind === 'jungle') { if (r[6]) u.max = r[6]; u.form = r[7] || 0; }
      const hp = r[4]; if (hp !== u.hp) { const hit = hp < u.hp; if (hit && u.kind === 'hero' && hp > 0 && u.hp - hp >= (u.max || 1) * .06 && G.T - (u.hurtT || -9) > 1.4) { u.hurtT = G.T; vocal(u, 'hurt', u === P ? 1 : .75); } u.hp = hp; syncBar(u, hit); } else if (u.kind === 'hero') syncBar(u);
      const al = !!r[5]; if (u.alive && !al) clDeath(u); else if (!u.alive && al) clRevive(u); }
    for (let i = units.length - 1; i >= 0; i--) { const u = units[i]; if (u.kind === 'tower' || u.kind === 'nexus' || u.kind === 'jungle' || u === P || seen.has(u)) continue; clRemove(u); } }
  function clRc(u) { if (!P || dist(P, u) > 60) return; const t0 = G.T; u.rcT = t0;
    fx.magicCircle(() => (u.rcT === t0 && u.alive && G.T - t0 < 6.05) ? pos(u) : V3(500, -60, 500), { dur: 6.05, size: 7.5, col: u.team === 'b' ? '#7fd0ff' : '#ff9a7a', i: 1, ramp: true, drawIn: .9, fadeOut: .06 }); }
  function clHeroAnim(u, dt, mv) { const H = u.H; H.root.position.set(u.x, u.y, u.z); H.root.rotation.y = u.yaw || 0;
    const op = u.invisUntil > G.T ? (P && u.team === P.team ? .35 : 0) : 1; for (const m of H.mats) m.opacity = op; H.root.visible = op > 0;
    if (u.ring) { u.ring.position.set(u.x, u.y + .08, u.z); u.ring.visible = op > 0 && u.alive; }
    const cs = u.clipS, isRun = c => String(Array.isArray(c) ? c[0] : c || '').indexOf('Running') === 0;
    const clip = !u.alive ? 'Death_A' : AN.busy(u) ? u.anim : u === P ? (mv ? ['Running_A', 1.1] : isRun(cs) ? H.idle : cs || H.idle) : cs || H.idle;
    try { A.setClip(H, clip); } catch (e) { A.setClip(H, H.idle); } mixUp(u, H, dt); if (H.carry) A.doCarry(H, 1, dt); }
  function clUpdate(dt, rdt) { G.T += dt;
    for (let i = timers.length - 1; i >= 0; i--) if (G.T >= timers[i].t) { const f = timers[i].fn; timers.splice(i, 1); try { f(); } catch (e) { console.warn('game timer', e); } }
    for (let i = zones.length - 1; i >= 0; i--) if (zones[i].upd()) zones.splice(i, 1);
    let dx = 0, dz = 0, moving = false;
    if (P && P.alive && !P.dash && !over) { const k = A.keys, jv = A.jv, ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + jv.x, iz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + jv.y, len = Math.hypot(ix, iz);
      if (len > .1) { const th = A.WK.th, kk = Math.min(1, len) / len, c = Math.cos(th), s = Math.sin(th); dx = (ix * c + iz * s) * kk; dz = (-ix * s + iz * c) * kk; moving = true; if (recall) cancelRecall(); } }
    if (recall && G.T - recall.t0 > 6.3) recall = null;
    const atk = !!(atkHeld || A.keys.Space) && !!P && P.alive && !over; if (atk && recall) cancelRecall();
    netInT -= dt; const lk = SET.tapLock && LOCK && LOCK.alive ? LOCK.id || 0 : 0, sig = r1(dx) + ',' + r1(dz) + ',' + (atk ? 1 : 0) + ',' + (SET.pri || 'hero') + ',' + lk;
    if (P && netInT <= 0 && (sig !== netLastIn || netInT < -.4)) { G.net.api.send({ t: 'in', mx: r1(dx), mz: r1(dz), atk: atk ? 1 : 0, pri: SET.pri || 'hero', lk }); netLastIn = sig; netInT = .066; }
    for (const u of units) { if (u.kind === 'tower' || u.kind === 'nexus' || u.tx === undefined) continue;
      if (u.kind === 'hero') { for (let i = 0; i < 5; i++) u.sk[i] = Math.max(0, (u.sk[i] || 0) - dt); u.spCd = Math.max(0, (u.spCd || 0) - dt); }
      const ox = u.x, oz = u.z;
      if (u.dash) { const d = u.dash, k = Math.min(1, (G.T - d.t0) / d.dur); u.x = d.fx + (d.tx - d.fx) * k; u.z = d.fz + (d.tz - d.fz) * k; u.y = A.gy(u.x, u.z) + Math.sin(k * Math.PI) * d.arc; if (k >= 1) { u.dash = null; try { d.onEnd && d.onEnd(); } catch (e) { } } }
      else if (u === P && P.alive) { if (moving) { const sp = (P.speed || 9) * dt, nx = P.x + dx * sp, nz = P.z + dz * sp; [P.x, P.z] = A.slide ? A.slide(P.x, P.z, nx, nz) : [nx, nz]; if (!AN.busy(P)) P.yaw = A.angLerp(P.yaw, Math.atan2(dx, dz), Math.min(1, dt * 14)); }
        const e = Math.hypot(P.tx - P.x, P.tz - P.z); if (e > 12) { P.x = P.tx; P.z = P.tz; } else if (!moving || e > 3) { const k = Math.min(1, dt * (moving ? 2.5 : 6)); P.x += (P.tx - P.x) * k; P.z += (P.tz - P.z) * k; }
        if (!moving && !AN.busy(P)) P.yaw = A.angLerp(P.yaw, P.tyaw, Math.min(1, dt * 8)); P.y = A.gy(P.x, P.z) + (P.dy || 0); }
      else { const e = Math.hypot(u.tx - u.x, u.tz - u.z), k = e > 10 ? 1 : Math.min(1, dt * 12); u.x += (u.tx - u.x) * k; u.z += (u.tz - u.z) * k; if (u.kind === 'minion' || !AN.busy(u)) u.yaw = A.angLerp(u.yaw || 0, u.tyaw, Math.min(1, dt * 12)); u.y = A.gy(u.x, u.z) + (u.dy || 0); }
      const mv = Math.hypot(u.x - ox, u.z - oz) / Math.max(dt, 1e-3);
      if (u.kind === 'minion') { if (u.alive) animMinion(u, mv > .8, dt); } else if (u.kind === 'hero') clHeroAnim(u, dt, u === P ? moving : mv > 1.2);
      else if (u.kind === 'jungle' && u.g) { if (u.passive) { u.x = u.g.position.x; u.z = u.g.position.z; } else if (u.alive) { u.g.position.x = u.x; u.g.position.z = u.z; if (u.sub === 'small') u.g.rotation.y = u.yaw || 0; } } }
    for (const u of units) { if (!u.bar) continue; u.bar.on = u.alive && !(u.kind === 'hero' && P && u.team !== P.team && u.invisUntil > G.T); if (!u.alive) continue; u.bar.p.set(u.x, u.y + (u.bh || 4), u.z); u.bar.op = u.kind === 'tower' && !hittable(u) ? .55 : 1; }
    if (P) { applyItems(); updAim(); if (mmLook) A.camFollow(mmLook.x, A.gy(mmLook.x, mmLook.z), mmLook.z, rdt); else A.camFollow(P.x, P.y, P.z, rdt); updHud(dt); } }
  function netClientMsg(m) { if (!m || !G.on) return; const U = id => byId.get(id);
    if (m.t === 'S') clSnap(m);
    else if (m.t === 'a') { const u = U(m.u); if (!u || !u.alive || u.kind !== 'hero') return; const tg = m.tg ? U(m.tg) : null; u.yaw = m.y; try { heroAttack0(u, tg && tg.alive ? tg : null); } catch (e) { console.warn('replay atk', e); } }
    else if (m.t === 'k') { const u = U(m.u); if (!u || !u.alive || u.kind !== 'hero' || !SK[u.kit]) return; let at = m.tg ? U(m.tg) : null; if (!at && m.at) at = fakePt(m.at[0], m.at[1]);
      u.yaw = m.y; u.forceT = at; try { SK[u.kit][m.i](u); } catch (e) { console.warn('replay skill', e); } u.forceT = null; setAnim(SK_CLIP[u.kit][m.i], m.i === 0 && u.kit === 'fighter' ? 2.2 : .7, u);
      const mt = (A.HD[u.hi] || {}).sk; if (mt && mt[m.i + 1][0] === 'อัลติ' && P && dist(u, P) < 34) A.popText(u.x - 1, u.y + 6.2, u.z, mt[m.i + 1][1], u.team === 'b' ? '#9fd0ff' : '#ff9a8a'); }
    else if (m.t === 's') { const u = U(m.u), tg = U(m.tg); if (!u || !tg) return; if (u.kind === 'jungle') { jgFx(u, tg, null); return; }
      if (u.kind === 'minion') { u.lunge = .25; if (u.type !== 'm') { const a = pos(u, u.type === 'c' ? 1.4 : 2), b = pos(tg, (tg.bh || 3) * .45), c = u.type === 'c' ? '#ffb070' : '#fff1b0'; fx.fxBall(a, b, c, Math.max(.12, dist(u, tg) / (u.type === 'c' ? 26 : 45)), u.type === 'c' ? .35 : .14, () => { if (u.type === 'c') fx.boom(b, '#ff9a4a', 1.5); }); } }
      else { const a = pos(u, u.kind === 'tower' ? 11.2 : 8), b = pos(tg, (tg.bh || 3) * .5), c = u.team === 'b' ? '#7fd0ff' : '#ff8a6a'; fx.fxBall(a, b, c, Math.max(.2, a.distanceTo(b) / 32), .55, () => { fx.fxHit(b, c, .7); if (tg === P) fx.addShake(.25); }); } }
    else if (m.t === 'rcp') { showRecap(m.r, m.rt); }
    else if (m.t === 'bt') { const u = U(m.u); if (u) { sayU(u, m.k); if (m.s !== undefined) u.order = { s: m.s, x: m.x, z: m.z, until: G.T + (m.d || 8) }; } }
    else if (m.t === 'bm') { msg(m.s, m.c || '#9fd0ff', 2); }
    else if (m.t === 'em') { const u = U(m.u); if (u && u !== P) showEmote(u, m.e); }
    else if (m.t === 'pg') { showPing(m.s, m.x, m.z, U(m.u) || null); }
    else if (m.t === 'd') { const u = byId.get(m.i); if (u) dmgPop(u, m.v, ['phy', 'mag', 'true'][m.k] || 'phy', m.c, m.a, !!m.me); }
    else if (m.t === 'g') { A.shop().addGold(m.v); A.popText(m.x + .8, A.gy(m.x, m.z) + 4.2, m.z, '+' + m.v + ' ทอง', '#ffd66a'); if (m.lh) kills++; }
    else if (m.t === 'kf') { if (!P) return; killSnd(U(m.v) || { team: m.vt }, U(m.k)); if (m.v === P.id) msg('ถูก ' + (m.kn || 'ป้อม / ครีป') + ' กำจัด', '#ff8a7a'); else if (m.k === P.id) msg('คุณกำจัด ' + m.vn + '!', '#ffd66a');
      else if (m.vt !== P.team) msg((m.kn ? m.kn + ' (ทีมเรา) ' : 'ทีมเรา') + 'กำจัด ' + m.vn, '#bfe6ff', 1.8); else msg(m.vn + ' (ทีมเรา) ถูก' + (m.kn ? ' ' + m.kn + ' ' : '') + 'กำจัด', '#ff9a8a', 1.8); }
    else if (m.t === 'rc') { const u = U(m.u); if (u) clRc(u); } else if (m.t === 'rcx') { const u = U(m.u); if (u) { u.rcT = null; if (u === P) recall = null; } }
    else if (m.t === 'sp') { const u = U(m.u); if (!u) return; const ox = u.x, oz = u.z; if (m.id === 'flicker' && m.ex) { u.x = u.tx = m.ex[0]; u.z = u.tz = m.ex[1]; u.y = A.gy(u.x, u.z); } spellFx(u, m.id, m.ex, ox, oz); }
    else if (m.t === 'jk') jgMsg(m.sub, m.tm);
    else if (m.t === 'm') msg(m.s, m.c || '#bfe6ff', 3);
    else if (m.t === 'end') { if (!over) endGame(!!P && m.w === P.team, Array.isArray(m.st) ? m.st : null); } }
  function netLost() { if (!G.on || over || !hud) return; over = true; const ov = document.createElement('div'); ov.className = 'gov';
    const canRe = NC() && G.lastRoom; ov.innerHTML = `<div class="gcard"><h2>การเชื่อมต่อหลุด</h2><p>${NC() ? 'เน็ตหลุด หรือหัวห้องออกจากเกม' + (canRe ? ' · ระหว่างนี้บอทเล่นแทนคุณ' : '') : 'การเชื่อมต่อขาด'}</p><p data-rerr style="color:#ff9a8a;min-height:1em"></p>${canRe ? '<button class="ggo" data-re>กลับเข้าเกม</button>' : ''}<button class="ggo2" data-out>ออก</button></div>`;
    hud.appendChild(ov); ov.querySelector('[data-out]').onclick = () => stop(true);
    const rb = ov.querySelector('[data-re]'); if (rb) rb.onclick = async () => { rb.disabled = true; rb.textContent = 'กำลังเชื่อมต่อ…'; const er = ov.querySelector('[data-rerr]'); er.textContent = '';
      try { const N = await loadNet(); let c2 = null, ok = false; const nmx = P ? P.name : 'ผู้เล่น';
        c2 = await N.join(G.lastRoom, { onData: m => { if (m && m.t === 'go' && !ok) { ok = true; stop(false); startClient(m, c2, c2.id); } else if (m && m.t === 'full' && !ok) { er.textContent = 'ห้องนี้ไม่มีที่ว่างสำหรับคุณแล้ว'; rb.disabled = false; rb.textContent = 'ลองอีกครั้ง'; } else if (ok) netClientMsg(m); }, onClose: () => { if (ok) netLost(); } });
        c2.send({ t: 'hi', name: nmx, hi: G.heroIdx, sp: mySpell, cid: CID, re: 1 });
        setTimeout(() => { if (!ok && document.body.contains(ov)) { er.textContent = 'หัวห้องไม่ตอบ (เกมอาจจบไปแล้ว)'; rb.disabled = false; rb.textContent = 'ลองอีกครั้ง'; try { c2.close(); } catch (e) { } } }, 8000); }
      catch (e) { er.textContent = netErr(e); rb.disabled = false; rb.textContent = 'ลองอีกครั้ง'; } }; }
  const netErr = e => { const t = e && (e.type || e.message); if (t === 'peer-unavailable') return 'ไม่พบห้องนี้ ตรวจรหัสอีกครั้ง (หรือหัวห้องปิดห้องไปแล้ว)'; if (t === 'load') return 'โหลดระบบออนไลน์ไม่ได้ ตรวจอินเทอร์เน็ต';
    if (t === 'timeout') return 'เชื่อมต่อไม่สำเร็จ (หมดเวลา) · เน็ตนี้อาจบล็อกการเชื่อมต่อ ลองใช้เน็ตมือถือ'; if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') return 'ต่อระบบจับคู่ไม่ได้ · ลองเปลี่ยนเน็ต (Wi-Fi บริษัทอาจบล็อก)';
    if (t === 'browser-incompatible') return 'เบราว์เซอร์นี้เล่นออนไลน์ไม่ได้'; return 'เชื่อมต่อไม่สำเร็จ (' + t + ')'; };
  /* ---------- play menu, rooms and hero pick ---------- */
  function pick() { const spRow = () => `<p style="margin:6px 0 4px">สกิลชาเลนเจอร์ (เลือก 1)</p><div class="gspl">${SPELLS.map(s => `<button class="${s.id === mySpell ? 'on' : ''}" data-sp="${s.id}" title="${s.d}"><i>${icon(s.id)}</i><span>${s.n}<small>${s.cd} วิ · ${s.d}</small></span></button>`).join('')}</div>`;
    const ov = document.createElement('div'); ov.className = 'gh'; let sel = G.heroIdx, mode = 'menu', pnl = null, icat = 'all', upd = '', busyK = '', stage = null, L = null, conn = null, me = null, err = '', busy = false, live = false, route = null, flash = '';
    let nm = (() => { try { return localStorage.getItem('tv_name') || ''; } catch (e) { return ''; } })() || 'ผู้เล่น';
    const qRoom = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); let code0 = qRoom;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const grid = () => `<div class="gpk">${A.HD.map((h, i) => `<button class="${i === sel ? 'on' : ''}" data-h="${i}"><i style="background:${h.c}"></i>${h.n}<small>${h.r.split(' · ')[0]}</small></button>`).join('')}</div>`;
    const nameBox = () => `<label class="gname">ชื่อของคุณ <input data-name maxlength="12" value="${esc(nm)}" autocomplete="off"></label>`;
    const errP = () => err ? `<p class="gerr">${esc(err)}</p>` : '';
    let hsH = null; const saveSp = sp => { mySpell = sp; try { localStorage.setItem('tv_spell', sp); } catch (e) { } };
    const openSel = (lobby, browse, trial) => { stg(false); ov.style.display = 'none'; hsH = heroSelect(A, { hero: sel, spell: mySpell, spells: SPELLS, icon, skin: skinOf, onSkin: (hi, sk) => { setSkin(hi, sk); if (L && conn && me !== 'host') conn.send({ t: 'psk', sk }); else if (L && me === 'host') { L.players[0].sk = sk; } }, onHero: i => { try { { const k0 = (A.HD[i] || A.HD[0]).kit, k = VKIT[k0] || k0; if (VOK.has(k)) SFX.vox(k, 'eff', null, 1); else SFX.play(k0 === 'dragon' ? 'fireCast' : k0 === 'bat' ? 'zap' : 'whoomp'); } } catch (e) { } }, title: lobby ? 'เลือกฮีโร่ · ห้อง ' + L.code : trial ? 'ทดลองฮีโร่' : browse ? 'ฮีโร่ทั้งหมด' : 'เลือกฮีโร่', startLabel: trial ? 'เริ่มทดลอง' : lobby || browse ? 'ยืนยัน' : 'เริ่มเกม',
        onTrial: lobby || browse || trial ? null : (hi, sp) => { hsH = null; sel = hi; saveSp(sp); G.heroIdx = sel; kill(); G.trialNext = true; start(sel); },
        bots: lobby || browse || trial ? null : { cfg: BOTCFG, diff: DIFF, onChange: c => { try { localStorage.setItem('tv_bots', JSON.stringify(c)); } catch (e) { } } }, sub: lobby ? 'บอทเติมช่องว่าง: ' + (DIFF[L.diff] ? DIFF[L.diff].n : '') : '',
        onBack: () => { hsH = null; ov.style.display = ''; if (!lobby) mode = 'menu'; draw(); },
        onStart: (hi, sp) => { hsH = null; sel = hi; saveSp(sp); G.heroIdx = sel; if (trial) { kill(); G.trialNext = true; start(sel); return; } if (browse) { ov.style.display = ''; draw(); return; } if (!lobby) { kill(); start(sel); return; } ov.style.display = '';
          if (L) { if (me === 'host') { L.players[0].hi = sel; L.players[0].sp = mySpell; L.players[0].sk = skinOf(sel); pushL(); } else if (conn) { conn.send({ t: 'pk', hi: sel }); conn.send({ t: 'psp', sp: mySpell }); conn.send({ t: 'psk', sk: skinOf(sel) }); } } draw(); } }); };
    const close = () => { if (hsH) { hsH.close(); hsH = null; } if (conn) { try { conn.close(); } catch (e) { } conn = null; } };
    const stg = on => { if (on) { const el = ov.querySelector('[data-stage]'); if (!el) return; try { if (!stage) stage = heroStage(A); stage.attach(el); stage.hero(A.HD[sel].kit, A.HD[sel].c, skinOf(sel)); } catch (e) { console.warn('home stage', e); stage = null; } } else if (stage) { stage.close(); stage = null; } };
    const kill = () => { stg(false); ov.remove(); };
    const draw = () => { let h = ''; A.home.enter();
      if (mode === 'menu') { SFX.music(true); homeCSS(); ov.className = 'hm'; ov.innerHTML = homeHTML({ nm, hero: A.HD[sel], spell: SPD[mySpell] ? { id: mySpell, n: SPD[mySpell].n } : SPELLS[0], spells: SPELLS, icon, code: code0, busy: busy ? busyK : '', err, pnl, icat, S: A.settings, aim: SET, ver: A.appv, upd, nHero: A.HD.length, gm: MODE, map: DMK ? 'demon' : 'asni' }); if (ov.style.display !== 'none') stg(true); return; }
      ov.className = 'gh'; stg(false);
      if (mode === 'menu') h = `<h2>เล่นเกม</h2>${nameBox()}<div class="gmode"><button data-m="bot"><b>เล่นกับบอท</b><span>เล่นคนเดียว 5 ต่อ 5</span></button><button class="gold" data-m="host"><b>${busy ? 'กำลังสร้างห้อง…' : 'สร้างห้องออนไลน์'}</b><span>ได้รหัส 5 ตัว ส่งให้เพื่อน</span></button><button data-m="join"><b>เข้าห้องด้วยรหัส</b><span>กรอกรหัสที่เพื่อนส่งมา</span></button></div>${errP()}<button class="ggo2" data-x>ยกเลิก</button>`;
      else if (mode === 'bot') h = `<h2>เลือกฮีโร่</h2><p>5 ต่อ 5 · คุณ + บอททีมฟ้า 4 ตัว ปะทะบอททีมแดง 5 ตัว · บอทแบ่งเลนตามสายเอง</p>${grid()}${spRow()}
        ${[['b', 'บอททีมเรา'], ['r', 'บอทศัตรู']].map(([tm, lb]) => `<div class="gdf"><span>${lb}</span>${Object.keys(DIFF).map(k => `<button class="${BOTCFG[tm] === k ? 'on' : ''}" data-df="${tm}:${k}">${DIFF[k].n}</button>`).join('')}</div>`).join('')}
        <button class="ggo" data-go>${A.RIG.all ? 'เริ่มเกม' : 'กำลังโหลดตัวละคร…'}</button><button class="ggo2" data-back>กลับ</button>
        <p class="gkeys">คอม: WASD เดิน · Space ตี (กดค้าง) · 1 2 3 สกิล · B วาป · ล้อเมาส์ซูม — มือถือ: จอยซ้าย ปุ่มขวา</p>`;
      else if (mode === 'join') h = `<h2>เข้าห้องด้วยรหัส</h2>${nameBox()}<input class="gcodein" data-code maxlength="5" placeholder="รหัส 5 ตัว" value="${esc(code0)}" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="ggo" data-join>${busy ? 'กำลังเชื่อมต่อ…' : 'เข้าห้อง'}</button>${errP()}<button class="ggo2" data-back>กลับ</button>`;
      else if (mode === 'lobby') { const host = me === 'host';
        if (!L) h = `<h2>กำลังเข้าห้อง…</h2><p>รอข้อมูลห้องจากหัวห้อง</p><button class="ggo2" data-leave>ออกจากห้อง</button>`;
        else { const team = tm => { const ps = L.players.filter(p => p.team === tm); let r = ''; for (let k = 0; k < (L.mode === 3 ? 3 : 5); k++) { const p = ps[k]; r += p ? `<div class="gslot${p.id === me ? ' me' : ''}">${esc(p.name)}${p.id === 'host' ? ' <em>หัวห้อง</em>' : ''}${p.id === me ? ' <em>คุณ</em>' : ''}<small>${esc((A.HD[p.hi] || A.HD[0]).n)}</small></div>` : `<div class="gslot bot">บอท<small>ว่าง</small></div>`; } return r; };
          h = `<h2>ห้องออนไลน์ · ${L.mode === 3 ? '3 ต่อ 3 เลนเดียว' : '5 ต่อ 5 สามเลน'}</h2><p>รหัสห้อง · ส่งให้เพื่อนกรอกในหน้า "เข้าห้องด้วยรหัส"</p><div class="gcode">${[...L.code].map(c => `<i>${c}</i>`).join('')}</div>
            <div class="grow2"><button data-share>${flash || 'แชร์ / คัดลอกรหัส'}</button>${!host ? '<button data-team>ย้ายทีม</button>' : ''}</div>
            <div class="gteams"><div class="gtb"><b>ทีมฟ้า</b>${team('b')}</div><div class="gtr"><b>ทีมแดง</b>${team('r')}</div></div>
            <div class="grow2"><button data-pickh style="border-color:#d4ab4e;min-height:46px"><b style="color:#ffe6a0">${esc(A.HD[sel].n)}</b> · ${esc(SPD[mySpell].n)} · แตะเพื่อเลือกฮีโร่</button></div>
            ${host ? `<div class="gdf"><span>บอทเติมช่องว่าง</span>${Object.keys(DIFF).map(k => `<button class="${L.diff === k ? 'on' : ''}" data-ld="${k}">${DIFF[k].n}</button>`).join('')}</div>` : `<p>บอทเติมช่องว่าง: ${DIFF[L.diff] ? DIFF[L.diff].n : 'ปกติ'}</p>`}
            ${host ? `<button class="ggo" data-start>${A.RIG.all ? 'เริ่มเกม' : 'กำลังโหลดตัวละคร…'}</button>` : `<p class="gwait">รอหัวห้องกดเริ่มเกม…</p>`}
            ${errP()}<button class="ggo2" data-leave>ออกจากห้อง</button>`; } }
      ov.innerHTML = `<div class="gov"><div class="gcard">${h}</div></div>`; };
    const pushL = () => { if (conn && me === 'host') conn.bcast({ t: 'L', L }); draw(); };
    const lobbyH = (pid, m) => { if (!L || !m) return; let p = L.players.find(x => x.id === pid);
      if (m.t === 'hi') { if (!p) { const TC = L.mode === 3 ? 3 : 5; if (L.players.length >= TC * 2) { conn.send(pid, { t: 'full' }); return; } const nb = L.players.filter(x => x.team === 'b').length, nr = L.players.length - nb;
          p = { id: pid, name: String(m.name || 'ผู้เล่น').slice(0, 12), team: nb <= nr && nb < TC ? 'b' : nr < TC ? 'r' : 'b', hi: Math.abs(m.hi | 0) % A.HD.length, sp: SPD[m.sp] ? m.sp : 'flicker', cid: typeof m.cid === 'string' ? m.cid.slice(0, 24) : '', sk: Math.max(0, Math.min(3, m.sk | 0)) }; L.players.push(p); } }
      else if (!p) return;
      else if (m.t === 'pk') p.hi = Math.abs(m.hi | 0) % A.HD.length;
      else if (m.t === 'psp') { if (SPD[m.sp]) p.sp = m.sp; }
      else if (m.t === 'psk') p.sk = Math.max(0, Math.min(3, m.sk | 0));
      else if (m.t === 'tm') { const to = p.team === 'b' ? 'r' : 'b'; if (L.players.filter(x => x.team === to).length < (L.mode === 3 ? 3 : 5)) p.team = to; }
      pushL(); };
    const lobbyC = (_, m) => { if (!m) return; if (m.t === 'L' && m.L && (m.L.map === 'demon') !== DMK) { /* the host plays the other map: reload into it and rejoin */ try { conn.close && conn.close(); } catch (er) { } try { localStorage.setItem('tv_map', m.L.map); } catch (er) { } const u = new URL(location.href); u.searchParams.set('map', m.L.map); u.searchParams.set('room', L0code()); u.searchParams.set('aj', '1'); location.href = u.toString(); return; }
      if (m.t === 'L') { L = m.L; const mine = L.players.find(p => p.id === me); if (mine) { sel = mine.hi; if (SPD[mine.sp]) mySpell = mine.sp; } draw(); }
      else if (m.t === 'full') { err = 'ห้องเต็มแล้ว (10 คน)'; close(); L = null; mode = 'menu'; draw(); }
      else if (m.t === 'go') { live = true; if (hsH) { hsH.close(); hsH = null; } kill(); route = (__, mm) => netClientMsg(mm); startClient(m, conn, me); } };
    const lostC = () => { if (live) { netLost(); return; } conn = null; L = null; if (document.body.contains(ov)) { err = 'หลุดจากห้อง หรือหัวห้องปิดห้องแล้ว'; mode = 'menu'; draw(); } };
    const leaveH = pid => { if (live) { netLeave(pid); return; } if (!L) return; L.players = L.players.filter(p => p.id !== pid); pushL(); };
    const doHost = async () => { if (busy) return; busyK = 'host'; busy = true; err = ''; draw();
      try { const N = await loadNet(); let api = null, code = '';
        for (let k = 0; k < 3 && !api; k++) { code = N.newCode(); try { api = await N.host(code, { onData: (pid, m) => route && route(pid, m), onLeave: pid => leaveH(pid), onError: e => console.warn('net', e && e.type) }); } catch (e) { if (!(e && e.type === 'unavailable-id')) throw e; } }
        if (!api) throw { type: 'server-error' }; conn = api; me = 'host'; L = { code, diff: BOTCFG.r, mode: MODE, map: DMK ? 'demon' : 'asni', players: [{ id: 'host', name: nm, team: 'b', hi: sel, sp: mySpell, sk: skinOf(sel) }] }; mode = 'lobby'; route = lobbyH; }
      catch (e) { err = netErr(e); } busy = false; draw(); };
    const L0code = () => code0;
    const doJoin = async code => { if (busy) return; busyK = 'join'; code0 = code; if (!/^[A-Z0-9]{5}$/.test(code)) { err = 'รหัสห้องต้องมี 5 ตัว'; draw(); return; } busy = true; err = ''; draw();
      try { const N = await loadNet(); conn = await N.join(code, { onData: m => route && route(null, m), onClose: () => lostC() }); me = conn.id; L = null; mode = 'lobby'; route = lobbyC; G.lastRoom = code; conn.send({ t: 'hi', name: nm, hi: sel, sp: mySpell, cid: CID, sk: skinOf(sel) }); }
      catch (e) { err = netErr(e); conn = null; } busy = false; draw(); };
    if (qRoom && new URLSearchParams(location.search).get('aj') === '1' && !G.ajDone) { G.ajDone = true; setTimeout(() => doJoin(qRoom), 400); }
    const startNet = () => { if (!A.RIG.all || !conn) return; live = true; const players = L.players.map(p => ({ ...p })); conn.bcast({ t: 'go', players, diff: L.diff, mode: L.mode || 5 }); G.nextMode = L.mode || 5; route = (pid, m) => netHostMsg(pid, m); kill();
      G.net = { host: true, api: conn, me: 'host', players }; start(players[0].hi, players.filter(p => p.id !== 'host'), L.diff, nm); };
    const share = () => { const url = 'https://songka2534-lang.github.io/street-brawl/moba/?room=' + L.code, text = 'มาเล่น Asni Valley ด้วยกัน รหัสห้อง ' + L.code;
      const ok = () => { flash = 'คัดลอกแล้ว'; draw(); setTimeout(() => { flash = ''; if (document.body.contains(ov)) draw(); }, 1600); };
      if (navigator.share) navigator.share({ title: 'Asni Valley', text, url }).catch(() => { }); else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(ok, () => { flash = 'รหัส ' + L.code; draw(); }); else { flash = 'รหัส ' + L.code; draw(); } };
    draw(); document.body.appendChild(ov); if (G.trialPick) { G.trialPick = false; openSel(false, false, true); }
    ov.addEventListener('input', e => { const t = e.target; if (t.matches('[data-name]')) { nm = t.value.trim().slice(0, 12) || 'ผู้เล่น'; try { localStorage.setItem('tv_name', nm); } catch (er) { } } if (t.matches('[data-vol]')) { A.settings.vol = +t.value; const b = ov.querySelector('[data-volv]'); if (b) b.textContent = t.value; } if (t.matches('[data-vk]')) { const k = t.dataset.vk; A.settings.setVol(k, +t.value); SFX.applyVol(); const b = ov.querySelector(`[data-vkv="${k}"]`); if (b) b.textContent = t.value; } if (t.matches('[data-name]')) { const av = ov.querySelector('.av'); if (av) av.textContent = (nm.charAt(0) || 'P').toUpperCase(); } if (t.matches('[data-code]')) { const v = t.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); if (v !== t.value) t.value = v; code0 = v; } });
    ov.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-code]')) doJoin(e.target.value); });
    ov.addEventListener('click', e => { const q = s => e.target.closest(s);
      if (e.target.matches && e.target.matches('[data-dim]')) { pnl = null; draw(); return; }
      const pn = q('[data-pnl]'); if (pn) { const k = pn.dataset.pnl; if (k === 'heroes') openSel(false, true); else if (k === 'trial') openSel(false, false, true); else if (k === 'map') { close(); kill(); A.home.mapView(); } else { pnl = k; draw(); } return; }
      if (q('[data-pclose]')) { pnl = null; draw(); return; }
      const as = q('[data-aimset]'); if (as) { const [k, v] = as.dataset.aimset.split(':'); SET[k] = v === '1' ? true : v === '0' ? false : v; saveSet(); draw(); return; }
      const st = q('[data-set]'); if (st) { const [k, v] = st.dataset.set.split(':'); A.settings[k] = k === 'gfx' ? +v : v === '1'; draw(); return; }
      const icq = q('[data-icat]'); if (icq) { icat = icq.dataset.icat; draw(); return; }
      if (q('[data-upd]')) { upd = 'กำลังตรวจ…'; draw(); A.settings.checkUpdate().then(rr => { upd = rr === 'latest' ? 'ล่าสุดแล้ว' : rr === 'new' ? 'กำลังอัปเดต…' : 'ตรวจไม่ได้ ลองใหม่'; if (document.body.contains(ov)) draw(); }); return; }
      const b = q('[data-h]'); if (b) { sel = +b.dataset.h; if (mode === 'lobby' && L) { if (me === 'host') { L.players[0].hi = sel; pushL(); } else conn && conn.send({ t: 'pk', hi: sel }); } draw(); return; }
      const sp = q('[data-sp]'); if (sp) { mySpell = sp.dataset.sp; try { localStorage.setItem('tv_spell', mySpell); } catch (er) { } if (mode === 'lobby' && L) { if (me === 'host') { L.players[0].sp = mySpell; pushL(); } else conn && conn.send({ t: 'psp', sp: mySpell }); } draw(); return; }
      const df = q('[data-df]'); if (df) { const [tm, k] = df.dataset.df.split(':'); BOTCFG[tm] = k; try { localStorage.setItem('tv_bots', JSON.stringify(BOTCFG)); } catch (er) { } draw(); return; }
      const ld = q('[data-ld]'); if (ld && L) { L.diff = ld.dataset.ld; pushL(); return; }
      const mpb = q('[data-map]'); if (mpb) { const k = mpb.dataset.map; if ((k === 'demon') !== DMK) { try { localStorage.setItem('tv_map', k); } catch (er) { } const u = new URL(location.href); u.searchParams.set('map', k); location.href = u.toString(); } return; }
      const gmb = q('[data-gm]'); if (gmb) { MODE = +gmb.dataset.gm === 3 ? 3 : 5; try { localStorage.setItem('tv_mode', String(MODE)); } catch (er) { } draw(); return; }
      const md = q('[data-m]'); if (md) { err = ''; const k = md.dataset.m; if (k === 'host') doHost(); else if (k === 'bot') openSel(false); else { mode = k; draw(); } return; }
      if (q('[data-pickh]')) { openSel(true); return; }
      if (q('[data-back]')) { err = ''; mode = 'menu'; draw(); return; }
      if (q('[data-x]')) { close(); kill(); return; }
      if (q('[data-join]')) { const i = ov.querySelector('[data-code]'); doJoin(i ? i.value : ''); return; }
      if (q('[data-team]')) { conn && conn.send({ t: 'tm' }); return; }
      if (q('[data-share]')) { share(); return; }
      if (q('[data-start]')) { startNet(); return; }
      if (q('[data-leave]')) { close(); L = null; me = null; route = null; mode = 'menu'; draw(); return; }
      if (q('[data-go]')) { if (!A.RIG.all) return; kill(); start(sel); } });
    const wait = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(wait); if (A.RIG.all) { if (mode === 'bot' || (mode === 'lobby' && me === 'host')) draw(); clearInterval(wait); } }, 500); }
  /* ---------- lifecycle ---------- */

  /* ---------- hero trial: Lv 15, three training dummies in front of the blue base, no waves, towers idle ---------- */
  const DUMMY = [{ k: 'stand', kit: 'skwar', n: 'หุ่นยืน', hp: 6000 }, { k: 'walk', kit: 'skxbow', n: 'หุ่นเดิน', hp: 3500 }, { k: 'fight', kit: 'skrogue', n: 'หุ่นตีกลับ', hp: 4000 }];
  function trialSetup() { bots = []; score = { b: 0, r: 0 }; const fb = A.FOUNT.b, L = Math.hypot(fb[0], fb[1]) || 1, dx = -fb[0] / L, dz = -fb[1] / L, px = -dz, pz = dx;
    const spot = (a, s) => { let x = fb[0] + dx * a + px * s, z = fb[1] + dz * a + pz * s; for (let i = 0; i < 12 && A.free && !A.free(x, z); i++) { x += dx * 1.5; z += dz * 1.5; } return [x, z]; };
    G.trial.c = spot(52, 0); G.trial.dir = [dx, dz, px, pz]; const at = [spot(52, -5), spot(57, 0), spot(52, 5)];
    DUMMY.forEach((d, i) => { const hi = Math.max(0, A.HD.findIndex(h => h.kit === d.kit)), b = makeBot(hi, 'r', { name: d.n }); b.dummy = d.k; b.home = at[i]; b.x = at[i][0]; b.z = at[i][1]; b.y = A.gy(b.x, b.z);
      b.max = d.hp; b.hp = d.hp; b.base.hp = d.hp; b.spell = null; b.wdir = 1; units.push(b); bots.push(b); syncBar(b); });
    const [sx, sz] = spot(44, 0); P.x = sx; P.z = sz; P.y = A.gy(sx, sz); P.yaw = Math.atan2(dx, dz);
    for (let n = 0; n < 40 && (P.lv || 1) < LVMAX; n++) addXP(P, XPN(P.lv || 1) / GMUL() + 1); P.hp = P.max; P.mp = P.mpMax; syncBar(P); msg('โหมดทดลอง · Lv ' + (P.lv || 1) + ' ปลดทุกสกิล', '#ffd66a', 2.4); }
  function dummyRevive(b) { b.alive = true; b.hp = b.max; b.mp = b.mpMax; b.x = b.home[0]; b.z = b.home[1]; b.y = A.gy(b.x, b.z); b.anim = null; b.animEnd = 0; b.stunEnd = 0; b.slowEnd = 0; b.burn = null; b.silEnd = 0; b.blindEnd = 0; b.shield = 0;
    b.ring.visible = true; if (b.g) b.g.visible = true; b.goal = null; b.tgt = null; syncBar(b); }
  function dummyThink(b) { const [hx, hz] = b.home, D = G.trial.dir; b.tgt = null; b.goal = null; b.recall = null;
    if (b.hp < b.max && G.T - (b.hitT || -99) > 4) { b.hp = Math.min(b.max, b.hp + b.max * .004); syncBar(b); }
    if (b.dummy === 'walk') { const tx = hx + D[2] * 6 * b.wdir, tz = hz + D[3] * 6 * b.wdir; if (Math.hypot(b.x - tx, b.z - tz) < 1) b.wdir *= -1; b.goal = [tx, tz]; b.speed = 6; return; }
    const near = P && P.alive && dist(b, P) < 9 && Math.hypot(P.x - hx, P.z - hz) < 14;
    if (b.dummy === 'fight' && near) { b.tgt = P; if (dist(b, P) > b.range + P.radius) b.goal = [P.x, P.z]; return; }
    if (Math.hypot(b.x - hx, b.z - hz) > 1.2) { b.goal = [hx, hz]; return; }
    if (P) b.yaw = Math.atan2(P.x - b.x, P.z - b.z); }
  const TCSS = `.gtri{position:absolute;top:calc(max(10px,env(safe-area-inset-top)) + 46px);left:50%;transform:translateX(-50%);width:236px;background:rgba(11,18,32,.88);border:1px solid #d4ab4e;border-radius:12px;padding:5px 10px;color:#f3ead2;font-size:12px;line-height:1.35;z-index:6}.gtri button{min-height:0;min-width:0;line-height:1.3;box-shadow:none}.gtri.min{width:auto;padding:4px 12px}.gtri.min .hd i{margin-left:10px}
.gtri .hd{display:flex;justify-content:space-between;align-items:center;font-weight:700;color:#ffe6a0;cursor:pointer}.gtri .hd i{font-style:normal;font-size:12px;color:#c9b88a}
.gtri .rw{display:flex;justify-content:space-between;align-items:center;margin-top:5px}.gtri .tg{min-width:46px;border-radius:10px;border:none;padding:3px 8px;font:inherit;font-size:12px;color:#fff;background:#4a4a5a}.gtri .tg.on{background:#2f8a4a}
.gtri .bt{display:flex;gap:6px;margin-top:6px}.gtri .bt button{flex:1;border-radius:8px;border:1px solid #3a4a6a;background:#1f2a44;color:#f3ead2;font:inherit;font-size:12px;padding:5px 0}
.gtri .dp{margin-top:6px;border-top:1px solid #3a4a6a;padding-top:5px;font-size:12px}.gtri .dp b{color:#ffd36a}.gtri.min .bd{display:none}`;
  function trialHud() { if (!document.getElementById('trialCss')) { const st = document.createElement('style'); st.id = 'trialCss'; st.textContent = TCSS; document.head.appendChild(st); }
    const el = document.createElement('div'); el.className = 'gtri pe'; const T = G.trial, tg = k => `<button class="tg${T[k] ? ' on' : ''}" data-tg="${k}">${T[k] ? 'เปิด' : 'ปิด'}</button>`;
    const draw = () => { el.innerHTML = `<div class="hd" data-min>ทดลอง · ${HD().n} Lv ${P.lv || 1}<i>${T.open ? 'ย่อ ▴' : 'ตั้งค่า ▾'}</i></div><div class="bd"><div class="rw"><span>ไม่มีคูลดาวน์</span>${tg('nocd')}</div><div class="rw"><span>มานาไม่จำกัด</span>${tg('mana')}</div><div class="rw"><span>ไม่ตาย</span>${tg('god')}</div>
      <div class="bt"><button data-rs>รีเซ็ตหุ่น</button><button data-ch>เปลี่ยนฮีโร่</button></div><div class="dp" data-dps>ดาเมจ 5 วิ: <b>0</b> · ต่อวิ 0 · รวม 0</div></div>`; el.classList.toggle('min', !T.open); };
    draw(); hud.appendChild(el); T.el = el; T.tot = 0;
    el.addEventListener('click', e => { const b = e.target.closest('[data-tg],[data-min],[data-rs],[data-ch]'); if (!b) return; e.stopPropagation();
      if (b.dataset.tg) { T[b.dataset.tg] = !T[b.dataset.tg]; draw(); }
      else if (b.hasAttribute('data-min')) { T.open = !T.open; draw(); }
      else if (b.hasAttribute('data-rs')) { for (const d of bots) if (d.dummy) { d.alive = false; dummyRevive(d); } T.log = []; T.tot = 0; msg('รีเซ็ตหุ่นแล้ว', '#9fd0ff', 1.2); }
      else if (b.hasAttribute('data-ch')) { G.trialPick = true; stop(true); } }); }
  function trialTick() { const T = G.trial; if (!T || !T.el) return; if ((T.uT = (T.uT || 0) - 1 / 60) > 0) return; T.uT = .25;
    while (T.log.length && T.log[0][0] < G.T - 5) { T.tot += T.log[0][1]; T.log.shift(); } const s5 = T.log.reduce((a, x) => a + x[1], 0), q = T.el.querySelector('[data-dps]');
    if (q) q.innerHTML = `ดาเมจ 5 วิ: <b>${Math.round(s5).toLocaleString()}</b> · ต่อวิ ${Math.round(s5 / 5).toLocaleString()} · รวม ${Math.round(T.tot + s5).toLocaleString()}`; }
  function start(i, remotes = [], diff = null, myName = null) { G.mode = G.nextMode || MODE; G.nextMode = null; SFX.music(false); SFX.ambient(true); firstBlood = false; RUNCFG = diff ? { b: diff, r: diff } : BOTCFG; uid = 0; byId = new Map(); G.netT = 0; G.heroIdx = i; G.T = 0; units = []; timers = []; zones = []; over = false; kills = 0; wave = 0; nextWave = 8; lastStats = '#'; recall = null; atkHeld = false;
    A.enter(); const sh = A.shop(); sh.S.inv.length = 0; sh.S.gold = 300; sh.setHero(i);
    G.trial = G.trialNext ? { nocd: true, mana: true, god: false, log: [], open: false } : null; G.trialNext = null; if (G.trial) nextWave = Infinity;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); structs(); for (const u of units) { u.g.visible = true; u.ns = 1; } minBuff = { b: 0, r: 0 }; mkJungle(); makeHero(myName); applyItems(); if (G.trial) trialSetup(); else spawnBots(remotes); buildHud(); if (G.trial) trialHud(); G.on = true; if (!G.trial) { const LN = ['เลนบน', 'เลนกลาง', 'เลนล่าง'], mine = ROLE_LANE[KIT()], al = bots.filter(b => b.team === 'b'); after(7.5, () => msg('เลนแนะนำของคุณ: ' + (mine >= 0 ? LN[mine] : 'เดินช่วยทุกเลน') + ' · เพื่อน: ' + al.map(b => b.name + '→' + LN[b.lane].replace('เลน', '')).join(' · '), '#bfe6ff', 6)); } if (!G.trial) msg(matchMedia('(pointer:coarse)').matches ? 'ลากจอยซ้ายล่างเพื่อเดิน · ครีปออกใน 8 วินาที' : 'คลิกที่แมพ 1 ครั้ง แล้วกด W A S D เพื่อเดิน (หรือลากจอยซ้ายล่างด้วยเมาส์)', '#ffd66a', 7); }
  function stop(exit) { SFX.ambient(false); socClear(); for (const t of A.towers) t.g.visible = true; if (aimS) { aimS = null; } dropInd(); dropMark(); LOCK = null; MM = null; mmLook = null; G.on = false; for (const u of units) { if (u.bar) A.removeBar(u.bar); if (u.kind === 'minion') scene.remove(u.g); if (NC() && u.kind === 'hero') { scene.remove(u.H.root); if (u.ring) scene.remove(u.ring); } if (u.kind === 'tower' || u.kind === 'nexus') u.g.visible = true; }
    try { if (A.jungle) A.jungle.reset(); } catch (e) { }
    for (const b of bots) { scene.remove(b.H.root); scene.remove(b.ring); b.recall = null; } bots = [];
    if (P) { scene.remove(P.H.root); P = null; } units = []; timers = []; zones = []; byId = new Map(); if (hud) { hud.remove(); hud = null; } if (G.net) { const n = G.net; G.net = null; try { n.api.close(); } catch (e) { } } if (exit) A.exit(); }
  addEventListener('keydown', e => { if (!G.on || e.repeat) return; const ki = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code); if (ki >= 0) startAim(ki, { key: true }); else if (e.code === 'KeyB') startRecall(); else if (e.code === 'KeyF') useSpell();
    if (e.code === 'Space') e.preventDefault(); });
  /* ---------- per-frame ---------- */
  const v = new THREE.Vector3();
  function update(dt, rdt) { if (!G.on) return; if (NC()) return clUpdate(dt, rdt); if (!P) return; G.T += dt;
    for (let i = timers.length - 1; i >= 0; i--) if (G.T >= timers[i].t) { const f = timers[i].fn; timers.splice(i, 1); try { f(); } catch (e) { console.warn('game timer', e); } }
    for (let i = zones.length - 1; i >= 0; i--) if (zones[i].upd()) zones.splice(i, 1);
    if (!over && G.T >= nextWave) { spawnWave(); nextWave += 30; if (wave === 1) msg('ครีปออกแล้ว!', '#ffd66a'); }
    applyItems(); updHero(dt); for (const b of bots) updBot(b, dt);
    if (!over) for (const h of [P, ...bots]) if (h.alive) addXP(h, 1.5 * dt);
    if (dt > 0) for (const h of [P, ...bots]) { if (h.px !== undefined) { h.vx = h.vx * .7 + (h.x - h.px) / dt * .3; h.vz = h.vz * .7 + (h.z - h.pz) / dt * .3; } else { h.vx = 0; h.vz = 0; } h.px = h.x; h.pz = h.z; }
    for (const u of units) { if (!u.alive) continue; if (u.ccImmEnd > G.T) { u.stunEnd = 0; u.slowEnd = 0; } if (u.burn && u.burn.end > G.T) { u.burn.t += dt; if (u.burn.t >= .5) { u.burn.t = 0; deal(u.burn.src || P, u, u.burn.dps * .5, 'mag', { lbl: u.burn.lbl || 'ไฟไหม้' }); } }
      if (u.kind === 'minion') updMinion(u, dt); else if (u.kind === 'tower' || u.kind === 'nexus') updTower(u, dt); else if (u.kind === 'jungle') updJungle(u, dt); }
    for (const u of units) if (u.kind === 'jungle' && !u.alive && G.T >= u.respawnAt) jgSpawn(u);
    for (const u of units) { if (!u.bar) continue; u.bar.on = u.alive && !(u.kind === 'hero' && u.team !== 'b' && u.invisUntil > G.T); if (!u.alive) continue; u.bar.p.set(u.x, u.y + (u.bh || 4), u.z); u.bar.op = u.kind === 'tower' && !hittable(u) ? .55 : 1; if (u.shield > 0 && u.shieldEnd <= G.T) { u.shield = 0; syncBar(u); } }
    if (P.alive && P.mp < P.mpMax) { P.mp = Math.min(P.mpMax, P.mp + (P.buffB > G.T ? 30 : 14) * dt); syncBar(P); }
    updAim(); if (mmLook) A.camFollow(mmLook.x, A.gy(mmLook.x, mmLook.z), mmLook.z, rdt); else A.camFollow(P.x, P.y, P.z, rdt); updHud(dt);
    if (NH() && (G.netT -= dt) <= 0) { G.netT = .066; if (G.net.api.count()) try { G.net.api.bcast(snap()); } catch (e) { console.warn('net snap', e); } }
  }
  function updHero(dt) { const H = P.H; for (let i = 0; i < 5; i++) P.sk[i] = Math.max(0, (P.sk[i] || 0) - dt); if (G.trial) { if (G.trial.nocd) { P.sk.fill(0); if (P.spell) P.spell.cd = 0; } if (G.trial.mana) P.mp = P.mpMax; } if (P.spell) P.spell.cd = Math.max(0, P.spell.cd - dt); P.cd = Math.max(0, P.cd - dt);
    if (!P.alive) { if (G.T >= P.deadUntil) { P.alive = true; P.hp = P.max; P.mp = P.mpMax; P.x = A.FOUNT.b[0] + 6; P.z = A.FOUNT.b[1] - 6; P.anim = null; P.animEnd = 0; syncBar(P); hideRecap(); msg('เกิดใหม่แล้ว', '#7dff9a', 1.2); }
      else { A.setClip(H, P.clipS = P.anim || 'Death_A'); H.mixer.update(dt); return; } }
    const fb = A.FOUNT.b, fr = A.FOUNT.r; if (Math.hypot(P.x - fb[0], P.z - fb[1]) < 12) { heal(P, P.max * .15 * dt, true); P.mp = Math.min(P.mpMax, P.mp + P.mpMax * .15 * dt); syncBar(P); }
    if (Math.hypot(P.x - fr[0], P.z - fr[1]) < 13) deal(null, P, 900 * dt, 'true');
    if (P.bigHeart && G.T - (P.hitT || -99) > 5) heal(P, P.max * .02 * dt, true);
    if (KIT() === 'support') { P.passT += dt; if (P.passT >= 5) { P.passT = 0; supPassive(P); } }
    if (KIT() === 'dragon' && G.T - (P.drShT === undefined ? -99 : P.drShT) >= 10) { P.drShT = G.T; shieldU(P, P.max * .08, 10); }
    if (KIT() === 'tank' && P.hp < P.max * .3 && G.T - P.tankShT > 60) { P.tankShT = G.T; shieldU(P, P.max * .15, 4); A.popText(P.x, P.y + 5.6, P.z, 'เกราะเหล็ก', '#ffd76a'); }
    const stunned = P.stunEnd > G.T; let ix = 0, iz = 0;
    if (!stunned && !P.dash && !locked()) { const k = A.keys, jv = A.jv; ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + jv.x; iz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + jv.y; }
    const len = Math.hypot(ix, iz); let moving = false;
    let fxr = null, lockA = null, freeClip = null, spinning = false;
    for (const a of P.fxs) { const r = A.fxStep(a.h, pos(P)); a.r = r; if (r.k >= 1) a.end = true;
      if (a.locked && ((a.move ? r.done : true) && G.T >= (a.move ? 0 : a.lockEnd) || G.T >= a.lockEnd + (a.move ? 0 : 99) || a.end)) a.locked = false;
      if (a.locked) lockA = a; else if (!a.end && r.clip) freeClip = r.clip; if (a.id === 'fighter1' && !a.end) spinning = true; }
    P.fxs = P.fxs.filter(a => !a.end);
    if (lockA) { const a = lockA, r = a.r; fxr = r; if (a.move) { const f = r.f * (a.kM || 1), wx = a.sx + f * a.c + r.s * a.s, wz = a.sz - f * a.s + r.s * a.c; if (A.free(wx, wz)) { P.x = wx; P.z = wz; } P.y = A.gy(P.x, P.z) + r.y; } P.yaw = a.yaw0 + r.yaw; }
    else if (P.dash) { const d = P.dash, k = Math.min(1, (G.T - d.t0) / d.dur); P.x = d.fx + (d.tx - d.fx) * k; P.z = d.fz + (d.tz - d.fz) * k; P.y = A.gy(P.x, P.z) + Math.sin(k * Math.PI) * d.arc; if (k >= 1) { P.dash = null; P.y = A.gy(P.x, P.z); d.onEnd && d.onEnd(); } }
    else if (len > .1) { if (recall) cancelRecall(); const th = A.WK.th, kk = Math.min(1, len) / len, c = Math.cos(th), s = Math.sin(th), dx = (ix * c + iz * s) * kk, dz = (-ix * s + iz * c) * kk;
      const sp = P.speed * (P.slowEnd > G.T ? 1 - P.slowK : 1) * (P.spdEnd > G.T ? 1 + P.spdK : 1) * (P.spinEnd > G.T ? .7 : 1) * dt, nx = P.x + dx * sp, nz = P.z + dz * sp;
      [P.x, P.z] = A.slide ? A.slide(P.x, P.z, nx, nz) : [A.free(nx, P.z) ? nx : P.x, A.free(P.x, nz) ? nz : P.z]; if (!(AN.busy() && P.spinEnd <= G.T)) P.yaw = A.angLerp(P.yaw, Math.atan2(dx, dz), Math.min(1, dt * 14)); moving = true; P.y = A.gy(P.x, P.z); }
    else P.y = A.gy(P.x, P.z);
    if ((atkHeld || A.keys.Space) && !stunned && !P.dash && !fxr) { if (recall) cancelRecall();
      if (P.cd <= 0) { const t = pickFoe(P, P.range + .6); if (t) heroAttack(P, t); else { const t2 = !moving && nearestEnemy(P, 16); if (t2) P.yaw = Math.atan2(t2.x - P.x, t2.z - P.z); heroAttack(P, null); } } }
    if (recall && G.T - recall.t0 >= 6) { recall = null; SFX.play('warp'); P.x = A.FOUNT.b[0] + 6; P.z = A.FOUNT.b[1] - 6; P.y = A.gy(P.x, P.z); P.hp = P.max; P.mp = P.mpMax; P.spdK = .5; P.spdEnd = G.T + 3; syncBar(P); fx.magicCircle(() => pos(P), { dur: 1.2, size: 8, col: '#7fd0ff', i: 1.6, drawIn: .25, spinMul: 3, fadeOut: .6 }); msg('ถึงบ้านแล้ว · HP MP เต็ม', '#7dff9a', 1.5); }
    H.root.position.set(P.x, P.y, P.z); H.root.rotation.y = P.yaw;
    const op = Math.min(fxr ? fxr.op : 1, P.invisUntil > G.T ? .35 : 1); for (const m of H.mats) m.opacity = op;
    if (fxr) { A.setClip(H, P.clipS = fxr.clip || H.idle); H.mixer.update(dt); if (H.carry) A.doCarry(H, fxr.carry, dt); return; }
    if (spinning) { A.setClip(H, P.clipS = ['Melee_2H_Attack_Spinning', 1.8]); H.mixer.update(dt); return; }
    if (freeClip && !moving && !AN.busy()) { A.setClip(H, P.clipS = freeClip); H.mixer.update(dt); if (H.carry) A.doCarry(H, 1, dt); return; }
    let clip = AN.busy() ? P.anim : moving ? ['Running_A', P.spdEnd > G.T ? 1.4 : 1.1] : recall ? ['PickUp', 0] : stunned ? 'Hit_A' : H.idle; if (P.spinEnd > G.T) clip = ['Melee_2H_Attack_Spinning', 1.8];
    A.setClip(H, P.clipS = clip); H.mixer.update(dt); if (H.carry) A.doCarry(H, AN.busy() && KIT() === 'tank' && P.anim !== 'Melee_Blocking' ? 0 : 1, dt); }
  function updMinion(u, dt) { u.cd = Math.max(0, u.cd - dt); const stunned = u.stunEnd > G.T; if (stunned) return animMinion(u, false, dt);
    if (u.tgt && (!u.tgt.alive || !hittable(u.tgt) || dist(u, u.tgt) > 11 || (u.tgt.kind === 'hero' && !visible(u.tgt)))) u.tgt = null;
    if (!u.tgt || (u.retT = (u.retT || 0) - dt) <= 0) { u.retT = .4; u.tgt = nearestEnemy(u, 8, o => o.kind === 'minion') || nearestEnemy(u, 6, o => o.kind === 'hero') || nearestEnemy(u, 9, o => o.kind === 'tower' || o.kind === 'nexus') || ((u.team === 'b' ? u.u > .97 : u.u < .03) ? nearestEnemy(u, 30, o => o.kind === 'nexus') : null) || null; }
    let moving = false; const sp = u.speed * (u.slowEnd > G.T ? 1 - u.slowK : 1) * dt;
    if (u.tgt) { const d = dist(u, u.tgt) - u.tgt.radius; if (d > u.range) { const a = Math.atan2(u.tgt.x - u.x, u.tgt.z - u.z); u.x += Math.sin(a) * sp; u.z += Math.cos(a) * sp; u.yaw = a; moving = true; }
      else { u.yaw = Math.atan2(u.tgt.x - u.x, u.tgt.z - u.z); if (u.cd <= 0) { u.cd = 1 / u.as; const tg = u.tgt; u.lunge = .25; bc({ t: 's', u: u.id, tg: tg.id });
        if (u.type === 'm') after(.15, () => deal(u, tg, u.atk)); else { const a = pos(u, u.type === 'c' ? 1.4 : 2), b = pos(tg, (tg.bh || 3) * .45); const c = u.type === 'c' ? '#ffb070' : '#fff1b0';
          fx.fxBall(a, b, c, Math.max(.12, dist(u, tg) / (u.type === 'c' ? 26 : 45)), u.type === 'c' ? .35 : .14, () => { deal(u, tg, u.atk); if (u.type === 'c') fx.boom(b, '#ff9a4a', 1.5); }); } } } }
    else { const C = A.lanes[u.lane], dir = u.team === 'b' ? 1 : -1; u.u = Math.min(1, Math.max(0, u.u + dir * u.speed * dt / u.len)); const p = C.getPointAt(Math.min(.999, Math.max(.001, u.u))), q = C.getTangentAt(Math.min(.999, Math.max(.001, u.u)));
      const tx = p.x - q.z * u.lat, tz = p.z + q.x * u.lat, d = Math.hypot(tx - u.x, tz - u.z); if (d > .05) { const k = Math.min(1, sp / d); u.x += (tx - u.x) * k; u.z += (tz - u.z) * k; u.yaw = Math.atan2(tx - u.x, tz - u.z) || u.yaw; if (d > 3) u.u -= dir * u.speed * dt / u.len * .7; } moving = true; }
    for (const o of units) { if (o === u || o.kind !== 'minion' || !o.alive || o.team !== u.team) continue; const dx = u.x - o.x, dz = u.z - o.z, d2 = dx * dx + dz * dz, rr2 = (u.radius + o.radius) ** 2; if (d2 > 1e-4 && d2 < rr2) { const d = Math.sqrt(d2), push = (Math.sqrt(rr2) - d) * .5; u.x += dx / d * push; u.z += dz / d * push; } }
    u.y = A.gy(u.x, u.z); animMinion(u, moving, dt); }
  function animMinion(u, moving, dt) { const g = u.g; g.position.set(u.x, u.y, u.z); g.rotation.y = u.yaw || 0; u.ph += dt * (moving ? 9 : 0); const sw = moving ? Math.sin(u.ph) : 0, L = g.userData; u.lunge = Math.max(0, (u.lunge || 0) - dt);
    if (u.type === 'c') { L.wheels.forEach(w => { w.rotation.x += moving ? dt * 6 : 0; }); L.barrel.position.z = .1 - u.lunge * 1.2; return; }
    if (L.low) { g.position.y += moving ? Math.abs(sw) * .08 : 0; g.rotation.x = u.lunge > 0 ? -.15 : moving ? .06 : 0; return; }
    L.lL.rotation.x = sw * .6; L.lR.rotation.x = -sw * .6; L.aL.rotation.x = -.3 + sw * .3; L.aR.rotation.x = u.lunge > 0 ? -1.6 + (1 - u.lunge / .25) * 1.4 : u.type === 'g' ? -1.3 : -.4 - sw * .35; g.position.y += moving ? Math.abs(sw) * .06 : 0; }
  function updTower(u, dt) { if (G.trial) return; u.cd = Math.max(0, u.cd - dt); if (u.silenceEnd > G.T) return;
    if (u.tgt && (!u.tgt.alive || dist(u, u.tgt) > u.range + u.tgt.radius || (u.tgt.kind === 'hero' && !visible(u.tgt)))) u.tgt = null;
    if (!u.tgt) u.tgt = nearestEnemy(u, u.range, o => o.kind === 'minion') || nearestEnemy(u, u.range, o => o.kind === 'hero') || null;
    if (u.tgt && u.cd <= 0) { u.cd = 1 / u.as; bc({ t: 's', u: u.id, tg: u.tgt.id }); const tg = u.tgt, a = pos(u, u.kind === 'tower' ? 11.2 : 8), b = pos(tg, (tg.bh || 3) * .5), c = u.team === 'b' ? '#7fd0ff' : '#ff8a6a';
      fx.fxBall(a, b, c, Math.max(.2, a.distanceTo(b) / 32), .55, () => { deal(u, tg, tg.kind === 'minion' ? Math.max(u.atk * .6, tg.max * .34) : u.atk, 'phy'); fx.fxHit(b, c, .7); if (tg === P) fx.addShake(.25); }); } }
  G._P = () => P; G._U = () => units;
  G.dbg = () => ({ score: { ...score }, bots: bots.map(b => ({ n: b.name, t: b.team, l: b.lane, m: b.mode, hp: Math.round(b.hp), alive: b.alive, x: Math.round(b.x), z: Math.round(b.z), inv: b.inv.length, g: Math.round(b.gold) })), kills, units: units.length, minions: units.filter(u => u.kind === 'minion').length, towersR: units.filter(u => u.kind === 'tower' && u.team === 'r' && u.alive).length, towersB: units.filter(u => u.kind === 'tower' && u.team === 'b' && u.alive).length, hp: P && Math.round(P.hp), alive: P && P.alive, x: P && Math.round(P.x), z: P && Math.round(P.z), over });
  G._net = { startClient, netClientMsg, netHostMsg, netLeave, byId: () => byId }; G._soc = { emote: i => sendEmote(i), ping: (s, x, z) => sendPing(s, x, z), state: () => ({ flt: FLT.length, pings: PINGS.length, mk: hud && hud.querySelector('[data-mk]') ? hud.querySelector('[data-mk]').className + '|' + hud.querySelector('[data-mk]').textContent : '' }), multi: k => multiKill(k) };
  G.pick = pick; G.start = start; G.stop = stop; G.update = update; G.cast = cast;
  return G;
}
