/* Trinocular microscopes page: what the eyepieces see and the part of it the camera takes, with and without the 0.5x adapter.
   Loads after site.js and scope.js. 10x/22 eyepieces, a 1/2.8" sensor (5.57 mm wide) and a 24" monitor (531 mm wide). */
{
  const tm = $('.tm');
  if (tm) {
    const LO = 0.67, HI = 4.5, FIELD = 22, SENSOR = 5.57, SCREEN = 531;
    const L = ES ? { across: v => `${v} mm de ancho`, half: 'El recuadro azul es lo que sale en el monitor: la mitad del ancho que ven los oculares.', quarter: 'El recuadro azul es lo que sale en el monitor: la cuarta parte del ancho que ven los oculares.' }
      : { across: v => `${v} mm across`, half: 'The blue frame is what the monitor shows: half the width the eyepieces see.', quarter: 'The blue frame is what the monitor shows: a quarter of the width the eyepieces see.' };
    const range = $('#tm-z'), zl = $('.lf-l b', tm), note = $('.lf-note', tm), kind = $$('.tm-k button', tm), [eye, scr] = $$('.eye', tm), frame = $('.tm-r', tm), shots = $('.tm-shots', tm), A = $('.tm-a p', tm), B = $('.tm-b p', tm);
    let a = 0.5, say = '';
    const set = () => {
      const z = LO * (HI / LO) ** (range.value / 1000), f = FIELD / z, r = SENSOR / (a * z);
      zl.textContent = z.toFixed(z < 1 ? 2 : 1) + '×'; range.setAttribute('aria-valuetext', zl.textContent);
      look(eye, f); look(scr, r); frame.style.width = (r / f * 100).toFixed(1) + '%';
      $('b', A).textContent = mag(10 * z); $('span', A).textContent = tie(L.across(mm(f))); $('b', B).textContent = mag(SCREEN / r); $('span', B).textContent = tie(L.across(mm(r)));
      note.textContent = a === 0.5 ? L.half : L.quarter; say = $('b', B).textContent + ', ' + $('span', B).textContent;
    };
    range.addEventListener('input', set);
    kind.forEach(b => b.addEventListener('click', () => { a = +b.dataset.v; press(kind, b); set(); }));
    $('.tm-save .btn', tm).addEventListener('click', () => {
      const li = document.createElement('li'), p = document.createElement('span'); p.textContent = say;
      const copy = scr.cloneNode(true); copy.setAttribute('aria-label', say); li.append(copy, p); shots.prepend(li);
      while (shots.children.length > 4) shots.lastChild.remove();
    });
    set();
  }
}
