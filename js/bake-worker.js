// Tam ekran döngüleri (ışık huzmesi, kutup ışığı) ana iş parçacığının dışında çizer. Bir kare 15-25 ms sürüyordu ve dövüşün
// ilk saniyelerinde takılma yapıyordu. LoopStrip (fx.js) kareleri sırayla ister, her istek bir kare döndürür.
import { createFrame, clearFrame, createFx } from '../vendor/pixelfx/core/index.js';
import { FX, blend } from './fx.js';

const jobs = new Map();
onmessage = ({ data: d }) => {
  if (!jobs.has(d.key)) jobs.set(d.key, start(d));
  const job = jobs.get(d.key);
  const { f, fx } = job, px = new Uint32Array(f.w * f.h);
  while (job.at < d.i) { fx.update(1 / d.hz); job.at++; }
  clearFrame(f); fx.draw(f); blend(f, px);
  postMessage({ key: d.key, i: d.i, buf: px.buffer }, [px.buffer]);
  if (d.i >= d.n - 1) jobs.delete(d.key);
};
function start(d) {
  while (jobs.size > 3) jobs.delete(jobs.keys().next().value);           // yarıda bırakılan diyarların işi birikmesin
  return { key: d.key, at: 0, f: createFrame(d.w, d.h), fx: createFx(FX[d.mod], d.spec) };
}
