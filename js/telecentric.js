/* Telecentric page: the same connector through a normal lens and a telecentric one.
   Loads after site.js, which sets ES, $, $$, clamp and calm. All lengths in mm. */
{
  const tc = $('.tc');
  if (tc) {
    const D = 111, N = 10, PITCH = 2.54, HALF = 0.32, TOL = 0.2, REAL = PITCH * (N - 1), K = 800 / 28.17, CY = 142;
    const L = ES ? {
      up: 'alto', down: 'bajo', higher: v => `${v} mm más alta`, lower: v => `${v} mm más baja`, zero: 'donde se calibró', pass: 'Aprobado', fail: 'Rechazado',
      same: 'A la altura en que se calibraron, los dos miden lo mismo.', near: v => `El lente normal ya se equivoca por ${v} mm, todavía dentro de la tolerancia de ±0.20 mm.`,
      bad: (v, way) => `El conector está bien: mide 22.86 mm. El lente normal lo rechaza porque quedó ${v} mm más ${way}. La tolerancia es de ±0.20 mm.`,
    } : {
      up: 'high', down: 'low', higher: v => `${v} mm higher`, lower: v => `${v} mm lower`, zero: 'where it was calibrated', pass: 'Pass', fail: 'Fail',
      same: 'At the height they were calibrated at, both measure the same.', near: v => `The normal lens is already ${v} mm off, still inside the ±0.20 mm tolerance.`,
      bad: (v, way) => `The connector is good: it measures 22.86 mm. The normal lens rejects it because it sits ${v} mm too ${way}. The tolerance is ±0.20 mm.`,
    };
    const range = $('#tc-h'), say = $('.say', tc), out = $('output', say), word = $('span', say), note = $('.lf-note', tc), label = $('.lf-l b', tc);
    const [board, body, side, tip] = ['.z-board', '.z-body', '.z-side', '.z-tip'].map(s => $('.tc-n ' + s, tc));
    const scale = z => D / (D - z);                                        /* how large something at height z looks through a normal lens */
    const square = (x, y, a) => [[x - a, y - a], [x + a, y - a], [x + a, y + a], [x - a, y + a]];
    const hull = pts => {
      const half = q => { const o = []; for (const v of q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (v[1] - o[o.length - 2][1]) <= (o[o.length - 1][1] - o[o.length - 2][1]) * (v[0] - o[o.length - 2][0])) o.pop(); o.push(v); } o.pop(); return o; };
      const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      return half(p).concat(half(p.reverse()));
    };
    const path = p => 'M' + p.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L') + 'Z';
    const set = h => {
      const t = scale(h), b = scale(h - 6);                                /* the pins stand 6 mm above their housing */
      let sides = '', tips = '';
      for (const j of [-0.5, 0.5]) for (let i = 0; i < N; i++) {
        const x = (i - (N - 1) / 2) * PITCH, y = j * PITCH, T = square(400 + x * t * K, CY + y * t * K, HALF * t * K);
        sides += path(hull(T.concat(square(400 + x * b * K, CY + y * b * K, HALF * b * K)))); tips += path(T);
      }
      side.setAttribute('d', sides); tip.setAttribute('d', tips);
      for (const [el, z] of [[board, h - 8.5], [body, h - 6]]) el.setAttribute('transform', `translate(400 ${CY}) scale(${scale(z).toFixed(4)}) translate(-400 ${-CY})`);
      const read = REAL * t, off = Math.abs(read - REAL), bad = off > TOL, v = Math.abs(h).toFixed(1);
      out.innerHTML = read.toFixed(2) + '<small> mm</small>';
      say.dataset.verdict = bad ? 'fail' : 'pass'; word.textContent = bad ? L.fail : L.pass;
      label.textContent = h ? (h > 0 ? L.higher(v) : L.lower(v)) : L.zero; range.setAttribute('aria-valuetext', label.textContent);
      note.textContent = tie(bad ? L.bad(v, h > 0 ? L.up : L.down) : off < 0.005 ? L.same : L.near(off.toFixed(2)));
    };
    let touched = false;
    range.addEventListener('input', () => { touched = true; set(range.value / 10); });
    set(range.value / 10);
    /* the first time it comes into view, the part rises by itself, to show what the control does */
    if (!calm.matches) {
      const end = range.value / 10, io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now(), step = now => {
          if (touched) return;
          const p = clamp((now - start - 350) / 1700), h = Math.round(end * (1 - (1 - p) ** 3) * 10) / 10;
          range.value = h * 10; set(h);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.45 });
      io.observe($('.lf-see', tc));
    }
  }
}
