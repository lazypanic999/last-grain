// Savaşçılar Salonu: yenilen her savaşçının portresi, hayatı ve oyuncuyla hesabı. Buradan yola onunla çıkılır, yine dövüşülür
// ya da bağışlanan biri yoldaş seçilir. Yoldaş, Ölüm Yolu'nda can 30'un altına inince bir kez dövüşe girer.
// Metinler T(tr, en) ile burada durur. Defter gauntlet.js'teki `lastgrain.foes.v1`: w yendi, l yenildi, sp bağışladı, ex öldürdü.
import { lang } from './lang.js';
const T = (tr, en) => lang() === 'en' ? en : tr;
const MERCY = 'lastgrain.mercy.v1', ALLY = 'lastgrain.ally.v1', RUN_KEY = 'lastgrain.run.v1';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const HELP_AT = 30;                                   // can bu sınırın altına inince yoldaş gelir

export function makeHall(K) {
  const { game, player, enemy, POOLS, popup, SFX, GROUND, W, ctx, SS, hiDraw, portrait, PW, PH, incarnate, LT, wrap, ui, menu, panel, text, center, meter, OUT, RUN, GR, newFighter } = K;
  const GOLD = '#ffdf90', SOFT = '#f4e4c4', DIM = '#a8947c', RED = '#ff8a6a', GREEN = '#89ebbf', TEAL = '#97dfd1';
  const realms = () => [...new Set([...K.LEVEL_ORDER, ...Object.keys(POOLS)])].filter(r => POOLS[r]), key = (r, t) => r + ':' + t, S = { r: 0, i: 0, act: false, t: 0 };
  const foes = () => load('lastgrain.foes.v1', {}), find = (r, t) => POOLS[r]?.list.find(v => v.title === t);
  const won = (F, r, v) => (F[key(r, v.title)]?.w || 0) > 0, count = (F, r) => POOLS[r].list.filter(v => won(F, r, v)).length;
  const who = new Map(), man = (r, v) => { const k = key(r, v.title); if (!who.has(k)) who.set(k, incarnate(r, v)); return who.get(k); };
  const full = (F = foes()) => realms().filter(r => count(F, r) === POOLS[r].list.length).length;     // biten diyar: yolda +1 kart değiştirme
  const total = () => realms().reduce((n, r) => n + POOLS[r].list.length, 0), beaten = (F = foes()) => realms().reduce((n, r) => n + count(F, r), 0);

  // ---------- portre: yenilmeyen savaşçı koyu siluet ----------
  const shades = new Map(), stills = new Map();
  function face(r, v, known) {
    const m = man(r, v), c = portrait({ name: m.name, title: v.title, kind: v.spec.kind, pal: {}, face: 1 }); if (!c || known) return c;
    const k = key(r, v.title); if (shades.has(k)) return shades.get(k);
    const s = document.createElement('canvas'); s.width = PW; s.height = PH; const g = s.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#23161a'; g.fillRect(0, 0, PW, PH);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3c272a'; for (let y = 0; y < PH; y += 2) for (let x = (y >> 1 & 1) * 2; x < PW * .45; x += 4) g.fillRect(x, y, 2, 2); shades.set(k, s); return s;
  }
  // z: 1 ızgara, 2 büyük portre. x, y mantık pikseli
  function frame(r, v, x, y, z, known, on) {
    const bk = key(r, v.title), big = z > 1 && known && (stills.get(bk) || K.still?.({ name: man(r, v).name, title: v.title, kind: v.spec.kind })); if (big) stills.set(bk, big);   // büyük çerçevede dört kat ayrıntılı büst
    const c = big || face(r, v, known), w = PW * z, h = PH * z, X = x * SS, Y = y * SS;
    hiDraw(() => {
      const box = (o, k) => { ctx.fillStyle = k; ctx.fillRect(X - o, Y - o, w + o * 2, h + o * 2); };
      box(6, OUT); box(5, on ? '#fff0b8' : known ? '#c08a34' : '#4a3426'); box(3, on ? '#d8a040' : known ? '#7a4c1a' : '#2a1a16'); box(1, OUT);
      const C = known ? ['#4a241c', '#3e1e1a', '#331818', '#281316', '#1e0f13', '#160b10'] : ['#0f090c'], q = h / C.length; C.forEach((k, i) => { ctx.fillStyle = k; ctx.fillRect(X, Y + Math.round(i * q), w, Math.ceil(q)); });
      ctx.imageSmoothingEnabled = false; if (c) ctx.drawImage(c, X, Y, w, h);
    });
  }

  // ---------- ekran ----------
  const lines = (s, n, x, y, c, max, h = 10) => { const L = wrap(LT(s), n), M = L.slice(0, max); if (L.length > max) M[max - 1] = M[max - 1].replace(/[.,;]?\s*\S*$/, '...'); M.forEach((l, i) => text(l, x, y + i * h, 1, c)); return y + M.length * h; };
  const COLS = 4, GX = 117, GY = 47, CW = 42;
  function open() { const F = foes(), R = realms(); S.act = false; S.t = 0; const k = Math.max(0, R.findIndex(r => count(F, r))); if (!count(F, R[S.r])) { S.r = k; S.i = Math.max(0, POOLS[R[k]].list.findIndex(v => won(F, R[k], v))); } game.state = 'hall'; }
  function go(dr, i) { const R = realms(), n = R.length; S.r = (S.r + dr + n) % n; const L = POOLS[R[S.r]].list.length; S.i = Math.max(0, Math.min(L - 1, i < 0 ? L - 1 : i)); }
  function nav(L) {
    const N = ui.nav; if (!N) return; ui.nav = null; const s = S.i + N[0]; SFX.blip();
    if (N[0]) { if (s < 0) go(-1, -1); else if (s >= L.length) go(1, 0); else S.i = s; return; }
    const col = S.i % COLS, row = Math.floor(S.i / COLS) + N[1], last = Math.floor((L.length - 1) / COLS);
    if (row < 0) { go(-1, 0); const m = POOLS[realms()[S.r]].list.length; S.i = Math.min(m - 1, Math.floor((m - 1) / COLS) * COLS + col); } else if (row > last) go(1, col); else S.i = Math.min(L.length - 1, row * COLS + col);
  }
  const over = (x, y, w, h) => ui.mouse.x >= x && ui.mouse.x < x + w && ui.mouse.y >= y && ui.mouse.y < y + h;
  function draw() {
    S.t++; RUN.veil(); const R = realms(), F = foes(), M = load(MERCY, {}), n = beaten(F), N = total();
    text(T('SAVAŞÇILAR SALONU', 'HALL OF WARRIORS'), 10, 9, 3, GOLD); text(n + ' / ' + N, 470, 8, 2, '#e0b070', OUT, 'r'); meter(340, 21, 130, 4, n / N, '#d8a040');
    panel(6, 32, 100, 220); panel(110, 32, 176, 220); panel(290, 32, 184, 220);
    if (!S.act) { nav(POOLS[R[S.r]].list); if (ui.wheel) { go(Math.sign(ui.wheel), 0); ui.wheel = 0; } }
    const rh = Math.min(13, Math.floor(212 / R.length));
    R.forEach((r, i) => {
      const y = 38 + i * rh, on = i === S.r, c = count(F, r), m = POOLS[r].list.length; if (ui.mouse.click && over(8, y - 2, 96, rh)) { ui.mouse.click = false; S.act = false; S.r = i; S.i = 0; SFX.blip(); }
      if (on) { ctx.fillStyle = '#5a2a18'; ctx.fillRect(10, y - 2, 92, 11); ctx.fillStyle = '#d8a040'; ctx.fillRect(10, y - 2, 2, 11); }
      text(K.levelName(r), 15, y + 1, 1, on ? GOLD : c ? '#d8c4a8' : '#7a6a5c'); text(c === m ? T('TAM', 'ALL') : c + '/' + m, 99, y + 1, 1, c === m ? GREEN : on ? GOLD : DIM, OUT, 'r');
    });
    const realm = R[S.r], L = POOLS[realm].list, CH = L.length > 12 ? 50 : 63; S.i = Math.min(S.i, L.length - 1);
    L.forEach((v, i) => {
      const x = GX + i % COLS * CW, y = GY + Math.floor(i / COLS) * CH - 6, f = F[key(realm, v.title)], k = won(F, realm, v), m = M[key(realm, v.title)];
      if (ui.mouse.click && over(x - 3, y - 3, CW - 2, CH - 4)) { ui.mouse.click = false; if (S.i === i && !S.act && k) { S.act = true; game.menus.hallact = null; SFX.ok(); } else { S.i = i; S.act = false; SFX.blip(); } }
      frame(realm, v, x, y, 1, k, S.i === i);
      if (f) text(`${f.w} - ${f.l}`, x + 16, y + 41, 1, f.w > f.l ? GREEN : f.w < f.l ? RED : SOFT, OUT, 'c');
      if (CH > 50 && k && (m || f.ex)) text(m ? T('SAĞ', 'ALIVE') : T('ÖLÜ', 'DEAD'), x + 16, y + 49, 1, m ? m.mad ? '#d890ff' : TEAL : '#b84a38', OUT, 'c');
    });
    const v = L[S.i], k = won(F, realm, v), f = F[key(realm, v.title)] || { w: 0, l: 0 }, m = M[key(realm, v.title)], man1 = man(realm, v), x = 298;
    frame(realm, v, x + 1, 41, 2, k, false);
    let y = lines(k ? man1.name : T('HENÜZ YENMEDİN', 'NOT BEATEN YET'), 18, 371, 40, k ? GOLD : DIM, 3) + 2; y = lines(v.title, 18, 371, y, '#d8a878', 2) + 2;
    if (k) { const b = man1.bio; for (const q of [b?.born, b?.died]) if (q && y < 95) y = lines(q, 18, 371, y, DIM, y < 85 ? 2 : 1); }
    text(f.w || f.l ? T(`${f.w} YENDİN  ${f.l} YENİLDİN`, `${f.w} WON  ${f.l} LOST`) : '', 371, 105, 1, SOFT);
    if (!k) {
      lines(f.l ? T(`Seni ${f.l} kez yendi. Onu yere serdiğinde yüzü ve hayatı burada açılır.`, `They beat you ${f.l === 1 ? 'once' : f.l + ' times'}. Put them down and their face and life appear here.`) : T('Yüzü karanlıkta. Hangi modda olursa olsun onu yendiğinde yüzü ve hayatı burada açılır.', 'The face stays dark. Beat them in any mode and their face and life appear here.'), 36, x, 126, SOFT, 4);
      reward(realm, F, x); S.act = false; ui.enter = false;
    } else if (S.act) actions(realm, v, man1, m, x);
    else {
      let yy = lines(man1.why || '', 36, x, 122, SOFT, 9) + 3; const tr = GR.traitOf(v.spec.weapon); if (tr) yy = lines(GR.SAY(tr), 36, x, yy, '#ffcf73', 1); 
      if (m || f.ex) lines(m ? m.mad ? T('Bağışladın. Kin tutuyor.', 'You spared them. They hold a grudge.') : T('Bağışladın. Sana borçlu.', 'You spared them. They owe you.') : T('Onu öldürdün.', 'You killed them.'), 36, x, 238, m ? m.mad ? '#d890ff' : TEAL : '#d86a50', 1); else reward(realm, F, x);
      if (ui.enter && S.t > 8) { ui.enter = false; S.act = true; game.menus.hallact = null; SFX.ok(); }
    }
    center(S.act ? T('ENTER  SEÇ     ESC  VAZGEÇ', 'ENTER  CHOOSE     ESC  CANCEL') : T('YÖN TUŞLARI  GEZ     ENTER  SEÇENEKLER     ESC  GERİ', 'ARROWS  LOOK AROUND     ENTER  OPTIONS     ESC  BACK'), 258, 1, GOLD);
    if (ui.back) { ui.back = false; SFX.back(); if (S.act) S.act = false; else RUN.home(); }
  }
  function reward(realm, F, x) { const left = POOLS[realm].list.length - count(F, realm); lines(left ? T(`Diyarı bitir: yolda +1 kart değiştirme. Kalan ${left}.`, `Finish this realm: +1 card deal on the road. ${left} left.`) : T('Diyar tamam: yolda +1 kart değiştirme.', 'Realm complete: +1 card deal on the road.'), 36, x, 232, left ? DIM : GREEN, 2, 9); }
  function actions(realm, v, h, m, x) {
    const old = load(RUN_KEY, null), mine = load(ALLY, null) === key(realm, v.title), rows = [];
    if (!v.final) rows.push({ id: 'walk', label: T('ONUNLA YOLA ÇIK', 'WALK THE GAUNTLET AS THEM'), act: () => { RUN.begin({ realm, title: v.title }); } });
    rows.push({ id: 'fight', label: T('YENİDEN DÖVÜŞ', 'FIGHT THEM AGAIN'), act: () => RUN.beginGrudge({ realm, title: v.title, name: h.name }) });
    if (m && !m.mad) rows.push({ id: 'ally', label: mine ? T('YOLDAŞLIKTAN ÇIKAR', 'RELEASE AS COMPANION') : T('YOLDAŞ SEÇ', 'CHOOSE AS COMPANION'), act: () => { save(ALLY, mine ? null : key(realm, v.title)); SFX.play('perfect'); } });
    rows.push({ id: 'back', label: T('GERİ', 'BACK'), act: () => { S.act = false; } });
    const st = menu('hallact', rows, x, 122, 168, 20), id = rows[Math.min(st.sel, rows.length - 1)]?.id;
    const say = { walk: old ? T(`Kayıtlı yolun (${old.n} / 15) silinir, bu bedenle baştan başlarsın.`, `Your saved road (${old.n} of 15) is erased and you start over in this body.`) : T('On beş rakibin hepsine onun bedeninde çıkarsın.', 'Face all fifteen rivals in this body.'), fight: T('Tek dövüş. Karşına yine bu savaşçı çıkar.', 'A single fight against this warrior.'),
      ally: T(`Ölüm Yolu'nda canın ${HELP_AT} altına inince bir kez yardımına gelir.`, `On the gauntlet they step in once when you drop below ${HELP_AT} health.`), back: '' }[id];
    lines(say || '', 36, x, 210, SOFT, 3);
  }

  // ---------- yoldaş: gerçek bir dövüşçü gibi yürür, bir ağır vuruş indirir ve çekilir ----------
  let A = null, phase = null, t = 0, tries = 0, landed = false, ally = null;
  // yola çıkarken: seçilen yoldaş, yoksa bağışlanıp kin tutmayanlardan biri
  function pickAlly(body) {
    const M = load(MERCY, {}), ok = k => { const [r, ...q] = k.split(':'), title = q.join(':'); return M[k] && !M[k].mad && find(r, title) && r + title !== body.realm + body.title ? { realm: r, title } : null; };
    const c = load(ALLY, null); if (c && ok(c)) return ok(c); const L = Object.keys(M).map(ok).filter(Boolean); return L[Math.floor(Math.random() * L.length)] || null;
  }
  // el başında hazırlanır: ilk çizim dövüşün ortasında takılmasın
  function ready() {
    A = phase = null; const r = RUN.S.run; if (game.mode !== 'run' || !r?.ally || r.helped) return; const v = find(r.ally.realm, r.ally.title); if (!v) return;
    ally = man(r.ally.realm, v); A = newFighter(); A.configure(ally); A.reset(-60, 1); A.envCollide = () => {};
    const c = document.createElement('canvas'); c.width = 120; c.height = 110; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 60, 100 - GROUND); A.x = 0; A.draw(g, 1); A.x = -60;
  }
  function come() {
    const f = player.x < enemy.x ? -1 : 1;                      // rakibin arkasından girer: oyuncuyla üst üste binmez
    RUN.S.run.helped = true; phase = 'in'; t = 0; A.reset(f > 0 ? game.cam - 22 : game.cam + W + 22, f); A.stats = { ...A.stats, speed: Math.max(1.9, A.stats.speed * 1.7) }; tries = 0;
    popup(T('YOLDAŞIN GELDİ', 'YOUR COMPANION IS HERE'), player.x, GROUND - 96, TEAL); SFX.play('horn', { vol: .7 }); SFX.crowdBig(); game.excite = 1;
  }
  const calm = () => game.state === 'fight' && !game.lock && !player.dead && !enemy.dead;
  function tick() {
    if (!A) return; if (!phase) { if (calm() && !game.bushido && player.hp > 0 && player.hp < HELP_AT && enemy.hp > 0) come(); return; }
    if (phase === 'gone' || game.frozen > 0) return; t++; A.hp = A.dhp = 100; A.st = 100; A.bleed = A.burn = 0;
    const d = enemy.x - A.x, f = Math.sign(d) || 1, near = Math.min(46, Math.max(24, A.reach * .8)), inp = {};
    if (phase === 'in') {
      if (!calm() || t > 420) { phase = 'out'; A.noFace = true; }
      else if (Math.abs(d) > near) inp[f > 0 ? 'right' : 'left'] = true;
      else if (A.canAct() && !enemy.invuln && !['down', 'wake', 'active'].includes(enemy.state)) { A.startAtk(A.moves.heavy); phase = 'hit'; landed = false; t = 0; }
    } else if (phase === 'hit') {
      if (A.state === 'windup' && calm()) { if (enemy.state === 'block') enemy.set('idle'); enemy.guardBroken = Math.max(enemy.guardBroken, 4); enemy.crouch = false; }
      if (A.hitDone) landed = true;
      if (A.canAct() && t > 20) { if (!landed && ++tries < 3 && calm()) phase = 'in'; else { phase = 'out'; A.noFace = true; } t = 0; }
    } else { const g = A.x < player.x ? -1 : 1; if (t > 26) { A.face = g; inp[g > 0 ? 'right' : 'left'] = true; } if (t > 26 && game.state !== 'fight') A.vx = g * 1.6; if (A.x < game.cam - 40 || A.x > game.cam + W + 40) { phase = 'gone'; return; } }
    A.update(inp, enemy);
  }
  // yoldaşın darbesi: yere serer, öldürmez, son vuruş oyuncunundur
  const helped = (F, opp, dmg) => { if (F !== A) return dmg; F.forceDown = true; return Math.min(Math.max(12, Math.min(20, dmg)), Math.max(0, opp.hp - 2)); };
  const live = () => A && phase && phase !== 'gone' && game.mode === 'run';
  const drawAlly = () => { if (live()) { A.drawShadow(); A.draw(); } };

  // ---------- ana menü satırı, yeni gelen haberi ----------
  const row = () => ({ id: 'hall', p: 0, label: T('SAVAŞÇILAR SALONU', 'HALL OF WARRIORS'), short: T('SALON', 'HALL'), info: T(`Yendiğin ${beaten()} savaşçı burada. Toplam ${total()}.`, `${beaten()} of ${total()} warriors beaten.`), act: open });
  function test() { const F = foes(), n = realms().reduce((s, r) => s + new Set(POOLS[r].list.map(v => v.title)).size, 0); return { pass: n === total() && beaten(F) <= n && helped(player, enemy, 9) === 9, detail: n + ' savaşçı' }; }
  return { S, draw, open, row, full, beaten, total, pickAlly, ready, tick, drawAlly, helped, test, nameOf: b => LT(man(b.realm, find(b.realm, b.title)).name), get ally() { return A; }, get phase() { return phase; } };
}
