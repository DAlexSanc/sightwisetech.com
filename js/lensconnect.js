/* LensConnect page: what the camera sees while the software moves focus and iris. The blur is worked out for a DL2523UC-MPY, 25 mm,
   on a 1/1.1" 12 MP camera, 150 mm above the board. Loads after site.js, which sets ES, $, $$, clamp and calm. Lengths in mm. */
{
  const fx = $('.fx');
  if (fx) {
    const WD = 150, F = 25, SW = 11.31, PX = SW / 4128, WIDE = 2.3;
    const L = ES ? { sharp: v => `Salen nítidos ${v} mm de altura.`, open: ' Es el iris más abierto: el que da más luz.', closed: (n, x) => ` Con F${n} entra ${x} veces menos luz que con F2.3, así que pide más iluminación o más exposición.` }
      : { sharp: v => `${v} mm of height comes out sharp.`, open: ' This is the widest iris, the one that lets in the most light.', closed: (n, x) => ` F${n} lets in ${x} times less light than F2.3, so it needs more light or a longer exposure.` };
    const pic = $('.fx-pic', fx), layers = $$('img', pic), range = $('#fx-at'), out = $('output', fx), label = $('label b', fx), note = $('.lf-note', fx), saved = $$('.fx-at button', fx), iris = $$('.fx-n button', fx);
    let at = range.value / 2, n = WIDE, shown = at, raf = 0, touched = false, timer = 0;
    const draw = () => {
      const s = WD - shown, wide = pic.clientWidth;
      layers.forEach(l => {
        const u = WD - l.dataset.z, c = F * F / n * Math.abs(u - s) / (u * (s - F)) / SW * wide; /* width of the blur on this screen */
        l.style.filter = c > 0.5 ? `blur(${(c / 3).toFixed(2)}px)` : 'none';
      });
    };
    /* the motor takes a moment to arrive, unless motion is reduced */
    const travel = () => {
      cancelAnimationFrame(raf);
      if (calm.matches) { shown = at; return draw(); }
      const step = () => { shown += (at - shown) * 0.16; if (Math.abs(at - shown) < 0.03) shown = at; draw(); if (shown !== at) raf = requestAnimationFrame(step); };
      step();
    };
    const say = () => {
      const s = WD - at, k = n * 2 * PX * (s - F), deep = s * k / (F * F + k) + s * k / (F * F - k), less = (n / WIDE) ** 2;
      out.innerHTML = at + '<small> mm</small>'; label.textContent = at + ' mm'; range.setAttribute('aria-valuetext', at + ' mm');
      note.textContent = tie(L.sharp(deep.toFixed(1)) + (n === WIDE ? L.open : L.closed(n, less < 10 ? less.toFixed(0) : Math.round(less))));
      saved.forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === at)); iris.forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
    };
    const go = z => { at = z; range.value = z * 2; say(); travel(); };
    const stop = () => { touched = true; clearInterval(timer); };
    range.addEventListener('input', () => { stop(); at = range.value / 2; shown = at; cancelAnimationFrame(raf); say(); draw(); });
    saved.forEach(b => b.addEventListener('click', () => { stop(); go(+b.dataset.z); }));
    iris.forEach(b => b.addEventListener('click', () => { stop(); n = +b.dataset.n; say(); draw(); }));
    new ResizeObserver(draw).observe(pic);
    say(); draw();
    /* until someone touches it, it visits the saved positions one by one */
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && !touched && !calm.matches) timer = setInterval(() => go(+saved[(saved.findIndex(b => +b.dataset.z === at) + 1) % saved.length].dataset.z), 2600);
    }, { threshold: 0.4 }).observe(pic);
  }
}
