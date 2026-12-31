/* Rugged lens page: the MPZ-R has a fixed iris, so choose it before ordering. The band is the depth in focus of a 20 MP, 1" camera
   with a blur of up to 2 pixels. Loads after site.js, which sets ES, $, $$, clamp and calm. Lengths in mm. */
{
  const rg = $('.rg');
  if (rg) {
    /* focal length: closest distance, and its three apertures. The model name carries both numbers. */
    const LENS = { 8: [100, 2.6], 12: [100, 2.6], 16: [100, 2.4], 25: [150, 2.6], 35: [200, 2.2], 50: [200, 2.4], 75: [250, 3.1] };
    const PX = 13.19 / 5496, SW = 13.19, SH = 8.81, Y0 = 178, YF = 520, LO = 200, HI = 1500;
    const L = ES ? { deep: v => `deja en foco ${v} mm de altura`, all: 'deja todo en foco', sees: (w, h) => `Ve ${w} × ${h} mm.`, wide: ' Es la más abierta: la que da más luz.', less: (n, x, m) => ` Con F${n} entra ${x} veces menos luz que con F${m}.` }
      : { deep: v => `keeps ${v} mm of height in focus`, all: 'keeps everything in focus', sees: (w, h) => `It sees ${w} × ${h} mm.`, wide: ' This is the widest, the one that gives the most light.', less: (n, x, m) => ` F${n} lets in ${x} times less light than F${m}.` };
    const out = $('output', rg), lead = $('.lf-read .lead', rg), note = $('.lf-note', rg), ask = $('.rg-ask', rg), range = $('#rg-d'), label = $('label b', rg), fs = $$('.rg-f button', rg), ns = $$('.rg-n button', rg);
    const cone = $('.rg-cone', rg), bin = $('.rg-bin', rg), band = $('.rg-band', rg), tag = $('.rg-tag', rg), parts = $$('.rg-bin .p', rg);
    let f = 12, i = 1;
    const put = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
    const set = () => {
      const [min, wide] = LENS[f], n = [wide, 4, 5.6][i], v = LO * (HI / LO) ** (range.value / 1000), step = v < 400 ? 10 : v < 700 ? 20 : 50, d = Math.max(min, Math.round(v / step) * step);
      const k = n * 2 * PX * (d - f), near = d * f * f / (f * f + k), far = f * f > k ? d * f * f / (f * f - k) : Infinity, deep = far - near;
      const px = (YF - Y0) / d, half = SW * (d - f) / f / 2 * px, slope = half / (YF - Y0), top = Y0 + near * px, bot = Math.min(Y0 + far * px, 640), mid = (Math.max(top, Y0 + 20) + Math.min(bot, 600)) / 2;
      const name = `V${String(f).padStart(2, '0')}${Math.round(n * 10)}-MPZ-R`, tidy = x => x < 10 ? x.toFixed(1) : Math.round(x);
      out.textContent = name; lead.textContent = tie(isFinite(deep) ? L.deep(tidy(deep)) : L.all); label.textContent = tie(d + ' mm'); range.setAttribute('aria-valuetext', d + ' mm');
      note.textContent = tie(L.sees(Math.round(SW * (d - f) / f), Math.round(SH * (d - f) / f)) + (i ? L.less(n, ((n / wide) ** 2).toFixed(1), wide) : L.wide));
      ask.href = `${rg.dataset.contact}#lenses;${name}`;
      put(cone, { d: `M374 ${Y0}H426L${(426 + slope * (600 - Y0)).toFixed(1)} 600H${(374 - slope * (600 - Y0)).toFixed(1)}Z` });
      put(bin, { transform: `translate(400 ${YF}) scale(${px.toFixed(4)})` });
      put(band, { y: top.toFixed(1), height: Math.max(3, bot - top).toFixed(1) });
      put(tag, { transform: `translate(0 ${clamp(mid, 200, 577).toFixed(1)})` }); $('text', tag).textContent = isFinite(deep) ? tidy(deep) + ' mm' : '∞';
      parts.forEach(p => p.classList.toggle('in', +p.dataset.z > near - d - 4 && +p.dataset.z < far - d + 4));
      fs.forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === f)); ns.forEach((b, j) => { b.textContent = 'F' + [wide, 4, 5.6][j]; b.setAttribute('aria-pressed', j === i); });
    };
    fs.forEach(b => b.addEventListener('click', () => { f = +b.dataset.f; set(); }));
    ns.forEach((b, j) => b.addEventListener('click', () => { i = j; set(); }));
    range.addEventListener('input', set);
    set();
  }
}
