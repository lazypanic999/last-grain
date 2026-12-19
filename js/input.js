// Oyuncu girdileri: klavye (tek ya da iki kişi), gamepad (PS5 DualSense dahil), titreşim ve uyarlanabilir tetikler.
// Gamepad: Kare hafif, Üçgen özel, R2 ağır (tık hissi), L2 kalkan (direnç), Çarpı zıpla, Daire kaçış, R1 fırlat, L1 diyar eylemi, Options duraklat.

const KEYSETS = {
  solo: { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], light: ['KeyJ', 'KeyZ'], heavy: ['KeyK', 'KeyX'],
    special: ['KeyI', 'KeyB'], block: ['KeyL', 'KeyC'], dodge: ['Space', 'KeyV'], action: ['KeyU'], throw: ['KeyO'], taunt: ['KeyT'] },
  p1: { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], light: ['KeyJ'], heavy: ['KeyK'], special: ['KeyI'], block: ['KeyL'], dodge: ['Space'], action: ['KeyU'], throw: ['KeyO'], taunt: ['KeyT'] },
  p2: { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], light: ['Numpad1', 'KeyM'], heavy: ['Numpad2', 'Comma'], special: ['Numpad4', 'KeyN'],
    block: ['Numpad3', 'Period'], dodge: ['Numpad0', 'Slash'], action: ['Numpad5', 'KeyH'], throw: ['Numpad6', 'Quote'], taunt: ['Numpad9'] },
};
const HOLD = ['left', 'right', 'down', 'block'];

