# LAST GRAIN müzik üreteci: her diyar için eş uzunlukta üç katman (calm, drive, fury) ve bir son darbe parçası (last).
# Çalgılar: MuseScore_General SoundFont (MIT, parçaları CC0/PD); davul ve vurgu örnekleri oyunun kendi sfx/ dosyaları (earshot).
# Kurulum: apt install fluidsynth musescore-general-soundfont ffmpeg; pip install numpy scipy pyfluidsynth
# Çalıştırma: python3 engine.py [diyar ...]  -> sfx/score/<diyar>_<katman>.mp3
import sys, os, subprocess, random
import numpy as np, fluidsynth
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SF = os.environ.get('SF', '/usr/share/sounds/sf3/MuseScore_General_Full.sf3')
HERE = os.path.dirname(os.path.abspath(__file__)); SFXD = os.environ.get('SFXD', os.path.join(HERE, '..', '..', 'sfx'))
OUT = os.environ.get('OUT', os.path.join(HERE, '..', '..', 'sfx', 'score')); WORK = os.environ.get('WORK', '/tmp/score')
SR = 44100; PAD = .12                # dosyanın başına ve sonuna döngünün komşu parçası eklenir: mp3 gecikmesi dikişi bozamaz
SCALES = dict(minor=[0,2,3,5,7,8,10], dorian=[0,2,3,5,7,9,10], phrygian=[0,1,3,5,7,8,10], hicaz=[0,1,4,5,7,8,10], mixo=[0,2,4,5,7,9,10],
    lydian=[0,2,4,6,7,9,11], major=[0,2,4,5,7,9,11], harm=[0,2,3,5,7,8,11], insen=[0,1,5,7,10], hira=[0,2,3,7,8], miyako=[0,1,5,7,8], penta=[0,3,5,7,10], dharm=[0,1,4,5,7,8,11])
