// Mesafe ve ıska bedeli: her silah kendi mesafesinde sert vurur, dibine girince kabzayla dürter; boşa savuran dengesini kaybeder.
// Temel dövüş (can, zincir, blok, özel) değişmez, yeni tuş yok; main.js buraya `ME.` ile bağlanır.
import { lang } from './lang.js';
const T = (tr, en) => lang() === 'en' ? en : tr;
const HINT = 'lastgrain.measure.hint', CLOSE = ['gladius', 'xiphos', 'dagger', 'tanto', 'vibroknife'], HEAD = ['axe', 'boardaxe', 'mace', 'hammer', 'club', 'sefax', 'khopesh', 'bottle'];
const SWEET = 1.15, NEAR = .7, OPEN = 1.25;

// silahın mesafesi (iki gövdenin merkezi arası, mantık pikseli). near: bundan yakını kabza, lo-hi: en sert yer
export function bandOf(id, W) {
  if (!W || W.free || id === 'fist' || id === 'glove') return null;
  if (CLOSE.includes(id)) return { near: 0, lo: 14, hi: 26, close: true };
  if (W.shaft) return { near: 34, lo: 42, hi: W.reach + 12, shaft: true };
  if (W.reach >= 44) return { near: 26, lo: 34, hi: W.reach + 8 };
  if (HEAD.includes(id)) return { near: 23, lo: 29, hi: W.reach + 7 };
  return { near: 22, lo: 29, hi: W.reach + 5 };
}
// boşa giden vuruşun bedeli: hafif silah az, ağır silah çok
export const whiffOf = (mass, heavy) => { const m = Math.min(1.8, Math.max(.5, mass)); return { carry: (heavy ? 2.1 : .8) * m, lag: heavy ? Math.round(7 * m) : Math.round(2 * m) }; };

