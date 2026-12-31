/* Bench magnifiers page: a 2.25x lens that moves over a board with three faults. Loads after site.js and scope.js.
   The styles do the magnifying, from --x and --y, the place of the lens as a share of the picture. */
{
  const bl = $('.bl');
  if (bl) {
    const L = ES ? { count: n => `${n} de 3`, all: 'Encontró las tres. La última se confirma con un microscopio.' } : { count: n => `${n} of 3`, all: 'You found all three. The last one is confirmed with a microscope.' };
    const MM = 126, fig = $('.bl-fig', bl), lens = $('.bl-lens', bl), out = $('output', bl), note = $('.lf-note', bl), more = $('.bl-more', bl), list = $$('.bl-list button', bl).map(b => ({ b, x: +b.dataset.x, y: +b.dataset.y }));
    const tall = 1640 / 2400; let x = parseFloat(fig.style.getPropertyValue('--x')), y = parseFloat(fig.style.getPropertyValue('--y')), wait = 0;
    more.hidden = true; list.forEach(f => { $('span', f.b).hidden = true; });
    const find = f => {
      if (f.b.classList.contains('found')) return;
      f.b.classList.add('found'); $('span', f.b).hidden = false;
      const n = list.filter(o => o.b.classList.contains('found')).length;
      out.textContent = L.count(n); note.textContent = n === 3 ? L.all : $('b', f.b).textContent + '. ' + $('span', f.b).textContent;
      if (f.b.dataset.v === 'bridge') more.hidden = false;
    };
    const move = (nx, ny) => {
      x = clamp(nx, 0.02, 0.98); y = clamp(ny, 0.03, 0.97); fig.style.setProperty('--x', x.toFixed(4)); fig.style.setProperty('--y', y.toFixed(4));
      /* a fault counts once the lens rests on it */
      clearTimeout(wait);
      const f = list.find(o => Math.hypot((o.x - x) * MM, (o.y - y) * MM * tall) < 6);
      if (f) wait = setTimeout(() => find(f), 260);
    };
    const to = e => { const r = fig.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const glide = (tx, ty) => {
      if (calm.matches) return move(tx, ty);
      const x0 = x, y0 = y, t0 = performance.now(), step = t => { const p = clamp((t - t0) / 520), k = 1 - (1 - p) ** 3; move(x0 + (tx - x0) * k, y0 + (ty - y0) * k); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    /* a mouse carries the lens along; a finger drags it, or taps where it should go */
    let grab = null;
    fig.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !grab) move(...to(e)); });
    lens.addEventListener('pointerdown', e => { const [a, b] = to(e); grab = [a - x, b - y]; lens.setPointerCapture(e.pointerId); });
    lens.addEventListener('pointermove', e => { if (!grab) return; const [a, b] = to(e); move(a - grab[0], b - grab[1]); });
    ['pointerup', 'pointercancel'].forEach(n => lens.addEventListener(n, () => { grab = null; }));
    fig.addEventListener('click', e => { if (!e.target.closest('.bl-lens')) glide(...to(e)); });
    lens.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); move(x + d[0] * 0.02, y + d[1] * 0.02 / tall); } });
    list.forEach(f => f.b.addEventListener('click', () => glide(f.x, f.y)));
  }
}
