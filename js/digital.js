/* Digital microscopes page: 36 pictures around a chip. Lead 27 is raised, and only some angles show it.
   The page says in data-at which pictures show it and where. Loads after site.js and scope.js. */
{
  const dv = $('.dv');
  if (dv) {
    const L = ES ? { top: 'Desde arriba', side: 'En ángulo', pass: 'Aprobado', fail: 'Rechazado', same: 'Todos los pines se ven iguales.', turn: 'Siga girando', way: 'Desde este lado el chip tapa los pines.', found: 'El pin 27 está levantado: no toca su pad.' }
      : { top: 'From above', side: 'At an angle', pass: 'Pass', fail: 'Fail', same: 'Every lead looks the same.', turn: 'Keep turning', way: 'From this side the chip hides the leads.', found: 'Lead 27 is raised: it doesn’t touch its pad.' };
    const box = $('.dv-pic', dv), img = $('img', box), mark = $('.dv-mark', box), range = $('#dv-t'), deg = $('.dv-turn b', dv), kind = $$('.dv-k button', dv), say = $('.say', dv), [name, word, why] = say.children;
    const at = new Map(box.dataset.at.split(';').map(s => { const [k, p] = s.split(':'); return [+k, p.split(',')]; }));
    const root = img.src.replace(/turn-top\.webp.*/, ''), pics = new Map([['top', img.src]]);
    const url = k => root + `turn-${String(k).padStart(2, '0')}.webp`;
    let view = 'top', loaded = false;
    /* the pictures come in once someone wants them, first the ones next to where the control is */
    const load = () => {
      if (loaded) return;
      loaded = true;
      const from = +range.value;
      [...Array(36).keys()].sort((a, b) => Math.min(Math.abs(a - from), 36 - Math.abs(a - from)) - Math.min(Math.abs(b - from), 36 - Math.abs(b - from))).forEach(k => { const i = new Image(); i.onload = () => { pics.set(k, i.src); if (view === 'side' && +range.value === k) img.src = i.src; }; i.src = url(k); });
    };
    const set = () => {
      const k = +range.value, found = view === 'side' && at.has(k);
      deg.textContent = k * 10 + '°'; range.setAttribute('aria-valuetext', deg.textContent);
      if (view === 'top') img.src = pics.get('top'); else if (pics.has(k)) img.src = pics.get(k);
      mark.hidden = !found; if (found) [mark.style.left, mark.style.top] = at.get(k).map(v => v + '%');
      const state = found ? 'fail' : view === 'top' ? 'pass' : 'wait';
      say.dataset.verdict = state; name.textContent = L[view]; word.textContent = { fail: L.fail, pass: L.pass, wait: L.turn }[state]; why.textContent = { fail: L.found, pass: L.same, wait: L.way }[state];
    };
    const show = v => { view = v; load(); press(kind, kind.find(b => b.dataset.v === v)); set(); };
    kind.forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
    range.addEventListener('input', () => show('side'));
    /* the picture itself can be dragged */
    let x0 = null, k0 = 0;
    box.addEventListener('pointerdown', e => { x0 = e.clientX; k0 = +range.value; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (x0 === null || Math.abs(e.clientX - x0) < 6) return; range.value = (((k0 + Math.round((e.clientX - x0) / box.clientWidth * 24)) % 36) + 36) % 36; show('side'); });
    ['pointerup', 'pointercancel'].forEach(n => box.addEventListener(n, () => { x0 = null; }));
    set();
  }
}
