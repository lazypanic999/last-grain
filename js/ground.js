// Zemin: her diyarın yeri neyse ayaktan kalkan toz, düşen gövdenin ve silahın sesi de odur.
//   c   toz renkleri      n   toz miktarı çarpanı      wet  toz yerine sıçrayan su
//   step ayak sesi        land [ses, seviye, hız] düşen gövdeye eklenen ses
//   drop [ses, seviye, hız, metalin payı] yere düşen silah   slam  yere çarpma efektinin renkleri
const slam = (a, b, c, d, e) => [a, b, c, d, e, '#f4efe6', '#ffffff'];
const KIND = {
  sand:  { c: ['#e2c590', '#d6b67f', '#ead2a4'], n: 1, step: 'gravel', land: ['sandthrow', .5, .75], drop: ['sandthrow', .4, 1.1, .55], slam: ['#2a1a12', '#5a3c28', '#8a6646', '#b8946a', '#dcc29a', '#f2e2c4', '#ffffff'], stone: '#8a6646' },
  snow:  { c: ['#ffffff', '#dfe8f8', '#b8c8e4'], n: 1.6, step: 'snowstep', land: ['snowstep', .9, .6], drop: ['snowstep', .7, .8, .25], slam: slam('#3a4a70', '#6a80b0', '#94aad4', '#b8c8e4', '#dfe8f8'), stone: '#b8c8e4' },
  grass: { c: ['#8a7a3a', '#a08a4a', '#6a7a34'], n: .8, step: 'foot', land: ['gravel', .35, .7], drop: ['foot', .5, .9, .5], slam: slam('#2a2410', '#4a4420', '#6a6430', '#8a7a3a', '#b0a060'), stone: '#6a6430' },
  night: { c: ['#5a6a64', '#46584e', '#74847a'], n: .7, step: 'foot', land: ['gravel', .35, .7], drop: ['foot', .5, .9, .5], slam: slam('#101a18', '#22322c', '#384a42', '#5a6a64', '#84948a'), stone: '#46584e' },
  stone: { c: ['#b8a898', '#988878', '#d0c4b4'], n: .55, step: 'gravel', land: ['g_stone', .22, .8], drop: ['ring', .3, .9, 1], slam: slam('#241c1a', '#4a3e38', '#74645a', '#988878', '#c8bcac'), stone: '#74645a' },
  dark:  { c: ['#6a5a6e', '#544660', '#84748a'], n: .5, step: 'gravel', land: ['g_stone', .22, .8], drop: ['ring', .3, .85, 1], slam: slam('#140e1a', '#2c2234', '#443850', '#6a5a6e', '#948498'), stone: '#443850' },
  petal: { c: ['#d8b0bc', '#b890a0', '#f0ccd4'], n: .6, step: 'gravel', land: ['axewood', .22, .6], drop: ['axewood', .3, .8, .8], slam: slam('#2a1a26', '#5a4052', '#8a6a7c', '#b890a0', '#e0bcc8'), stone: '#8a6a7c' },
  wood:  { c: ['#c89858', '#a87840', '#e0b878'], n: .45, step: 'foot', land: ['axewood', .45, .5], drop: ['axewood', .5, .75, .7], slam: slam('#2a1608', '#5a3414', '#8a5420', '#b87c3c', '#e0b070'), stone: '#8a5420' },
  mat:   { c: ['#e8e4dc', '#c8c4be', '#ffffff'], n: .4, step: 'foot', land: ['kick', .5, .55], drop: ['foot', .5, .8, .6], slam: slam('#3a3840', '#6a6870', '#94929a', '#b8b6bc', '#e0dee4'), stone: '#94929a' },
  rain:  { c: ['#9fb8d8', '#c8dcf0', '#7890b0'], n: 1, wet: true, step: 'puddle', land: ['puddle', .8, .6], drop: ['puddle', .5, 1.1, .85], slam: slam('#1a2030', '#38445c', '#5c6c88', '#8498b8', '#b8cce4'), stone: '#5c6c88' },
  neon:  { c: ['#5ae0ff', '#c04aff', '#8890d8'], n: .8, wet: true, step: 'puddle', land: ['puddle', .6, .7], drop: ['ring', .35, 1.1, 1], slam: slam('#120e24', '#2a2450', '#463c80', '#7468c0', '#a8a0f0'), stone: '#463c80' },
  plate: { c: ['#7a88c8', '#5a64a0', '#a8b8f0'], n: .35, step: 'foot', land: ['metalhit', .25, .5], drop: ['ring', .4, 1.2, 1], slam: slam('#120e24', '#2a2450', '#463c80', '#7468c0', '#a8a0f0'), stone: '#463c80' },
};
const WHERE = { rome: 'sand', hellas: 'sand', egypt: 'sand', north: 'snow', steppe: 'grass', tilt: 'grass', ninja: 'night', ottoman: 'stone', olympus: 'stone', alley: 'dark', japan: 'petal', pirate: 'wood', boxing: 'mat', teuton: 'rain', cyber: 'neon', plasma: 'plate' };
export const floorOf = id => KIND[WHERE[id]] || KIND.sand;
export const selfTest = (ids, has) => ids.every(id => WHERE[id]) && Object.values(KIND).every(k => [k.step, k.land[0], k.drop[0]].every(has) && k.slam.length === 7);
