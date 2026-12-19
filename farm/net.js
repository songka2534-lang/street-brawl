/* Online rooms for ฟาร์มสองเรา: PeerJS (WebRTC data channels).
   The room creator is the host; every other player connects straight to the host. */
const PJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const PFX = 'farm2rao-q3-';
const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let loading = null;

function loadPeer() {
  if (window.Peer) return Promise.resolve();
  if (!loading) loading = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = PJS; s.async = true;
    s.onload = () => (window.Peer ? ok() : no(Object.assign(new Error('load'), { type: 'load' })));
    s.onerror = () => { loading = null; no(Object.assign(new Error('load'), { type: 'load' })); };
    document.head.appendChild(s);
  });
  return loading;
}

export function newCode() { let c = ''; for (let i = 0; i < 5; i++) c += ALPH[Math.floor(Math.random() * ALPH.length)]; return c; }

/* host(code, { onJoin(pid), onData(pid, msg), onLeave(pid), onError(e) }) -> api */
export async function host(code, h = {}) {
  await loadPeer();
  return new Promise((ok, no) => {
    const peer = new window.Peer(PFX + code, { debug: 1 }); const conns = new Map(); let opened = false;
    const api = {
      code, id: 'host',
      send(pid, m) { const c = conns.get(pid); if (c && c.open) try { c.send(m); } catch (e) { } },
      bcast(m) { for (const c of conns.values()) if (c.open) try { c.send(m); } catch (e) { } },
      count: () => conns.size,
      close() { try { for (const c of conns.values()) c.close(); peer.destroy(); } catch (e) { } }
    };
    peer.on('open', () => { opened = true; ok(api); });
    peer.on('error', e => { if (!opened) { try { peer.destroy(); } catch (x) { } no(e); } else h.onError && h.onError(e); });
    peer.on('disconnected', () => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) { } });
    peer.on('connection', c => {
      c.on('open', () => { conns.set(c.peer, c); h.onJoin && h.onJoin(c.peer); });
      c.on('data', d => { try { h.onData && h.onData(c.peer, d); } catch (e) { console.warn('net host data', e); } });
      const gone = () => { if (conns.get(c.peer) === c) { conns.delete(c.peer); h.onLeave && h.onLeave(c.peer); } };
      c.on('close', gone); c.on('error', gone);
    });
  });
}

/* join(code, { onData(msg), onClose() }) -> api */
export async function join(code, h = {}) {
  await loadPeer();
  return new Promise((ok, no) => {
    const peer = new window.Peer({ debug: 1 }); let done = false, closed = false, timer = null;
    const fail = e => { if (done) return; done = true; clearTimeout(timer); try { peer.destroy(); } catch (x) { } no(e); };
    const lost = () => { if (closed) return; closed = true; h.onClose && h.onClose(); };
    peer.on('open', id => {
      const c = peer.connect(PFX + code, { reliable: true, serialization: 'json' });
      timer = setTimeout(() => fail(Object.assign(new Error('timeout'), { type: 'timeout' })), 15000);
      c.on('open', () => { if (done) return; done = true; clearTimeout(timer);
        ok({ id, send: m => { if (c.open) try { c.send(m); } catch (e) { } }, close: () => { closed = true; try { c.close(); peer.destroy(); } catch (e) { } } }); });
      c.on('data', d => { try { h.onData && h.onData(d); } catch (e) { console.warn('net client data', e); } });
      c.on('close', () => { if (done) lost(); });
      c.on('error', e => { if (!done) fail(e); else lost(); });
    });
    peer.on('error', e => { if (!done) fail(e); else console.warn('net', e && e.type); });
  });
}
