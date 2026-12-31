/* Computar page: finds the focal length and the models that fit, and shows what refocusing by USB does.
   Loads after site.js, which sets ES (Spanish page or not), $, $$, clamp and calm, and lens-data.js, which has the sensors and models. */

/* ---------- lens finder ---------- */
{
  const lf = $('.lf');
  if (lf) {
    const L = ES ? {
      wide: ' mm de ancho', size: (w, h, mp) => `Mide ${w} × ${h} mm y suele tener ${mp} MP`, sees: (w, h) => `ve ${w} × ${h} mm`, pixel: v => `Cada píxel cubre ${v} mm.`,
      fill: (f, d) => ` Con uno de ${f} mm a ${d} mm de distancia, la pieza llena la imagen.`, far: (f, d) => `Desde ahí ni el lente de ${f} mm alcanza a ver todo. Aléjelo a ${d} mm o use un sensor más grande.`,
      cap: f => `El recuadro azul es lo que ve el lente de ${f} mm desde ahí. Los blancos son las distancias focales vecinas.`, use: { hand: 'Ajuste a mano', shake: 'Para máquinas que vibran', usb: 'Enfoque e iris por USB' },
      ask: 'Cotizar', none: 'Los lentes fijos no enfocan tan cerca. Para esto conviene uno macro o uno telecéntrico.', label: (f, w) => `Lente de ${f} mm, ve ${w} mm de ancho`,
    } : {
      wide: ' mm wide', size: (w, h, mp) => `It measures ${w} × ${h} mm and often has ${mp} MP`, sees: (w, h) => `sees ${w} × ${h} mm`, pixel: v => `Each pixel covers ${v} mm.`,
      fill: (f, d) => ` A ${f} mm lens placed at ${d} mm would fill the picture with the part.`, far: (f, d) => `Even the ${f} mm lens can’t see all of it from there. Move it back to ${d} mm, or use a larger sensor.`,
      cap: f => `The blue frame is what the ${f} mm lens sees from there. The white ones are the focal lengths next to it.`, use: { hand: 'Set by hand', shake: 'For machines that vibrate', usb: 'Focus and iris by USB' },
      ask: 'Get a quote', none: 'Fixed lenses don’t focus from so close. A macro or a telecentric lens suits this better.', label: (f, w) => `${f} mm lens, sees ${w} mm across`,
    };
    const out = $('output', lf), sees = $('.lf-sees', lf), note = $('.lf-note', lf), cap = $('figcaption', lf), size = $('.lf-size', lf), list = $('.lf-models', lf);
    const width = $('#lf-width'), far = $('#lf-far'), chips = $$('.pads button', lf), frames = $$('.lf-frame', lf), shade = $('.lf-shade', lf), dim = $('.lf-dim text', lf);
    const PART = 400; /* the part is always this wide in the drawing, 800 units across; the frames move around it */
    const scale = (el, lo, hi) => { /* sliders run 0 to 1000 on a logarithmic scale, rounded to numbers people use */
      const v = lo * (hi / lo) ** (el.value / 1000), step = v < 100 ? 2 : v < 300 ? 5 : v < 1000 ? 10 : 50;
      return clamp(Math.round(v / step) * step, lo, hi);
    };
    let sensor = '2/3';

    const set = () => {
      const [sw, sh, px, circle] = SENSORS[sensor], W = scale(width, 10, 1000), D = scale(far, 100, 2000);
      const see = f => sw * (D - f) / f;                       /* thin lens: what fits across the sensor from this distance */
      const covers = SERIES.filter(s => s[1] >= circle), focals = covers.find(s => s[0] === 'hand')[4].map(m => m[1]);
      const fits = focals.filter(f => see(f) >= W), f = fits.length ? fits[fits.length - 1] : focals[0], i = focals.indexOf(f);
      const w = see(f), next = focals[i + 1], tidy = v => v < 10 ? v.toFixed(1) : Math.round(v);
      const reach = g => Math.ceil(g * (W + sw) / sw / 5) * 5; /* distance at which a lens of g mm sees exactly the part */

      out.innerHTML = f + '<small> mm</small>';
      sees.textContent = L.sees(tidy(w), tidy(w * sh / sw));
      size.textContent = L.size(sw.toFixed(1), sh.toFixed(1), MP[sensor]);
      width.previousElementSibling.lastElementChild.textContent = W + L.wide; far.previousElementSibling.lastElementChild.textContent = D + ' mm';
      width.setAttribute('aria-valuetext', W + L.wide); far.setAttribute('aria-valuetext', D + ' mm');
      note.textContent = fits.length ? L.pixel((w / px).toFixed(w / px < 0.1 ? 3 : 2)) + (next && reach(next) <= D * 1.45 ? L.fill(next, reach(next)) : '') : L.far(f, reach(f));
      cap.textContent = L.cap(f); dim.textContent = W + ' mm';

      /* the frames: one lens wider, one tighter, and the pick on top */
      const pw = w * PART / W, ph = pw * sh / sw, floor = 300 + ph / 2;
      /* the measure of the part stays clear of the blue frame's lower edge */
      $('.lf-dim', lf).setAttribute('transform', `translate(0 ${(Math.abs(floor - 483) < 34 ? Math.min(floor + 38, 572) : 483).toFixed(1)})`);
      [focals[i - 1], next, f].forEach((g, k) => {
        const el = frames[k], fw = g ? see(g) * PART / W : 0, fh = fw * sh / sw, x = 400 - fw / 2, y = 300 - fh / 2, show = g && (k === 2 || (fw < 790 && (k === 0 || pw > 330)));
        el.style.display = show ? '' : 'none';
        if (!show) return;
        for (const [n, v] of Object.entries({ x, y, width: fw, height: fh })) $('rect', el).setAttribute(n, v.toFixed(1));
        $('text', el).textContent = g + ' mm';
        /* its name sits in the left corner; the tighter one's in the right, so they never meet */
        $('.tag', el).setAttribute('transform', `translate(${(k === 1 ? x + fw - 118 : Math.max(x, 0)).toFixed(1)} ${Math.max(y, 0).toFixed(1)})`);
        if (k === 2) shade.setAttribute('d', `M0 0H800V600H0Z M${x} ${y}h${fw}v${fh}h${-fw}z`);
      });

      /* up to three models: set by hand, for vibration, by USB */
      const rows = ['hand', 'shake', 'usb'].map(use => {
        for (const s of covers) if (s[0] === use) { const m = s[4].find(m => m[1] === f && m[2] <= D); if (m) return [use, s, m]; }
      }).filter(Boolean);
      list.innerHTML = rows.map(([use, s, m]) => {
        const ask = encodeURIComponent(['lenses', m[0], f, sensor, W, D].join(';'));
        return `<li><a href="${lf.dataset.contact}#${ask}"><b>${m[0]}</b><span>${L.use[use]}. ${s[2]} MP, ${s[3]}″</span><em>${L.ask}</em></a></li>`;
      }).join('') || `<li class="muted">${L.none}</li>`;
      chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === sensor));
    };
    chips.forEach(b => b.addEventListener('click', () => { sensor = b.dataset.s; set(); }));
    [width, far].forEach(r => r.addEventListener('input', set));
    set();
  }
}

/* ---------- LensConnect: the focus moves between heights ---------- */
{
  const fc = $('.fc');
  if (fc) {
    const all = $$('.pads button', fc);
    let timer = 0, touched = false;
    const go = at => { fc.dataset.at = at; all.forEach(b => b.setAttribute('aria-pressed', b.dataset.at === at)); };
    const step = () => go(all[(all.findIndex(b => b.dataset.at === fc.dataset.at) + 1) % all.length].dataset.at);
    all.forEach(b => b.addEventListener('click', () => { touched = true; clearInterval(timer); go(b.dataset.at); }));
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && !touched && !calm.matches) timer = setInterval(step, 2400);
    }, { threshold: 0.4 }).observe(fc);
  }
}
