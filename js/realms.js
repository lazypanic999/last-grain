// Her katman kendi boyutunda bir kez boyanır. Nokta ve çizgi koordinatları dünyaya göre tam pikseldir.
export function brushKit(layer, {dot,seg,poly,mix,rnd}) {
  const {g,w} = layer;
  function box(x,y,b,h,c) { g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),b,h); }
  const point = (x,y,d,c) => dot(g,x,y,d,c);
  const line = (x,y,X,Y,d,c) => seg(g,{x,y},{x:X,y:Y},d,c);
  const shape = (pts,c) => poly(g,pts.map(([x,y])=>({x,y})),c);
  const repeat = (gap,paint,start=0) => { for(let x=start;x<w+gap;x+=gap) paint(x); };
  function flag(x,y,c,side=1) {
    line(x,y,x,190,2,'#49312a'); point(x,y,4,'#eebc5b');
    shape([[x,y+3],[x+side*26,y+6],[x+side*18,y+10],[x+side*24,y+16],[x,y+14]],c);
    line(x,y+4,x+side*21,y+7,1,mix(c,'#ffe1a9',.45));
  }
  function post(x,y,b,h,c) {
    box(x,y,b,h,c);box(x,y,2,h,mix(c,'#fff4cd',.38));box(x+b-3,y,3,h,mix(c,'#1c1523',.46));
    for(const dy of [0,h-6]) { box(x-3,y+dy,b+6,6,c);box(x-3,y+dy,b+6,1,'#ffdc96'); }
  }
  return {g,w,box,point,line,shape,repeat,flag,post,rnd,mix};
}