def deg(c, s):                       # '3', '5-' (alt oktav), '1+' (üst), '#4', 'b2'
    a = 0
    while s[0] in '#b': a += 1 if s[0] == '#' else -1; s = s[1:]
    o = s.count('+') - s.count('-'); d = int(s.strip('+-')) - 1; sc = SCALES[c['scale']]
    return c['key'] + 12 * (o + d // len(sc)) + sc[d % len(sc)] + a
def parse(s):                        # 'derece:adım' ; '~' çarpma, '_' uzatmasız kısa, R es
    t = 0; r = []
    for k in s.replace('|', ' ').split():
        d, _, n = k.partition(':'); n = float(n or 4)
        if d != 'R': r.append((t, n, d.strip('~_'), '~' in d, '_' in d))
        t += n
    return r, t
class Stem:
    def __init__(s, c, bars, seed): s.c = c; s.S = c['S']; s.step = 60 / c['bpm'] / c.get('q', 4); s.bars = bars; s.ev = []; s.smp = []; s.ch = {}; s.R = random.Random(seed)
    def chan(s, prog):
        if prog not in s.ch:
            free = [i for i in range(16) if i != 9 and i not in s.ch.values()]
            s.ch[prog] = 9 if prog[0] == 128 else free[0]
        return s.ch[prog]
    def note(s, prog, n, t, d, v, hum=.006):
        prog = prog if isinstance(prog, tuple) else (0, prog); t = t * s.step + s.R.uniform(-hum, hum); v = int(max(8, min(127, v + s.R.randint(-5, 5))))
        s.ev.append((s.chan(prog), int(n), max(0, t), max(.03, d * s.step), v))
    def mel(s, prog, text, v=90, oct=0, start=0, leg=.96, grace=True):
        r, L = parse(text)
        for t, n, d, g, sh in r:
            p = deg(s.c, d) + 12 * oct; acc = 8 if t % s.S == 0 else 0
            if g and grace: s.note(prog, deg(s.c, str(int(d.strip('+-#b')) + 1) + d.strip('#b0123456789')) + 12 * oct, start + t - .45, .5, v - 14, 0)
            s.note(prog, p, start + t, n * (.45 if sh else leg), v + acc)
        return L
    def ost(s, prog, pats, v=75, oct=0, leg=.8):  # her ölçünün kök derecesine göre: '1 . 5 . 1+' adımları (. es, - uzat)
        for b in range(s.bars):
            root = s.c['roots'][b % len(s.c['roots'])]; P = pats[b % len(pats)].split(); w = s.S / len(P)
            for i, k in enumerate(P):
                if k in '.-': continue
                n = 1
                while i + n < len(P) and P[i + n] == '-': n += 1
                rd = int(str(root).strip('+-')) - 1; o = str(root).count('+') - str(root).count('-')
                for q in k.split(','):
                    fifth = q.startswith('p'); q = q.lstrip('p'); a = int(q.strip('+-')); oo = q.count('+') - q.count('-')
                    p = deg(s.c, str(rd + 1)) + 7 + 12 * oo if fifth else deg(s.c, str(rd + a)) + 12 * oo
                    s.note(prog, p + 12 * (o + oct), b * s.S + i * w, n * w * leg, v + (9 if i == 0 else 0))
    def pad(s, prog, degs, v=60, oct=0, every=1):
        for b in range(0, s.bars, every):
            root = str(s.c['roots'][b % len(s.c['roots'])]); rd = int(root.strip('+-')) - 1; o = root.count('+') - root.count('-')
            for d in degs: s.note(prog, (deg(s.c, str(rd + 1)) + 7 if d == 'p' else deg(s.c, str(rd + d))) + 12 * (o + oct), b * s.S, s.S * every * .99, v, .002)
    def drum(s, voice, pats, vol=1, rate=1):     # voice: ('kit', nota) | ('inst', çalgı, nota) | 'dosya'
        P = pats.split('|')
        for b in range(s.bars):
            for i, k in enumerate(P[b % len(P)]):
                if k in '. ': continue
                v = {'X': 1, 'x': .74, 'o': .48}[k] * vol; t = b * s.S + i
                if isinstance(voice, str): s.smp.append((voice, t * s.step + s.R.uniform(-.004, .004), v * s.R.uniform(.9, 1), rate * s.R.uniform(.98, 1.02)))
                elif voice[0] == 'inst': s.note(voice[1], voice[2], t, 3, 122 * v, .004)
                else: s.note((128, voice[0]), voice[1], t, 1, 122 * v, .003)
_smp = {}; _fs = None; SFID = 0
def synth():
    global _fs, SFID
    if not _fs:
        _fs = fluidsynth.Synth(gain=.5, samplerate=SR); _fs.setting('synth.reverb.active', 1); _fs.setting('synth.chorus.active', 0); _fs.setting('synth.polyphony', 512)
        _fs.setting('synth.reverb.room-size', .7); _fs.setting('synth.reverb.level', .7); _fs.setting('synth.reverb.width', 60.); SFID = _fs.sfload(SF)
    return _fs
def sample(n):
    if n not in _smp:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SFXD}/{n}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
        x = np.frombuffer(r.stdout, np.float32).copy(); i = max(0, int(np.argmax(np.abs(x) > .05 * np.abs(x).max())) - 60); x = x[i:]; _smp[n] = x / (np.abs(x).max() + 1e-9)
    return _smp[n]
