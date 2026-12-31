/* The guide to choosing a lens: three numbers, and every step worked out with them.
   Loads after site.js, which sets ES, $, $$, clamp and tie, and lens-data.js, which has the sensors and models. Lengths in mm. */
{
  const ch = $('.ch');
  if (ch) {
    const L = ES ? {
      sensor: s => `sensor de ${s}″`, ok: (w, n) => `Ve ${w} mm de ancho, y el defecto ocupa ${n} píxeles.`, none: 'Sin solución con una cámara', ask: 'Cotizar este lente', talk: 'Cuéntenos su caso',
      field: v => `Campo de visión: ${v} mm`, need: (w, d, n) => `${w} / ${d} × 3 = ${n} píxeles a lo ancho`, cam: (mp, s) => `Cámara de ${mp} MP, sensor de ${s}″`,
      focal: (sw, d, w, i, f, see) => `${sw} × ${d} / (${w} + ${sw}) = ${i} mm. Se elige ${f} mm, que ve ${see} mm`, deep: v => `Con F4 quedan en foco unos ${v} mm de altura`,
      many: n => `Hacen falta ${n} píxeles, más de los que da una cámara de 20 MP. Divida la pieza en varias tomas, o parta de un defecto más grande.`,
back: d => `Desde ahí ningún lente ve toda la pieza con ese detalle. Aleje la cámara a unos ${d} mm.`, closer: d => `Desde ahí el defecto no llega a 3 píxeles. Acerque la cámara a unos ${d} mm.`,
      small: 'Para ver algo tan pequeño con ese detalle conviene un lente telecéntrico o uno macro, no uno fijo.',
    } : {
      sensor: s => `${s}″ sensor`, ok: (w, n) => `It sees ${w} mm across, and the defect covers ${n} pixels.`, none: 'No answer with one camera', ask: 'Quote this lens', talk: 'Tell us about it',
      field: v => `Field of view: ${v} mm`, need: (w, d, n) => `${w} / ${d} × 3 = ${n} pixels across`, cam: (mp, s) => `${mp} MP camera, ${s}″ sensor`,
      focal: (sw, d, w, i, f, see) => `${sw} × ${d} / (${w} + ${sw}) = ${i} mm. You take ${f} mm, which sees ${see} mm`, deep: v => `At F4, about ${v} mm of height is in focus`,
      many: n => `It takes ${n} pixels, more than a 20 MP camera has. Split the part into several shots, or start from a larger defect.`,
back: d => `No lens sees the whole part with that detail from there. Move the camera back to about ${d} mm.`, closer: d => `From there the defect doesn’t reach 3 pixels. Bring the camera in to about ${d} mm.`,
      small: 'To see something this small with that detail, a telecentric or macro lens suits better than a fixed one.',
    };
    const ORDER = ['1/2.9', '1/1.8', '2/3', '1/1.1', '1'], hand = SERIES.filter(s => s[0] === 'hand');
    const inputs = ['part', 'defect', 'far'].map(n => $('#ch-' + n)), out = n => $(`[data-out="${n}"]`, ch), note = $('.ch-note', ch), ask = $('.ch-ask', ch), calc = $$('.calc');
    /* the defect as the sensor would record it: a dark spot on brushed metal, one small square per pixel */
    const canvas = $('canvas', ch), ctx = canvas.getContext('2d'), grain = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
    const photo = on => {
      const rows = clamp(Math.ceil(on * 1.9), 9, 60), cols = Math.round(rows * 2.6), r = on / 2, cx = cols / 2 + 0.23, cy = rows / 2 - 0.16;
      canvas.width = cols; canvas.height = rows;
      const img = ctx.createImageData(cols, rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        let hit = 0;
        for (let a = 0.1; a < 1; a += 0.2) for (let b = 0.1; b < 1; b += 0.2) if (((x + a - cx) / 1.12) ** 2 + ((y + b - cy) * 1.1) ** 2 < r * r) hit++;
        const v = 196 + (grain(x, y) - 0.5) * 26 + (grain(3, y) - 0.5) * 16 - hit / 25 * 138;
        img.data.set([v, v + 2, v + 5, 255], (y * cols + x) * 4);
      }
      ctx.putImageData(img, 0, 0);
    };
    const g = v => v >= 10 ? v.toFixed(0) : v.toFixed(1), count = v => Math.round(v).toLocaleString('en-US');
    /* sliders run 0 to 1000 on a logarithmic scale, rounded to numbers people use */
    const read = (el, lo, hi) => { const v = lo * (hi / lo) ** (el.value / 1000), p = 10 ** Math.floor(Math.log10(v)), step = p * (v / p < 2 ? 0.1 : v / p < 5 ? 0.2 : 0.5); return clamp(+(Math.round(v / step) * step).toPrecision(3), lo, hi); };
    const fine = v => +(v < 0.1 ? Math.round(v * 200) / 200 : v < 1 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10).toFixed(3);
    /* the smallest camera whose lens sees the whole field, focuses from there and gives the defect 3 pixels */
    const find = (field, defect, far) => {
      for (const s of ORDER) {
        const [sw, , px, diag] = SENSORS[s];
        if (px < field / defect * 3) continue;
        const ideal = sw * far / (field + sw), m = hand.find(h => h[1] >= diag)[4].filter(m => m[1] <= ideal && m[2] <= far).pop();
        if (!m) continue;
        const f = m[1], see = sw * (far - f) / f, on = defect / (see / px);
        if (on >= 3) return { s, sw, m, f, ideal, see, on, deep: 16 * (sw / px) * far * far / (f * f) };
      }
      return null;
    };
    const set = () => {
      const part = read(inputs[0], 5, 500), defect = fine(read(inputs[1], 0.02, 5)), far = read(inputs[2], 100, 2000), field = part * 1.1, need = field / defect * 3;
      const shown = [part + ' mm', (defect * 1000 % 10 ? defect.toFixed(3) : defect.toFixed(defect < 1 ? 2 : 1)) + ' mm', far + ' mm'];
      inputs.forEach((el, i) => { el.previousElementSibling.lastElementChild.textContent = tie(shown[i]); el.setAttribute('aria-valuetext', shown[i]); });
      const pick = find(field, defect, far); let why = null;
      if (!pick && need <= 5496) {
        /* no lens does it from there: look for the nearest distance at which one does */
        const near = [...Array(191)].map((_, i) => 100 + i * 10).filter(d => find(field, defect, d)).sort((a, b) => Math.abs(Math.log(a / far)) - Math.abs(Math.log(b / far)))[0];
        why = !near ? L.small : near > far ? L.back(near) : L.closer(near);
      }
      photo(pick ? pick.on : defect / (field / 5496));
      calc[0].textContent = tie(L.field(g(field))); calc[1].textContent = tie(L.need(g(field), defect, count(need)));
      if (pick) {
        const { s, sw, m, f, ideal, see, on, deep } = pick;
        out('mp').textContent = tie(MP[s] + ' MP'); out('sensor').textContent = L.sensor(s); out('f').textContent = tie(f + ' mm'); out('model').textContent = m[0];
        note.textContent = tie(L.ok(g(see), on.toFixed(1))); ask.textContent = L.ask; ask.href = `${ch.dataset.contact}#lenses;${m[0]};${f};${s};${part};${far}`;
        calc[2].textContent = tie(L.cam(MP[s], s)); calc[3].textContent = tie(L.focal(sw.toFixed(2), far, g(field), g(ideal), f, g(see))); calc[4].textContent = tie(L.deep(g(deep)));
      } else {
        out('mp').textContent = why ? '?' : tie('+20 MP'); out('f').textContent = '?';
        for (const n of ['sensor', 'model']) out(n).textContent = '';
        note.textContent = tie(why || L.many(count(need))); ask.textContent = L.talk; ask.href = ch.dataset.contact + '#lenses';
        for (const i of [2, 3, 4]) calc[i].textContent = L.none;
      }
    };
    inputs.forEach(el => el.addEventListener('input', set));
    set();
  }
}