export function makeMeasure(K) {
  const { game, player, enemy, WEAPONS, GROUND, WW, ctx, popup, center, SFX, dust, clamp, WT } = K, stat = { near: 0, sweet: 0, mid: 0, open: 0, whiff: 0, bait: 0 };
  let seen = null;
  const band = F => F.noWeapon || F.weaponHand === 'none' ? null : bandOf(F.weapon, WEAPONS[F.weapon]), gap = () => Math.abs(player.x - enemy.x);
  const fresh = () => ({ offT: 0, baitT: 0, meCd: 0 });
  const say = (F, tr, en, c) => { if (F !== player || F.meCd > 0) return; F.meCd = 80; popup(T(tr, en), F.x, GROUND - 98, c); };
  // silahın kendisiyle vurulmayan hareketlerde mesafe aranmaz
  const plain = a => a.kind !== 'punch' && a.kind !== 'bash' && a.kind !== 'ground' && a.kind !== 'dash' && !a.reverse && !a.spin && !a.grounded;
  function zone(F, a, d) { const b = band(F); return !b || !plain(a) ? '' : d < b.near ? 'near' : d >= b.lo && d <= b.hi ? 'sweet' : 'mid'; }

  function deal(A, O, a, dmg, heavy) {
    const z = A.zone = zone(A, a, Math.abs(A.x - O.x)); if (z) stat[z]++;
    if (z === 'near') { dmg *= NEAR; say(A, 'ÇOK YAKIN', 'TOO CLOSE', '#a8947c'); }
    else if (z === 'sweet') { if (!band(A).close) dmg *= SWEET; if (heavy) say(A, 'TAM MESAFE', 'RIGHT DISTANCE', '#ffe4ad'); }      // kısa silahın yakın bonusu grit.js'te
    if (O.offT > 0) { dmg *= K.realm() === 'japan' ? 1.1 : OPEN; O.offT = 0; stat.open++; popup(T('DENGESİZ YAKALANDI', 'CAUGHT OFF BALANCE'), O.x, GROUND - 90, '#ff8959'); }
    return dmg;
  }
  // atılan adım silahın mesafesinde durur, rakibin dibine yapışmaz
  const stand = (F, a) => { const b = band(F); return b && !b.shaft && plain(a) ? Math.max(18, b.near + 3) : 18; };
  function whiff(F, a, heavy) {
    const w = whiffOf(WT.mass(F), heavy), free = WEAPONS[F.weapon]?.free || F.weapon === 'fist'; stat.whiff++;
    F.penalty += w.lag; F.offT = 14 + w.lag * 2; if (F.jy > 0 || a.kind === 'dash') return;
    F.vx += F.face * w.carry * (free ? .6 : 1) * clamp((gap() - 16) / 16, 0, 1);                                                       // rakibin içinden geçirmez
    if (heavy) { dust(F.x + F.face * 8, 5); SFX.play('foot', { vol: .45, rate: .85 }); if (gap() < 90) say(F, 'DENGEN BOZULDU', 'OFF BALANCE', '#ff8959'); }
  }
  function tick(F) { if (F.meCd > 0) F.meCd--; if (F.offT > 0 && !['active', 'recover', 'hit'].includes(F.state)) F.offT = 0; else if (F.offT > 0) F.offT--; }

  // yapay zekâ: dibine girilince kendi mesafesini açar, hazırlanan vuruşun ucundan geri çekilip boşa düşürür
  function ai(i, me, pl) {
    if (!i || me.dead || game.state !== 'fight' || !me.canAct() || me.jy > 0) { if (me) me.baitT = 0; return i; }
    const b = band(me), d = gap(), away = pl.x > me.x ? 'left' : 'right', room = away === 'left' ? me.x > 54 : me.x < WW - 54, k = game.difficulty.defense, step = { [away]: true };
    if (!room || i.dodge || i.throw || i.up) { me.baitT = 0; return i; }
    if (me.baitT > 0) { me.baitT--; return pl.state === 'windup' ? step : i; }
    if (pl.state === 'windup' && pl.t === 4 && !i.block && !me.tired && d > (pl.reach || 36) - 12 && d < (pl.reach || 36) + 14 && Math.random() < .3 * k) { me.baitT = 16; stat.bait++; return step; }
    if (b && !b.close && d < b.near + 2 && !i.block && !['recover', 'stagger', 'down'].includes(pl.state) && Math.random() < .55 * k) return step;
    return i;
  }

  // oyuncunun önünde, yerde silahının mesafesi: rakip içindeyse altın, değilse soluk
  function mark() {
    if (game.state !== 'fight' || ['demo', 'versus'].includes(game.mode) || player.dead || enemy.dead) return;
    const b = band(player), d = gap(); if (!b || d > 130) return;
    const f = player.face, on = d >= b.lo && d <= b.hi, y = GROUND + 6, x = q => Math.round(player.x + f * q);
    ctx.fillStyle = '#140e12'; for (let q = b.lo; q <= b.hi; q += on ? 1 : 3) ctx.fillRect(x(q), y + 1, 1, 1);
    ctx.fillStyle = on ? '#ffd34d' : d < b.near ? '#b0503a' : '#e8d8b8'; for (let q = b.lo; q <= b.hi; q += on ? 1 : 3) ctx.fillRect(x(q), y, 1, 1);
    for (const q of [b.lo, b.hi]) ctx.fillRect(x(q), y - 2, 1, 3);
  }
  function hud() {
    if (game.state !== 'fight' || game.round !== 1 || ['demo', 'versus', 'practice'].includes(game.mode) || game.timer < 500 || game.timer > 860 || !band(player)) return;
    if (seen == null) { try { seen = +localStorage.getItem(HINT) || 0; } catch { seen = 0; } }
    if (seen >= 6) return; center(T('YERDEKİ ÇİZGİ SİLAHININ EN SERT VURDUĞU YER', 'THE LINE ON THE GROUND IS WHERE YOUR WEAPON HITS HARDEST'), 100, 1, '#ffcf73');
    center(T('BOŞA SAVURAN DENGESİNİ KAYBEDER', 'A MISSED SWING COSTS YOUR BALANCE'), 111, 1, '#d8c4a8');
    if (game.timer === 860) try { localStorage.setItem(HINT, ++seen); } catch {}
  }
  function test() {
    const L = Object.entries(WEAPONS).map(([id, W]) => [id, bandOf(id, W)]).filter(e => e[1]), bad = L.filter(([, b]) => !(b.near <= b.lo && b.lo < b.hi)).map(e => e[0]);
    const h = whiffOf(1.6, true), l = whiffOf(.7, false); return { pass: !bad.length && L.length > 20 && h.lag > l.lag && h.carry > l.carry, detail: bad.length ? bad.join() : L.length + ' silah' };
  }
  return { fresh, deal, stand, whiff, tick, ai, mark, hud, test, band, stat };
}