export function makeInput({ keys, pressed }) {
  const prev = [{}, {}], now = [{}, {}];
  const S = { pads: [], versus: false, rumble: true, menu: { enter: false, back: false, nav: null, pause: false } };
  const readPad = gp => {
    if (!gp) return null;
    const b = i => gp.buttons[i] ? (gp.buttons[i].pressed || gp.buttons[i].value > 0.5) : false, ax = gp.axes;
    return { left: b(14) || ax[0] < -0.45, right: b(15) || ax[0] > 0.45, up: b(0) || b(12) || ax[1] < -0.75, down: b(13) || ax[1] > 0.55,
      light: b(2), heavy: b(7), special: b(3), block: b(6), dodge: b(1), action: b(4), throw: b(5), taunt: b(8), pause: b(9),
      mUp: b(12) || ax[1] < -0.5, mDown: b(13) || ax[1] > 0.5, mLeft: b(14) || ax[0] < -0.5, mRight: b(15) || ax[0] > 0.5, mOk: b(0), mBack: b(1),
      r2: gp.buttons[7]?.value || 0, l2: gp.buttons[6]?.value || 0 };
  };
  // her adımda bir kez: gamepadleri oku, kenar (ilk basış) bilgisini çıkar
  S.poll = () => {
    const list = (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(g => g && g.connected);
    S.pads = list;
    for (let i = 0; i < 2; i++) { prev[i] = now[i]; now[i] = readPad(S.padFor(i)) || {}; }
    // menü: hangi kol olursa
    const M = S.menu; M.enter = M.back = M.pause = false; M.nav = null;
    for (let i = 0; i < 2; i++) {
      const n = now[i], p = prev[i], e = k => n[k] && !p[k];
      if (e('mOk')) M.enter = true; if (e('mBack')) M.back = true; if (e('pause')) M.pause = true;
      if (e('mUp')) M.nav = [0, -1]; else if (e('mDown')) M.nav = [0, 1]; else if (e('mLeft')) M.nav = [-1, 0]; else if (e('mRight')) M.nav = [1, 0];
    }
  };
  // kol eşleşmesi: tek kişide ilk kol P1; iki kişide iki kol varsa 0→P1 1→P2, tek kol varsa P2'ye (P1 klavye)
  S.padFor = i => {
    const P = S.pads;
    if (!S.versus) return i === 0 ? P[0] : null;
    if (P.length >= 2) return P[i];
    return i === 1 ? P[0] : null;
  };
  S.who = i => { const gp = S.padFor(i); return gp ? (/dualsense|054c|wireless controller/i.test(gp.id) ? 'PS5' : 'KOL') : 'KLAVYE'; };
  // dövüş girdisi (Fighter.update biçiminde)
  S.fighter = i => {
    const set = KEYSETS[S.versus ? (i ? 'p2' : 'p1') : 'solo'];
    const any = l => l.some(k => keys[k]), tap = l => l.some(k => pressed[k]);
    const out = {};
    for (const k in set) out[k] = HOLD.includes(k) ? any(set[k]) : tap(set[k]);
    const n = now[i], p = prev[i];
    if (n && Object.keys(n).length) for (const k of ['left', 'right', 'up', 'down', 'light', 'heavy', 'special', 'block', 'dodge', 'action', 'throw', 'taunt']) {
      const v = HOLD.includes(k) ? !!n[k] : !!(n[k] && !p[k]);
      out[k] = out[k] || v;
    }
    out.up = !!out.up;
    return out;
  };
  // ---- titreşim ----
  S.rumble = (i, strong, weak, ms) => {
    const gp = S.padFor(i); const a = gp?.vibrationActuator; if (!a || !S.rumbleOn) return;
    try { a.playEffect(a.type || 'dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }); } catch {}
  };
  S.rumbleOn = true;
  return S;
}

// ---- DualSense uyarlanabilir tetikler (WebHID, Chrome) ----
// Tetik modları: 0 serbest, 0x01 sürekli direnç [başlangıç, kuvvet], 0x02 bölge direnci [baş, son, kuvvet], 0x06 titreşim [frekans, kuvvet, başlangıç]
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = bytes => { let c = 0xFFFFFFFF; for (const b of bytes) c = CRC_T[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
export function makeTriggers() {
  const T = { dev: null, bt: false, seq: 0, l: [0], r: [0], m: [0, 0], until: 0, dirty: false, last: 0, supported: !!navigator.hid, status: navigator.hid ? 'idle' : 'nohid', err: '' };
  const open = async dev => {
    if (!dev.opened) await dev.open();
    T.dev = dev; T.bt = dev.collections.some(c => (c.outputReports || []).some(r => r.reportId === 0x31));
    T.status = 'on'; T.dirty = true; T.flush();
    dev.addEventListener?.('inputreport', () => {});
    return true;
  };
  // daha önce izin verildiyse sormadan bağlan
  T.auto = async () => {
    if (!navigator.hid || T.dev) return false;
    try { const ds = (await navigator.hid.getDevices()).filter(d => d.vendorId === 0x054c); if (ds[0]) return await open(ds[0]); } catch (e) { T.status = 'blocked'; T.err = e.message; }
    return false;
  };
  T.connect = async () => {
    if (!navigator.hid) { T.status = 'nohid'; return false; }
    try {
      if (await T.auto()) return true;
      const [dev] = await navigator.hid.requestDevice({ filters: [{ vendorId: 0x054c, productId: 0x0ce6 }, { vendorId: 0x054c, productId: 0x0df2 }] });
      if (!dev) { T.status = 'idle'; return false; }
      return await open(dev);
    } catch (e) { console.warn('DualSense', e); T.status = /permission|policy|not allowed|security/i.test(e.message) ? 'blocked' : 'error'; T.err = e.message; return false; }
  };
  navigator.hid?.addEventListener?.('disconnect', e => { if (e.device === T.dev) { T.dev = null; T.status = 'idle'; } });
  T.set = (side, mode) => { const cur = side === 'l' ? T.l : T.r; if (cur.join() !== mode.join()) { if (side === 'l') T.l = mode; else T.r = mode; T.dirty = true; } };
  // kolun kendi motorları (Gamepad API'nin titreştiremediği durumlar için)
  T.rumble = (strong, weak, ms) => { if (!T.dev) return false; T.m = [Math.round(Math.min(1, strong) * 255), Math.round(Math.min(1, weak) * 255)]; T.until = performance.now() + ms; T.dirty = true; T.last = 0; T.flush(); return true; };
  T.flush = () => {
    if (!T.dev) return; const t = performance.now();
    if (T.until && t > T.until) { T.m = [0, 0]; T.until = 0; T.dirty = true; }
    if (!T.dirty || t - T.last < 30) return; T.last = t; T.dirty = false;
    const eff = m => { const a = new Uint8Array(11); a.set(m.slice(0, 11)); return a; };
    const fill = (d, o) => { d[o] = 0x0f; d[o + 2] = T.m[1]; d[o + 3] = T.m[0]; d.set(eff(T.r), o + 10); d.set(eff(T.l), o + 21); };
    if (!T.bt) { const d = new Uint8Array(47); fill(d, 0); T.dev.sendReport(0x02, d).catch(e => { T.err = e.message; }); }
    else {
      const d = new Uint8Array(77); d[0] = (T.seq++ & 0x0f) << 4; d[1] = 0x10; fill(d, 2);
      const crc = crc32([0xa2, 0x31, ...d.slice(0, 73)]); d[73] = crc & 255; d[74] = crc >>> 8 & 255; d[75] = crc >>> 16 & 255; d[76] = crc >>> 24 & 255;
      T.dev.sendReport(0x31, d).catch(e => { T.err = e.message; });
    }
  };
  return T;
}