// ---- kalite geçişi: dithered gökyüzü, bulutlar, sis perspektifi, dokulu zemin, gölgeler ----
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex = c => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// iki renk arası dikey geçişi 4x4 bayer deseniyle piksel piksel boyar (bant yok)
function ditherV(g, w, y0, y1, stops, steps = 14, noise = null) {
  const h = y1 - y0, img = g.getImageData(0, y0, w, h), d = img.data, C = stops.map(hex);
  const at = t => { t = Math.max(0, Math.min(1, t)) * (C.length - 1); const i = Math.min(C.length - 2, Math.floor(t)); return lerp3(C[i], C[i + 1], t - i); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let t = y / h; if (noise) t += noise(x, y + y0);
    const q = t * steps, base = Math.floor(q), frac = q - base, th = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
    const col = at((frac > th ? base + 1 : base) / steps), k = (y * w + x) * 4;
    d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
  }
  g.putImageData(img, 0, y0);
}
const vnoise = (x, y, s) => Math.sin(x * .013 * s + Math.sin(y * .07) * 2) * .5 + Math.sin(x * .031 * s - y * .05 + 1.7) * .3 + Math.sin(x * .0071 * s + y * .11) * .2;
function overlay(g, w, y0, y1, color, a0, a1, mode = 'source-over') {
  const gr = g.createLinearGradient(0, y0, 0, y1), [r, gg, b] = hex(color);
  gr.addColorStop(0, `rgba(${r},${gg},${b},${a0})`); gr.addColorStop(1, `rgba(${r},${gg},${b},${a1})`);
  g.save(); g.globalCompositeOperation = mode; g.fillStyle = gr; g.fillRect(0, y0, w, y1 - y0); g.restore();
}
function glow(g, x, y, rx, ry, color, a) {
  const [r, gg, b] = hex(color); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${r},${gg},${b},${a})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
}
export function landscape(scene, layers, kit) {
  const {sky,far,stand,arena,awn,fore,detail,colors:c}=scene;
  const {mix,rnd}=kit;
  const paint = (i,fn) => () => fn(brushKit(layers()[i],kit));
  const night = hex(c[0]).reduce((a, b) => a + b) < 160;
  return [
    paint(0,b=>{
      const {g,w,point}=b;
      ditherV(g, w, 0, 222, [c[0], mix(c[0], c[1], .55), c[1]], 18);
      const [x,y,d,col]=scene.sun;
      glow(g, x, y, d * 3.2, d * 3.2, col, night ? .22 : .35);
      for(let i=5;i>0;i--) point(x,y,d+i*7,mix(c[0],col,.35+(5-i)*.09));
      point(x,y,d,col); point(x - d * .18, y - d * .18, d * .55, mix(col, '#ffffff', .5));
      if (night) for (let i = 0; i < 160; i++) { const sx = rnd(0, w), sy = rnd(0, 150); g.fillStyle = mix('#ffffff', c[0], rnd(0, .7)); g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
      // katmanlı bulutlar: aydınlık üst, gölgeli alt
      const cl = mix(c[1], '#ffffff', night ? .05 : .35), cd = mix(c[0], c[1], night ? .35 : .62);
      for (let i = 0; i < 9; i++) {
        const bx = rnd(0, w), by = rnd(30, 120), n = Math.round(rnd(4, 9));
        g.globalAlpha = night ? .35 : .75;
        for (let j = 0; j < n; j++) { const px = bx + j * rnd(6, 10), py = by + rnd(-3, 2), r = rnd(5, 11); kit.dot(g, px, py + 2, r * 2, cd); }
        for (let j = 0; j < n; j++) { const px = bx + j * rnd(6, 10), py = by + rnd(-4, 0), r = rnd(4, 9); kit.dot(g, px, py, r * 2, cl); }
        g.globalAlpha = 1;
      }
      sky(b);
    }),
    paint(1,b=>{ far(b); overlay(b.g, b.w, 40, 200, c[1], 0, night ? .18 : .32, 'source-atop'); }),
    paint(2,b=>{stand(b);kit.spectators(scene); overlay(b.g, b.w, 150, 205, '#1a0c16', 0, .28, 'source-atop'); overlay(b.g, b.w, 95, 125, '#1a0c16', .18, 0, 'source-atop'); }),
    paint(3,b=>{
      const {box,w,g}=b;
      ditherV(g, w, 197, 270, [c[2], mix(c[2], c[3], .5), c[3]], 10, (x, y) => vnoise(x, y, 1) * .09);
      if (scene.smooth) { for (let y = 212; y < 270; y += scene.smooth) box(0, y, w, 1, mix(c[3], '#000000', .3)); for (let i = 0; i < 300; i++) box(rnd(0, w), rnd(210, 270), Math.ceil(rnd(2, 12)), 1, mix(c[2], '#ffffff', rnd(.05, .2))); }
      // çakıl: aydınlık üst, gölgeli alt
      if (!scene.smooth) for (let i = 0; i < 900; i++) {
        const x = rnd(0, w), y = rnd(210, 270), s = rnd(0, 1) < .8 ? 1 : 2;
        box(x, y, s + 1, 1, mix(c[2], '#fff4d8', rnd(.2, .45))); box(x, y + 1, s + 1, 1, mix(c[3], '#140a10', rnd(.2, .5)));
      }
      for (let i = 0; i < 1200; i++) { const x = rnd(0, w), y = rnd(203, 270); box(x, y, Math.ceil(rnd(1, 5)), 1, mix(c[2], c[3], rnd(.1, .95))); }
      // çatlaklar ve izler
      if (!scene.smooth) for (let i = 0; i < 26; i++) { let x = rnd(0, w), y = rnd(222, 268); g.fillStyle = mix(c[3], '#140a10', .45); for (let j = 0; j < rnd(6, 16); j++) { g.fillRect(Math.round(x), Math.round(y), 1, 1); x += rnd(.5, 1.6); y += rnd(-.8, .8); } }
      if (!scene.smooth) for (let i = 0; i < 40; i++) { const x = rnd(0, w), y = rnd(226, 262); box(x, y, 2, 1, mix(c[3], '#1a0e10', .35)); box(x + 4, y + 2, 2, 1, mix(c[3], '#1a0e10', .35)); }
      arena(b);
      // duvar dibi gölgesi ve sıcak ışık havuzları
      overlay(g, w, 206, 222, '#140a10', .42, 0);
      for (const [, lx, ly] of scene.lights || []) glow(g, lx, ly + 14, 60, 16, scene.sun[3], night ? .28 : .16);
      // duvar dibine ot öbekleri
      const grass = scene.grass || mix(c[2], '#4e6a2e', .55);
      if (scene.grass !== false) for (let i = 0; i < 70; i++) { const x = rnd(0, w), y = rnd(207, 214); for (let k = 0; k < 4; k++) { box(x + k, y - rnd(1, 5), 1, 5, k % 2 ? grass : mix(grass, '#f0e0a0', .3)); } }
    }),
    paint(3,detail), paint(4,awn), paint(5,b=>{ fore(b); overlay(b.g, b.w, 240, 270, '#0e0810', 0, .35, 'source-atop'); })
  ];
}
