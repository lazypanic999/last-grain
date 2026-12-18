// pixelfx köprüsü: pixelfx (MIT, patch-gg/pixelfx) efektlerini oyunun canvas'ına çizer.
// Her katman kendi pixelfx frame'ine çizilir, composite() ile şeffaf RGBA'ya çevrilip ana canvas'a bindirilir.
import { createFrame, clearFrame, createFx, composite } from '../vendor/pixelfx/core/index.js';
import * as brazier from '../vendor/pixelfx/fx/fire/brazier.js';
import * as parry from '../vendor/pixelfx/fx/impacts/parry.js';
import * as hitSpark from '../vendor/pixelfx/fx/impacts/hit-spark.js';
import * as critHit from '../vendor/pixelfx/fx/impacts/crit-hit.js';
import * as bluntHit from '../vendor/pixelfx/fx/impacts/blunt-hit.js';
import * as bird from '../vendor/pixelfx/fx/critters/bird.js';
import * as rays from '../fx/arena-rays.js';
import * as aurora from '../fx/arena-aurora.js';
import * as campfire from '../vendor/pixelfx/fx/fire/campfire.js';
import * as torch from '../vendor/pixelfx/fx/fire/torch.js';
import * as candle from '../vendor/pixelfx/fx/fire/candle.js';
import * as snow from '../vendor/pixelfx/fx/weather/snow.js';
import * as blossoms from '../vendor/pixelfx/fx/weather/cherry-blossoms.js';
import * as rain from '../vendor/pixelfx/fx/weather/rain.js';
import * as fireflies from '../vendor/pixelfx/fx/weather/fireflies.js';
import * as burning from '../vendor/pixelfx/fx/status/burning.js';
import * as groundSlam from '../vendor/pixelfx/fx/impacts/ground-slam.js';

import * as landing from '../vendor/pixelfx/fx/impacts/heavy-landing.js';
import * as alert from '../vendor/pixelfx/fx/ui/exclamation.js';
import * as fog from '../vendor/pixelfx/fx/weather/fog.js';
import * as blizzard from '../vendor/pixelfx/fx/weather/blizzard.js';
import * as leaves from '../vendor/pixelfx/fx/weather/falling-leaves.js';
export const FX = { fog, blizzard, leaves, alert, landing, brazier, parry, hitSpark, critHit, bluntHit, bird, rays, aurora, campfire, torch, candle, snow, blossoms, rain, fireflies, burning, groundSlam };

// Arena paletleri: efektlerin renklerini gün batımına ve kana göre ayarla
export const PAL = {
  blood: ['#1a0306', '#3d070d', '#6e0c14', '#a3141c', '#d22a24', '#ff6a3a', '#ffd0a0', '#ffffff'],
  bloodSpark: ['#2a0508', '#6e0c14', '#b3201c', '#f05a2a', '#ffb060', '#fff0c0', '#ffffff'],
  sand: ['#2a1a12', '#5a3c28', '#8a6646', '#b8946a', '#dcc29a', '#f2e2c4', '#ffffff'],
  sunset: ['#1a0c06', '#4a2410', '#8a4a1c', '#d08a3c', '#f6c070', '#fff0c8', '#ffffff'],
  pigeon: ['#0e0c14', '#2a2632', '#4a4452', '#6e6676', '#948c9a', '#c4bcc6', '#efe8ee'],
};

export class FxLayer {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.frame = createFrame(w, h);
    this.img = new ImageData(w, h);
    this.canvas = document.createElement('canvas'); this.canvas.width = w; this.canvas.height = h;
    this.g = this.canvas.getContext('2d');
    this.list = [];
  }
  spawn(mod, o) { const fx = createFx(mod, o); this.list.push(fx); return fx; }
  update(dt) {
    for (const fx of this.list) fx.update(dt);
    this.list = this.list.filter(fx => !fx.done());
  }
  clear() { this.list.length = 0; }
  // sadece kendi canvas'ına çiz (ör. iki karede bir güncellenen ışık huzmeleri)
  renderTo(cam = 0, layer) {
    const f = this.frame; f.ox = Math.round(cam); f.oy = 0; clearFrame(f);
    for (const fx of this.list) fx.draw(f, layer);
    composite(f, this.img.data, null); this.g.putImageData(this.img, 0, 0);
    return this.canvas;
  }
  // world → ekran: frame'in sol üstü kameranın x'i
  render(ctx, cam, layer, filter) {
    const f = this.frame; f.ox = Math.round(cam); f.oy = 0;
    clearFrame(f);
    let any = false;
    for (const fx of this.list) { if (filter && !filter(fx)) continue; fx.draw(f, layer); any = true; }
    if (!any) return;
    composite(f, this.img.data, null);
    this.g.putImageData(this.img, 0, 0);
    ctx.drawImage(this.canvas, 0, 0);
  }
}
