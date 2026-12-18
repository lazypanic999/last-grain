// Bir sınıfın yolu diğerinin ilerlemesini silmez. Kazanılan teknikler ortaktır.
const key = 'arena.yol.v1';
export const ranks = ['Çaylak','Usta','Şampiyon','Diyar Efendisi'];
export function readRoad(storage) {
  try {
    const v = JSON.parse((storage || window.localStorage).getItem(key));
    if (v && typeof v.last === 'string' && Array.isArray(v.unlocks) && v.heroes &&
        Object.values(v.heroes).every(h => Number.isInteger(h.step) && h.step >= 0 && Array.isArray(h.medals))) return v;
  } catch {}
  return { last:'murmillo', heroes:{}, unlocks:[] };
}
export function writeRoad(data, storage) {
  try { (storage || window.localStorage).setItem(key, JSON.stringify(data)); return true; }
  catch { return false; }
}
export function encounter(step, order, levels) {
  const final = step >= order.length * 4;
  const id = final ? order.reduce((a,b) => levels[a].aiProfile.power > levels[b].aiProfile.power ? a : b) : order[Math.floor(step/4)];
  const rank = final ? 3 : step%4;
  const def = levels[id];
  return { id, step, rank, final, boss:rank === 3, name:final ? 'Final düellosu' : ranks[rank],
    rival:rank % 2 ? def.e : def.p, profile:def.aiProfile };
}
export function record(road, hero, match, grade) {
  if (hero.step !== match.step) return;
  hero.medals.push(grade);
  hero.step++;
  if (match.boss && !match.final && !road.unlocks.includes(match.id)) road.unlocks.push(match.id);
}
export function score(F) {
  const timing = Math.min(100, Math.round(200 * F.precise / Math.max(1,F.attempted)));
  const styles = F.variety.size, damage = Math.round(100-F.hp);
  const sum = timing + Math.min(100, styles*20) + 100-damage;
  return { timing, styles, damage, grade:sum >= 220 ? 'Altın' : sum >= 135 ? 'Gümüş' : 'Bronz' };
}
export function testRoad(order,levels) {
  const store = new Map();
  const fake = {getItem:k=>store.get(k), setItem:(k,v)=>store.set(k,v)};
  const road = readRoad(fake), hero = road.heroes.murmillo = {step:0,medals:[]};
  for (let i=0;i<=order.length*4;i++) record(road,hero,encounter(i,order,levels),'Altın');
  writeRoad(road,fake);
  const saved = readRoad(fake);
  return saved.heroes.murmillo?.step === order.length*4+1 && saved.unlocks.length === order.length;
}
