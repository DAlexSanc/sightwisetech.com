/* Stereo microscopes page: eyepieces, extra lens and zoom give the magnification, the width of the view and the free space under the lens.
   Loads after site.js and scope.js. Lengths in mm; the side view is drawn at 1.55 units to the millimetre. */
{
  const sm = $('.sm');
  if (sm) {
    const EYE = { 10: 22, 15: 16, 20: 12, 30: 8 }, AUX = { 1: [105, 0], 0.3: [287, 46], 0.5: [177, 36], 0.7: [120, 26], 1.5: [47, 24], 2: [26, 26] }, LO = 0.67, HI = 4.5, U = 1.55, FLOOR = 526;
    const L = ES ? { sees: v => `Se ve un círculo de ${v} mm`, room: ['Quedan # mm entre el lente y la pieza: caben las manos, el cautín y una pieza alta.', 'Quedan # mm entre el lente y la pieza: caben las manos y el cautín.', 'Quedan # mm: cabe una pinza, y la mano trabaja apretada.', 'Quedan # mm: es para ver, no para trabajar debajo.'] }
      : { sees: v => `You see a circle of ${v} mm`, room: ['That leaves # mm between the lens and the part: room for your hands, the iron and a tall part.', 'That leaves # mm between the lens and the part: room for your hands and the iron.', 'That leaves # mm: tweezers fit, and the hand works in a tight space.', 'That leaves # mm: for looking, not for working underneath.'] };
    const range = $('#sm-z'), out = $('output', sm), lead = $('.lf-read .lead', sm), eye = $('.eye', sm), wide = $('.span b', sm), note = $('.lf-note', sm), zl = $('.lf-l b', sm), up = $('.sm-up', sm), aux = $('.sm-aux', sm), mark = $('.sm-mark', sm), dim = $('.sm-dim path', sm), dt = $('.sm-dim text', sm), iron = $('.sm-iron', sm);
    const eyes = $$('.sm-e button', sm), lens = $$('.sm-x button', sm);
    let e = 10, x = 1;
    const set = () => {
      const z = LO * (HI / LO) ** (range.value / 1000), f = EYE[e] / (z * x), [wd, h] = AUX[x], y = FLOOR - wd * U;
      out.textContent = mag(z * e * x); lead.textContent = tie(L.sees(mm(f))); wide.textContent = tie(mm(f) + ' mm'); zl.textContent = z.toFixed(z < 1 ? 2 : 1) + '×'; range.setAttribute('aria-valuetext', zl.textContent + ', ' + out.textContent);
      look(eye, f);
      up.style.transform = `translateY(${(-(wd + h) * U).toFixed(1)}px)`;
      aux.style.display = h ? '' : 'none'; aux.setAttribute('height', (h * U + 3).toFixed(0)); mark.textContent = h ? x + '×' : ''; mark.setAttribute('y', (FLOOR + h * U / 2 + 9).toFixed(0));
      dim.setAttribute('d', `M184 ${y.toFixed(1)}V${FLOOR}M172 ${y.toFixed(1)}h24M172 ${FLOOR - 1.5}h24`); dt.textContent = wd + ' mm'; dt.setAttribute('y', (FLOOR - wd * U / 2 + 10).toFixed(0));
      iron.style.opacity = wd > 90 ? 1 : 0;
      note.textContent = tie(L.room[wd > 150 ? 0 : wd > 90 ? 1 : wd > 40 ? 2 : 3].replace('#', wd));
    };
    range.addEventListener('input', set);
    eyes.forEach(b => b.addEventListener('click', () => { e = +b.dataset.v; press(eyes, b); set(); }));
    lens.forEach(b => b.addEventListener('click', () => { x = +b.dataset.v; press(lens, b); set(); }));
    set();
  }
}
