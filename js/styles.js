// Silah ailesine göre dövüş stilleri: duruş, blok, üç hafif saldırı, ağır saldırı ve silahın ağırlığı.
// P(lean, su, sf, wu, wf, sw, legs, hy): açılar derece, 0 aşağı, 90 ileri, 180 yukarı.
// su/sf kalkan kolu (kalkansız silahlarda silaha kilitlenir), wu/wf silah kolu, sw silahın kendisi.
export function fightStyles({ Q, MA, MH }) {
  const S = {
    // Hoplit: mızrak omuz üstünde, kalkan göğüste. Yukarıdan ve alttan saplamalar.
    spearShield: { mass: 1, idle: Q(6, 76, 96, 150, 122, 100, 'std', 3), block: Q(0, 86, 102, 140, 120, 110, 'wide', 4),
      light: [
        MA({ name: 'Omuz üstü saplama', kind: 'pierce', w: Q(-6, 76, 96, 168, 152, 110, 'wide', 3), a: Q(22, 70, 96, 122, 96, 95, 'lunge', 3), f: Q(18, 72, 96, 128, 102, 96, 'lunge', 3), dmg: 7, wind: 7, lunge: 3 }),
        MA({ name: 'Alttan saplama', kind: 'pierce', w: Q(-4, 78, 98, -30, 40, 80, 'wide', 4), a: Q(26, 70, 96, 72, 88, 86, 'lunge', 4), f: Q(22, 72, 96, 76, 88, 86, 'lunge', 4), dmg: 7, wind: 6 }),
        MA({ name: 'Kalkan ve saplama', kind: 'pierce', w: Q(4, 98, 104, 152, 132, 106, 'wide', 3), a: Q(28, 62, 92, 116, 92, 92, 'lunge', 2), f: Q(24, 66, 94, 120, 94, 92, 'lunge', 2), dmg: 10, wind: 8, sever: 0.12 }),
      ],
      heavy: MH({ name: 'Koşarak saplama', kind: 'pierce', w: Q(-14, 72, 96, 172, 162, 116, 'wide', 4), a: Q(36, 60, 92, 112, 90, 90, 'lunge', 3), f: Q(40, 60, 92, 102, 88, 88, 'lunge', 4), lunge: 5.5, dmg: 18 }) },
    // İki elle mızrak: alçak duruş, ok gibi hızlı saplamalar ve yerden süpürme.
    spearTwoHand: { mass: 1, idle: Q(10, 0, 0, 40, 90, 92, 'wide', 6), block: Q(2, 0, 0, 80, 140, 150, 'wide', 5),
      light: [
        MA({ name: 'Hızlı saplama', kind: 'pierce', w: Q(0, 0, 0, 8, 68, 92, 'wide', 6), a: Q(30, 0, 0, 82, 92, 92, 'lunge', 5), f: Q(26, 0, 0, 74, 90, 92, 'lunge', 5), dmg: 7, wind: 5, rec: 10, lunge: 3.2 }),
        MA({ name: 'Yükselen saplama', kind: 'pierce', w: Q(14, 0, 0, -10, 40, 70, 'low', 9), a: Q(24, 0, 0, 96, 120, 118, 'lunge', 4), f: Q(18, 0, 0, 104, 128, 124, 'lunge', 4), dmg: 8, wind: 6 }),
        MA({ name: 'Sap süpürmesi', w: Q(-8, 0, 0, 150, 180, 212, 'wide', 4), a: Q(24, 0, 0, 60, 30, 18, 'lunge', 5), f: Q(28, 0, 0, 40, 8, -8, 'lunge', 6), dmg: 10, wind: 8, kb: 3.4 }),
      ],
      heavy: MH({ name: 'Atılıp şişleme', kind: 'pierce', w: Q(-12, 0, 0, -24, 26, 90, 'wide', 5), a: Q(40, 0, 0, 88, 92, 92, 'lunge', 6), f: Q(42, 0, 0, 86, 92, 92, 'lunge', 7), lunge: 6.5, dmg: 19 }) },
    // Sırık silahları: geniş daireler, kaldırıp biçme, tepeden yarma.
    polearm: { mass: 1.3, idle: Q(6, 0, 0, 60, 120, 142, 'wide', 4), block: Q(0, 0, 0, 90, 150, 165, 'wide', 4),
      light: [
        MA({ name: 'Geniş süpürme', w: Q(-14, 0, 0, -50, -82, -104, 'wide', 4), a: Q(24, 0, 0, 92, 92, 88, 'lunge', 4), f: Q(30, 0, 0, 132, 152, 168, 'lunge', 4), dmg: 8, wind: 9, kb: 3 }),
        MA({ name: 'Yükselen biçme', w: Q(24, 0, 0, 22, -10, -42, 'low', 9), a: Q(4, 0, 0, 140, 172, 182, 'lunge', 3), f: Q(-4, 0, 0, 160, 190, 202, 'wide', 3), dmg: 8, wind: 7 }),
        MA({ name: 'Tepeden yarma', w: Q(-18, 0, 0, 176, 202, 232, 'wide', 4), a: Q(34, 0, 0, 60, 30, 14, 'lunge', 6), f: Q(38, 0, 0, 40, 6, -12, 'lunge', 7), dmg: 12, wind: 11, sever: 0.22 }),
      ],
      heavy: MH({ name: 'Dönen kesik', w: Q(-28, 0, 0, -80, -112, -132, 'wide', 5), a: Q(30, 0, 0, 100, 94, 90, 'lunge', 5), f: Q(36, 0, 0, 150, 172, 188, 'lunge', 5), wind: 23, lunge: 4, dmg: 21, kb: 6 }) },
    // Kısa kılıç: eğilmiş, kalkan yüksekte, kılıç kalçada. Karın saplaması ve kısa doğramalar.
    shortSword: { mass: 0.85, idle: Q(18, 82, 102, 10, 70, 95, 'wide', 7), block: Q(6, 92, 106, 20, 80, 110, 'wide', 6),
      light: [
        MA({ name: 'Karın saplaması', kind: 'pierce', w: Q(8, 82, 102, -42, 40, 92, 'wide', 7), a: Q(30, 72, 100, 84, 92, 92, 'lunge', 6), f: Q(26, 74, 100, 80, 90, 92, 'lunge', 6), dmg: 7, wind: 5, rec: 10 }),
        MA({ name: 'Kısa doğrama', w: Q(4, 82, 102, 150, 176, 202, 'wide', 5), a: Q(28, 72, 100, 70, 40, 30, 'lunge', 5), f: Q(32, 72, 100, 46, 14, 4, 'lunge', 6), dmg: 7, wind: 5, rec: 10 }),
        MA({ name: 'Diz kesiği', w: Q(20, 82, 102, 100, 140, 162, 'low', 10), a: Q(34, 72, 100, 50, 20, 8, 'low', 11), f: Q(36, 72, 100, 36, 4, -10, 'low', 11), dmg: 9, wind: 6, sever: 0.14 }),
      ],
      heavy: MH({ name: 'Kalkanla sapla', kind: 'pierce', w: Q(-6, 98, 110, -42, 40, 92, 'wide', 5), a: Q(38, 72, 96, 86, 92, 92, 'lunge', 6), f: Q(40, 72, 96, 84, 92, 92, 'lunge', 6), lunge: 5, wind: 17 }) },
    // Eğri kılıç: süvari koruması, kılıç başın üstünde. Düşen kesik, bilek kesiği, çekme kesik.
    curved: { mass: 0.95, idle: Q(6, 42, 80, 132, 172, 204, 'std', 3), block: Q(0, 60, 90, 120, 160, 175, 'wide', 4),
      light: [
        MA({ name: 'Düşen kesik', w: Q(-6, 42, 80, 172, 202, 228, 'wide', 3), a: Q(26, 42, 80, 70, 40, 24, 'lunge', 4), f: Q(30, 42, 80, 40, 10, -12, 'lunge', 5), dmg: 8, wind: 6 }),
        MA({ name: 'Bilek kesiği', w: Q(16, 42, 80, 62, 40, 10, 'lunge', 4), a: Q(10, 42, 80, 112, 142, 152, 'lunge', 3), f: Q(4, 42, 80, 132, 164, 176, 'wide', 3), dmg: 7, wind: 5, rec: 10 }),
        MA({ name: 'Çekme kesik', w: Q(-4, 42, 80, -40, -62, -84, 'wide', 4), a: Q(22, 42, 80, 96, 92, 88, 'lunge', 3), f: Q(26, 42, 80, 126, 146, 162, 'lunge', 3), dmg: 10, wind: 7, sever: 0.16 }),
      ],
      heavy: MH({ name: 'Sıçrayan kesik', w: Q(-18, 42, 80, 176, 206, 236, 'low', 9), a: Q(38, 42, 80, 60, 30, 10, 'lunge', 6), f: Q(40, 42, 80, 40, 6, -12, 'lunge', 7), lunge: 5.2, wind: 19 }) },
    // Hopeş: çengelle kalkanı çek, sonra kes.
    khopesh: { mass: 1, idle: Q(10, 60, 90, 100, 140, 160, 'std', 4), block: Q(2, 84, 100, 90, 130, 150, 'wide', 4),
      light: [
        MA({ name: 'Çengelle çek', w: Q(4, 60, 90, 142, 172, 192, 'wide', 4), a: Q(24, 60, 90, 96, 112, 62, 'lunge', 3), f: Q(-6, 60, 90, 60, 70, 40, 'wide', 3), dmg: 6, wind: 6, kb: -1.5, gdmg: 2.4 }),
        MA({ name: 'Orak doğrama', w: Q(-10, 60, 90, 168, 198, 222, 'wide', 3), a: Q(28, 60, 90, 66, 38, 24, 'lunge', 5), f: Q(32, 60, 90, 42, 12, -8, 'lunge', 6), dmg: 8, wind: 7 }),
        MA({ name: 'Ters biçme', w: Q(18, 60, 90, 40, 20, -20, 'lunge', 5), a: Q(8, 60, 90, 126, 156, 170, 'lunge', 3), f: Q(2, 60, 90, 146, 178, 190, 'wide', 3), dmg: 10, wind: 7, sever: 0.16 }),
      ],
      heavy: MH({ name: 'Çek ve yar', w: Q(-16, 60, 90, 172, 204, 232, 'wide', 4), a: Q(34, 60, 90, 62, 36, 16, 'lunge', 5), f: Q(38, 60, 90, 40, 10, -6, 'lunge', 7), gdmg: 3.8 }) },
    // Gürz ve çekiç: omuzda taşınır, ağır ve yavaş. Ezme, yan savuruş, kabza dürtmesi.
    mace: { mass: 1.35, idle: Q(8, 70, 95, 140, 182, 192, 'std', 3), block: Q(0, 86, 102, 100, 150, 170, 'wide', 4),
      light: [
        MA({ name: 'Omuzdan ezme', w: Q(-8, 70, 95, 176, 206, 226, 'wide', 3), a: Q(26, 60, 90, 76, 50, 40, 'lunge', 4), f: Q(30, 60, 90, 50, 20, 8, 'lunge', 5), dmg: 9, wind: 9, gdmg: 2.6, stun: 19 }),
        MA({ name: 'Yan savuruş', w: Q(-10, 70, 95, -52, -72, -92, 'wide', 3), a: Q(22, 60, 90, 92, 92, 92, 'lunge', 3), f: Q(26, 60, 90, 122, 142, 156, 'lunge', 3), dmg: 8, wind: 8, kb: 3.2 }),
        MA({ name: 'Kabza dürtmesi', w: Q(-2, 70, 95, 40, 62, 140, 'wide', 3), a: Q(26, 60, 90, 88, 100, 150, 'lunge', 2), f: Q(22, 60, 90, 84, 98, 150, 'lunge', 2), dmg: 6, wind: 4, rec: 9, kb: 3, stun: 22 }),
      ],
      heavy: MH({ name: 'Ezici darbe', w: Q(-24, 152, 172, 176, 210, 240, 'wide', 5), a: Q(40, 40, 20, 60, 30, 10, 'lunge', 8), f: Q(42, 30, 10, 40, 6, -8, 'lunge', 9), gdmg: 4.2, wind: 25, dmg: 22, stun: 34 }) },
    // Nodaçi: kılıç arkada ve aşağıda saklanır, uzun yaylar çizer.
    nodachi: { mass: 1.25, idle: Q(6, 0, 0, -20, -30, -52, 'wide', 5), block: Q(0, 0, 0, 80, 140, 160, 'wide', 4),
      light: [
        MA({ name: 'Yükselen yay', w: Q(8, 0, 0, -24, -36, -60, 'wide', 5), a: Q(10, 0, 0, 132, 162, 176, 'lunge', 3), f: Q(4, 0, 0, 152, 182, 196, 'wide', 3), dmg: 9, wind: 9 }),
        MA({ name: 'Düşen yay', w: Q(-14, 0, 0, 176, 196, 216, 'wide', 3), a: Q(30, 0, 0, 60, 30, 18, 'lunge', 5), f: Q(34, 0, 0, 40, 8, -10, 'lunge', 6), dmg: 9, wind: 8 }),
        MA({ name: 'Ufuk kesiği', w: Q(-12, 0, 0, -62, -92, -112, 'wide', 4), a: Q(24, 0, 0, 92, 92, 90, 'lunge', 4), f: Q(30, 0, 0, 132, 152, 170, 'lunge', 4), dmg: 12, wind: 10, sever: 0.2 }),
      ],
      heavy: MH({ name: 'Büyük yarma', w: Q(-22, 0, 0, 180, 206, 236, 'low', 8), a: Q(38, 0, 0, 60, 30, 12, 'lunge', 6), f: Q(42, 0, 0, 40, 6, -10, 'lunge', 8), wind: 25, dmg: 22, sever: 0.45 }) },
    // Yıldırım: Zeus keraunosu bir mızrak gibi saplar, tepeden indirir.
    bolt: { mass: 1.2, idle: Q(-4, 40, 90, 160, 190, 200, 'std', 1), block: Q(0, 80, 100, 130, 170, 180, 'wide', 3),
      light: [
        MA({ name: 'Yıldırım dürtmesi', kind: 'pierce', w: Q(-8, 40, 90, 170, 160, 110, 'wide', 2), a: Q(24, 40, 90, 112, 96, 92, 'lunge', 2), f: Q(20, 40, 90, 118, 100, 94, 'lunge', 2), dmg: 8, wind: 6 }),
        MA({ name: 'Gök süpürmesi', w: Q(-10, 40, 90, -50, -70, -90, 'wide', 3), a: Q(22, 40, 90, 92, 92, 90, 'lunge', 3), f: Q(26, 40, 90, 124, 146, 160, 'lunge', 3), dmg: 8, wind: 7 }),
        MA({ name: 'Sağanak', w: Q(-16, 40, 90, 178, 206, 230, 'wide', 2), a: Q(30, 40, 90, 62, 34, 18, 'lunge', 5), f: Q(34, 40, 90, 40, 8, -8, 'lunge', 6), dmg: 11, wind: 9 }),
      ],
      heavy: MH({ name: 'Gök gürültüsü', w: Q(-26, 150, 172, 178, 210, 240, 'wide', 3), a: Q(40, 40, 20, 60, 30, 10, 'lunge', 8), f: Q(42, 30, 10, 40, 6, -8, 'lunge', 9), dmg: 23, wind: 22 }) },
  };
  // silah → stil. Kalkanlı mızrak hoplit stilini, kalkansız mızrak iki el stilini kullanır.
  const SPEARS = ['dory', 'hasta', 'vspear', 'reed', 'yari', 'jida', 'trident', 'bident'];
  function styleFor(weapon, shield) {
    if (SPEARS.includes(weapon)) return shield && shield !== 'none' ? 'spearShield' : 'spearTwoHand';
    return ({ naginata: 'polearm', poleaxe: 'polearm', teber: 'polearm', daneaxe: 'polearm',
      xiphos: 'shortSword', kopis: 'shortSword', harpe: 'shortSword',
      sabre: 'curved', kilij: 'curved', yatagan: 'curved', falchion: 'curved',
      khopesh: 'khopesh', mace: 'mace', hammer: 'mace', club: 'mace', sefax: 'mace',
      nodachi: 'nodachi', keraunos: 'bolt' })[weapon] || null;
  }
  // kültür duruşu: gövde eğimi, kalça yüksekliği ve tempo farkı
  const CULTURE = {
    rome: { lean: 2, hy: 1, tempo: 1 }, hellas: { lean: 0, hy: 0, tempo: 1 }, egypt: { lean: 4, hy: 1, tempo: 0.95 },
    north: { lean: 6, hy: 2, tempo: 1.08 }, japan: { lean: -4, hy: 0, tempo: 0.88 }, steppe: { lean: 8, hy: 3, tempo: 0.92 },
    ottoman: { lean: 4, hy: 2, tempo: 0.95 }, teuton: { lean: -2, hy: -1, tempo: 1.12 }, tilt: { lean: -2, hy: -1, tempo: 1.1 },
    olympus: { lean: -6, hy: -1, tempo: 0.92 }, alley: { lean: 6, hy: 2, tempo: 1 }, boxing: { lean: 4, hy: 2, tempo: 0.9 },
  };
  const tilt = (p, c) => p && ({ ...p, lean: p.lean + c.lean, hy: p.hy + c.hy });
  // tekrarı kırmak için her saldırının yüksek ve alçak kopyası
  const shift = (p, d, h) => p && ({ ...p, wu: p.wu + d, wf: p.wf + d, sw: p.sw + d * 0.8, hy: p.hy + h, lean: p.lean - d * 0.15 });
  function vary(m) {
    if (!m || m.k === 'special' || m.alts) return m;
    const alt = (d, h, tag) => ({ w: shift(m.w, d, h), a: shift(m.a, d, h), f: shift(m.f, d, h), tag });
    return { ...m, alts: [alt(16, -1, 'high'), alt(-14, 3, 'low')] };
  }
  function flavor(M, realm, style) {
    const c = CULTURE[realm] || { lean: 0, hy: 0, tempo: 1 }, st = style && S[style];
    const src = st ? { ...M, idle: st.idle, block: st.block, light: M.light.map((m, i) => ({ ...st.light[i], name: st.light[i].name })), heavy: { ...M.heavy, ...st.heavy } } : M;
    const t = m => vary({ ...m, w: tilt(m.w, c), a: tilt(m.a, c), f: tilt(m.f, c), wind: Math.max(3, Math.round(m.wind * c.tempo)) });
    const heavy = t(src.heavy);
    if (style && style.startsWith('spear') && heavy.alts) heavy.alts = [...heavy.alts, { spin: true, act: 12, kb: 6.5, knock: true, tag: 'spin' }];
    return { ...src, idle: tilt(src.idle, c), block: tilt(src.block, c), light: src.light.map(t), heavy, mass: st ? st.mass : M.mass || 1, style: style || 'base' };
  }
  return { STYLES: S, styleFor, flavor, vary };
}
