/* Autofocus page: four places on a board pass under the camera, with autofocus or with the focus left on the board. Loads after site.js and scope.js. */
{
  const af = $('.af');
  if (af) {
    const L = ES ? { auto: z => `La cámara enfocó sola, a ${z} mm sobre la tarjeta.`, tall: z => `El foco se quedó en la tarjeta. Esta parte mide ${z} mm de alto y sale borrosa.`, low: 'El foco se quedó en la tarjeta: lo que es bajo sale bien.' }
      : { auto: z => `The camera focused by itself, ${z} mm above the board.`, tall: z => `The focus stayed on the board. This part is ${z} mm tall and comes out blurred.`, low: 'The focus stayed on the board: low parts come out fine.' };
    const Z = af.dataset.z.split(',').map(Number), Y = af.dataset.y.split(','), row = $('.af-row', af), sets = $$('.af-set', af), stops = $$('.af-s button', af), kind = $$('.af-k button', af), out = $('output', af), note = $('.lf-note', af), box = $('.af-box', af);
    let at = stops.findIndex(b => b.getAttribute('aria-pressed') === 'true'), auto = true, left = stops.length, timer = 0, wait = 0;
    const focus = () => { const ok = auto || Z[at] < 1; sets.forEach((s, i) => s.classList.toggle('on', i === at && ok)); box.classList.toggle('ok', ok); };
    const set = moved => {
      row.style.transform = `translateX(-${at * 100}%)`; box.style.top = Y[at] + '%'; press(stops, stops[at]);
      out.innerHTML = (auto ? Z[at] : 0) + '<small> mm</small>';
      note.textContent = tie(auto ? L.auto(Z[at]) : Z[at] < 1 ? L.low : L.tall(Z[at]));
      clearTimeout(wait);
      if (moved && !calm.matches) { sets.forEach(s => s.classList.remove('on')); box.classList.remove('ok'); wait = setTimeout(focus, 620); } else focus(); /* it arrives out of focus, then the camera finds it */
    };
    const go = i => { at = i; set(true); };
    const stop = () => { left = 0; clearInterval(timer); note.setAttribute('aria-live', 'polite'); };
    stops.forEach(b => b.addEventListener('click', () => { stop(); go(+b.dataset.v); }));
    kind.forEach(b => b.addEventListener('click', () => { stop(); auto = b.dataset.v === '1'; press(kind, b); set(false); }));
    set(false);
    /* the first time it comes into view the board goes round once, unless someone chooses a place first */
    if (!calm.matches) note.setAttribute('aria-live', 'off');
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && left && !calm.matches) timer = setInterval(() => { go((at + 1) % stops.length); if (!--left) stop(); }, 2800);
    }, { threshold: 0.4 }).observe(row.parentElement);
  }
}