def render(st, name, loop, rev, tail=0):
    # döngü iki kez çalınır, ikincisi alınır: yankılar başa sarar
    L = st.bars * st.S * st.step; reps = 2 if loop else 1; os.makedirs(WORK, exist_ok=True); T = lambda t: int(round(t * 1920)); evs = []
    for (bank, prog), ch in st.ch.items():
        pan = 64 if ch == 9 else [64, 44, 84, 54, 74, 34, 94][ch % 7]
        evs.append((0, 0, lambda f, c=ch, b=bank, p=prog, n=pan: (f.program_select(c, SFID, b, p), f.cc(c, 91, rev), f.cc(c, 10, n))))
    for r in range(reps + (1 if loop else 0)):
        for ch, n, t, d, v in st.ev:
            if r == 2 and t > .3: continue
            evs += [(T(t + r * L), 4, lambda f, c=ch, n=n, v=v: f.noteon(c, n, v)), (T(t + r * L + d), 3, lambda f, c=ch, n=n: f.noteoff(c, n))]
    evs.sort(key=lambda e: (e[0], e[1])); fs = synth(); fs.system_reset(); out = []; p = 0
    end = T(reps * L + tail + 1.5)
    for t, k, m in evs + [(end, 9, None)]:
        n = int(round(t / 1920 * SR / 64)) * 64
        if n > p: out.append(fs.get_samples(n - p)); p = n
        if m: m(fs)
    x = np.concatenate(out).reshape(-1, 2).astype(np.float64) / 32768; N = int(round((reps * L + tail) * SR)); x = np.pad(x, ((0, max(0, N + SR - len(x))), (0, 0)))
    for r in range(reps + (1 if loop else 0)):
        for n, t, v, rt in st.smp:
            if r == 2 and t > .3: continue
            y = sample(n); y = np.interp(np.arange(0, len(y) - 1, rt), np.arange(len(y)), y) if abs(rt - 1) > .001 else y
            i = max(0, int((t + r * L) * SR)); y = y[:max(0, len(x) - i)] * v * .3; x[i:i + len(y), 0] += y; x[i:i + len(y), 1] += y
    if not loop: x = x[:N]; f = int(.6 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; return x, 0
    a = int(round(L * SR)); q = int(PAD * SR); y = x[a:2 * a].copy(); m = int(.05 * SR); w = np.linspace(0, 1, m)[:, None]; y[:m] = x[2 * a:2 * a + m] * (1 - w) + y[:m] * w      # sonu başına kaynatılır
    return np.concatenate([y[-q:], y, y[:q]]), a
def loud(x):                         # kısa süreli yükseklik (400 ms pencerelerin en güçlü %70'i, 80 Hz altı kısık)
    y = sosfilt(butter(2, 90, 'high', fs=SR, output='sos'), x.mean(1)); w = int(.4 * SR); e = np.array([np.mean(y[i:i + w] ** 2) for i in range(0, len(y) - w, w // 2)]); e = np.sort(e)[int(len(e) * .3):]
    return 10 * np.log10(e.mean() + 1e-12)
TARGET = dict(calm=-25, drive=-23.5, fury=-21.5, last=-18.5)
def finish(x, layer, drive=1):
    x = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), x, axis=0); x *= 10 ** ((TARGET[layer] - loud(x)) / 20)
    c = .72; y = np.abs(x); return np.where(y > c, np.sign(x) * (c + (1 - c) * np.tanh((y - c) / (1 - c))), x) * .95    # yumuşak tavan
def save(x, name):
    os.makedirs(OUT, exist_ok=True); wavfile.write(f'{WORK}/{name}.f.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{WORK}/{name}.f.wav', '-c:a', 'libmp3lame', '-q:a', '7', '-map_metadata', '-1', f'{OUT}/{name}.mp3'], check=True)
def build(id, c):
    bars = c['bars']; rec = dict(bpm=c['bpm'], pad=PAD)
    for k, layer in enumerate(['calm', 'drive', 'fury']):
        s = Stem(c, bars, 11 + k); c[layer](s); x, a = render(s, f'{id}_{layer}', True, c.get('rev', 60)); save(finish(x, layer), f'{id}_{layer}'); rec['len'] = round(a / SR, 5)
    s = Stem({**c, 'roots': ['1']}, 2, 17); c['last'](s); x, _ = render(s, f'{id}_last', False, min(110, c.get('rev', 60) + 25), 3.2); save(finish(x, 'last'), f'{id}_last')
    return rec
if __name__ == '__main__':
    from scores import REALMS
    ids = sys.argv[1:] or list(REALMS)
    for i in ids: print(i, build(i, REALMS[i]), flush=True)
