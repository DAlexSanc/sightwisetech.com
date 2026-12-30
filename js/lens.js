/* Computar page: finds the focal length and the models that fit, and shows what refocusing by USB does.
   Loads after site.js, which sets ES (Spanish page or not), $, $$, clamp and calm. */

/* ---------- lens finder ---------- */
{
  const lf = $('.lf');
  if (lf) {
    /* common camera sensors: width and height in mm, pixels across, diagonal in mm */
    const SENSORS = {
      '1/2.9': [4.97, 3.73, 1440, 6.2], '1/1.8': [7.07, 5.3, 2048, 8.9], '2/3': [8.45, 7.07, 2448, 11], '1/1.1': [11.31, 8.24, 4128, 14],
      '1': [13.19, 8.81, 5496, 15.9], '1.1': [14.19, 10.38, 4112, 17.6], '1.2': [14.6, 12.63, 5328, 19.3],
    };
    /* From our Computar price list, checked against the maker's data sheets. Each series: how it is used, picture circle in mm, megapixels, format,
       then its models as [name, focal length in mm, closest distance in mm]. Smallest circle first. */
    const SERIES = [
      ['hand', 11, 6, '2/3', [['M0528-MPW3', 5, 100], ['M0828-MPW3', 8, 100], ['M1228-MPW3', 12, 100], ['M1628-MPW3', 16, 250], ['M2528-MPW3', 25, 200], ['M3528-MPW3', 35, 250], ['M5028-MPW3', 50, 300], ['M7528-MPW3', 75, 400]]],
      ['hand', 16, 20, '1', [['V0826-MPZ', 8, 100], ['V1226-MPZ', 12, 100], ['V1624-MPZ', 16, 100], ['V2520-MPZ', 25, 150], ['V3522-MPZ', 35, 200], ['V5024-MPZ', 50, 200], ['V7531-MPZ', 75, 250]]],
      ['hand', 17.6, 24, '1.1', [['V0828-MPY2', 8, 200], ['V1228-MPY2', 12, 300], ['V1628-MPY2', 16, 300], ['V2528-MPY', 25, 300], ['V3528-MPY', 35, 300], ['V5028-MPY', 50, 500]]],
      ['hand', 22, 50, '1.4', [['F1228-MPT', 12, 150], ['F1628-MPT', 16, 150], ['F2524-MPT', 25, 150], ['F3526-MPT', 35, 150], ['F5026-MPT', 50, 250]]],
      ['shake', 11, 16, '2/3', [['M0828-MPX', 8, 100], ['M1228-MPX', 12, 100], ['M1628-MPX', 16, 100], ['M2528-MPX', 25, 100], ['M3528-MPX', 35, 150], ['M5028-MPX', 50, 200], ['M7538-MPX', 75, 250]]],
      ['shake', 16, 20, '1', [['V0826-MPZ-R', 8, 100], ['V1226-MPZ-R', 12, 100], ['V1624-MPZ-R', 16, 100], ['V2526-MPZ-R', 25, 150], ['V3522-MPZ-R', 35, 200], ['V5024-MPZ-R', 50, 200], ['V7531-MPZ-R', 75, 250]]],
      ['usb', 14, 12, '1/1.1', [['DL0828UC-MPY', 8, 100], ['DL1224UC-MPY', 12, 100], ['DL1623UC-MPY', 16, 110], ['DL2523UC-MPY', 25, 120], ['DL3525UC-MPY', 35, 160], ['DL5028UC-MPY', 50, 200]]],
      ['usb', 16, 20, '1', [['VL0826U-MPZ', 8, 100], ['VL1226U-MPZ', 12, 100], ['VL1624U-MPZ', 16, 100], ['VL2520U-MPZ', 25, 150], ['VL3522U-MPZ', 35, 200], ['VL5024U-MPZ', 50, 200], ['VL7531U-MPZ', 75, 250]]],
    ];
    const L = ES ? {
      wide: ' mm de ancho', size: (w, h, mp) => `Mide ${w} × ${h} mm y suele tener ${mp} MP`, sees: (w, h) => `ve ${w} × ${h} mm`, pixel: v => `Cada píxel cubre ${v} mm.`,
      fill: (f, d) => ` Con una de ${f} mm a ${d} mm de distancia, la pieza llena la imagen.`, far: (f, d) => `Desde ahí ni la lente de ${f} mm alcanza a ver todo. Aléjela a ${d} mm o use un sensor más grande.`,
      cap: f => `El recuadro azul es lo que ve la lente de ${f} mm desde ahí. Los blancos son las distancias focales vecinas.`, use: { hand: 'Ajuste a mano', shake: 'Para máquinas que vibran', usb: 'Enfoque e iris por USB' },
      ask: 'Cotizar', none: 'Las lentes fijas no enfocan tan cerca. Para esto conviene una macro o una telecéntrica.', label: (f, w) => `Lente de ${f} mm, ve ${w} mm de ancho`,
    } : {
      wide: ' mm wide', size: (w, h, mp) => `It measures ${w} × ${h} mm and often has ${mp} MP`, sees: (w, h) => `sees ${w} × ${h} mm`, pixel: v => `Each pixel covers ${v} mm.`,
      fill: (f, d) => ` A ${f} mm lens placed at ${d} mm would fill the picture with the part.`, far: (f, d) => `Even the ${f} mm lens can’t see all of it from there. Move it back to ${d} mm, or use a larger sensor.`,
      cap: f => `The blue frame is what the ${f} mm lens sees from there. The white ones are the focal lengths next to it.`, use: { hand: 'Set by hand', shake: 'For machines that vibrate', usb: 'Focus and iris by USB' },
      ask: 'Get a quote', none: 'Fixed lenses don’t focus from so close. A macro or a telecentric lens suits this better.', label: (f, w) => `${f} mm lens, sees ${w} mm across`,
    };
    const MP = { '1/2.9': 1.6, '1/1.8': 3.2, '2/3': 5, '1/1.1': 12, '1': 20, '1.1': 12, '1.2': 24 };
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
