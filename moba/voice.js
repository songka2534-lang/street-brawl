/* Hero voice lines (Thai) via the device's speech engine, plus a subtitle callback. */
const LINES = {
  tank: { pick: ['โล่นี้จะปกป้องทุกคน', 'ราชสีห์เหล็ก พร้อมรบ'], start: ['โล่นี้จะปกป้องทุกคน!', 'ตามข้ามา ทุกคน!'], skill: ['ยืนหยัด!', 'เข้ามาเลย!', 'ถอยไป!'], ult: ['ไม่มีใครผ่านข้าไปได้!', 'แผ่นดินจงสั่นสะเทือน!'],
    kill: ['ศัตรูพ่ายแพ้แล้ว', 'แค่นี้เองหรือ'], death: ['ข้า... ยังไม่จบ...'], recall: ['ถอยไปตั้งหลัก'], revive: ['ราชสีห์กลับมาแล้ว!'], low: ['เกราะเริ่มร้าวแล้ว!'] },
  fighter: { pick: ['พายุกำลังมา', 'ขวานพายุ พร้อมลุย'], start: ['พายุกำลังมา!', 'ได้เวลาลุยแล้ว!'], skill: ['ฮึ่ย!', 'หลบไม่พ้นหรอก!', 'ผ่า!'], ult: ['ขวานนี้จะผ่าทุกสิ่ง!', 'พายุโหมกระหน่ำ!'],
    kill: ['อ่อนแอเกินไป!', 'คนต่อไป!'], death: ['ยังไม่พอ...'], recall: ['กลับไปลับขวานก่อน'], revive: ['พายุไม่มีวันสงบ!'], low: ['แผลแค่นี้ ไม่ตายหรอก!'] },
  assassin: { pick: ['เงาจะนำทางข้า', 'เงาจันทร์ มาแล้ว'], start: ['เงาจะนำทางข้า', 'เหยื่ออยู่ที่ไหนกัน'], skill: ['เร็วเกินไปสำหรับเจ้า', 'ข้างหลังเจ้า', 'จบแล้ว'], ult: ['ใต้แสงจันทร์ เจ้าหนีไม่พ้น!', 'เงาพิพากษา!'],
    kill: ['เงียบเหมือนเงา', 'ไม่ทันได้ร้องสักคำ'], death: ['เงา... จางหาย...'], recall: ['หายไปในเงามืด'], revive: ['เงากลับมาอีกครั้ง'], low: ['ต้องหลบเข้าเงาแล้ว'] },
  mage: { pick: ['เปลวเพลิงจงลุกโชน', 'นางพญาเพลิง พร้อมแผดเผา'], start: ['เปลวเพลิงจงลุกโชน!', 'ใครขวางทาง จะมอดไหม้'], skill: ['เผาให้หมด!', 'ลูกไฟ!', 'กำแพงเพลิง!'], ult: ['จงมอดไหม้ในทะเลเพลิง!', 'อุกกาบาตเพลิง จงร่วงหล่น!'],
    kill: ['เหลือแต่เถ้าถ่าน', 'ร้อนเกินไปหรือ'], death: ['ไฟ... ดับลงแล้ว...'], recall: ['พักให้เปลวไฟฟื้นคืน'], revive: ['เปลวเพลิงไม่มีวันมอด!'], low: ['ไฟใกล้มอดแล้ว!'] },
  marksman: { pick: ['เป้าหมายอยู่ในสายตา', 'พรานอัสนี พร้อมล่า'], start: ['เป้าหมายอยู่ในสายตา', 'ได้เวลาล่าแล้ว'], skill: ['ยิง!', 'อย่าหวังจะหนี', 'เล็งแล้ว'], ult: ['สายฟ้าฟาด!', 'ลูกศรอัสนี!'],
    kill: ['ไม่พลาดสักนัด', 'ล่าสำเร็จ'], death: ['พลาด... ไปจนได้...'], recall: ['กลับไปเติมลูกธนู'], revive: ['ธนูพร้อมแล้ว!'], low: ['ต้องถอยออกไปก่อน!'] },
  support: { pick: ['แสงอรุณจะคุ้มครองพวกเรา', 'แสงอรุณ อยู่ตรงนี้แล้ว'], start: ['แสงอรุณจะคุ้มครองพวกเรา', 'ข้าจะดูแลทุกคนเอง'], skill: ['รับแสงนี้ไป', 'ฟื้นฟู!', 'อดทนไว้!'], ult: ['แสงศักดิ์สิทธิ์จงคุ้มครอง!', 'รุ่งอรุณจงสาดส่อง!'],
    kill: ['ความมืดถูกขับไล่', 'ทำได้ดี ทุกคน'], death: ['แสง... เลือนลาง...'], recall: ['กลับไปรับพลังแสง'], revive: ['รุ่งอรุณมาเยือนอีกครั้ง!'], low: ['ใครก็ได้ ช่วยด้วย!'] } };
/* pitch/rate give each hero a different voice; fem = prefer a female voice when the device has both */
const VP = { tank: { pitch: .6, rate: .92, fem: 0 }, fighter: { pitch: .75, rate: 1, fem: 0 }, assassin: { pitch: 1.05, rate: 1.08, fem: 1 }, mage: { pitch: 1.15, rate: .98, fem: 1 }, marksman: { pitch: .9, rate: 1.05, fem: 0 }, support: { pitch: 1.3, rate: .95, fem: 1 } };
const FEM = /kanya|narisa|achara|premwadee|female|หญิง|woman/i, MALE = /pattara|niwat|male|ชาย|man\b/i;
export function createVoice(opts) {
  const syn = window.speechSynthesis, getVol = opts.vol || (() => 80), sub = opts.subtitle || (() => { });
  let th = [], busyUntil = 0, unlocked = false; const lastKind = {};
  function load() { try { th = syn.getVoices().filter(v => /^th/i.test(v.lang)); } catch (e) { th = []; } }
  if (syn) { load(); try { syn.addEventListener('voiceschanged', load); } catch (e) { syn.onvoiceschanged = load; } }
  function unlock() { if (unlocked || !syn) return; unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; syn.speak(u); } catch (e) { } load(); }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, unlock, { passive: true }));
  function voiceFor(kit) { if (!th.length) return null; const f = VP[kit] && VP[kit].fem; const pref = th.filter(v => (f ? FEM : MALE).test(v.name)); return (pref[0] || th[0]); }
  /* kind: pick start skill ult kill death recall revive low; force = interrupt what is playing */
  function say(kit, kind, o = {}) { const L = LINES[kit] && LINES[kit][kind]; if (!L) return null; const now = performance.now();
    if (!o.force && now < busyUntil) return null; if (o.gap && lastKind[kind] && now - lastKind[kind] < o.gap) return null; lastKind[kind] = now;
    const text = L[Math.floor(Math.random() * L.length)]; busyUntil = now + 700 + text.length * 85; sub(text, kind);
    if (!syn || getVol() <= 0) return text; const v = voiceFor(kit); if (!v) return text;
    try { if (o.force) syn.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = v.lang || 'th-TH'; u.voice = v; const p = VP[kit] || VP.tank; u.pitch = p.pitch; u.rate = p.rate; u.volume = Math.max(0, Math.min(1, getVol() / 100)); syn.speak(u); } catch (e) { }
    return text; }
  return { say, get hasVoice() { return th.length > 0; }, lines: LINES };
}
