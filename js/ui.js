// Anlık (immediate-mode) menü katmanı: her karede düğmeler yeniden çizilir.
// Fare: üstüne gelince odak, tıklayınca seçer. Klavye: ok tuşları en yakın düğmeye gider, Enter/Space/J seçer.
export function makeUI({ canvas, W, H }) {
  const ui = { items: [], focus: null, mouse: { x: -1, y: -1, moved: false, click: false }, enter: false, nav: null, lastFocus: null, wheel: 0 };
  const toCanvas = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  canvas.addEventListener('mousemove', e => { const p = toCanvas(e); ui.mouse.x = p.x; ui.mouse.y = p.y; ui.mouse.moved = true; });
  canvas.addEventListener('mousedown', e => { const p = toCanvas(e); ui.mouse.x = p.x; ui.mouse.y = p.y; ui.mouse.click = true; e.preventDefault(); });
  canvas.addEventListener('wheel', e => { ui.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  // her karenin başında: klavye girdisini al
  ui.begin = (input) => {
    ui.prev = ui.items; ui.items = [];
    ui.enter = input.enter; ui.nav = input.nav; ui.back = input.back;
  };
  // karenin sonunda: odak gezintisi ve tıklama tüketimi
  ui.end = () => {
    const list = ui.items;
    if (!list.length) { ui.mouse.click = false; ui.mouse.moved = false; return; }
    if (ui.mouse.moved) { const hit = list.find(b => inside(b, ui.mouse)); if (hit) ui.focus = hit.id; ui.mouse.moved = false; }
    if (!list.some(b => b.id === ui.focus)) ui.focus = (list.find(b => b.def) || list[0]).id;
    if (ui.nav) {
      const cur = list.find(b => b.id === ui.focus), [dx, dy] = ui.nav;
      const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2;
      let best = null, bd = 1e9;
      for (const b of list) {
        if (b === cur) continue;
        const bx = b.x + b.w / 2, by = b.y + b.h / 2, ox = bx - cx, oy = by - cy;
        const along = ox * dx + oy * dy; if (along <= 2) continue;
        const across = Math.abs(ox * dy) + Math.abs(oy * dx), d = along + across * 2.2;
        if (d < bd) { bd = d; best = b; }
      }
      if (best) { ui.focus = best.id; ui.onMove?.(); }
    }
    ui.mouse.click = false;
  };
  const inside = (b, m) => m.x >= b.x && m.x < b.x + b.w && m.y >= b.y && m.y < b.y + b.h;
  // düğme: true döner = seçildi
  ui.button = (id, x, y, w, h, opts = {}) => {
    const b = { id, x, y, w, h, def: opts.def }; ui.items.push(b);
    const focused = ui.focus === id;
    const clicked = (ui.mouse.click && inside(b, ui.mouse)) || (focused && ui.enter && !opts.noEnter);
    if (clicked) { ui.enter = false; ui.mouse.click = false; }
    return { focused, clicked };
  };
  ui.isFocused = id => ui.focus === id;
  ui.setFocus = id => { ui.focus = id; };
  return ui;
}
