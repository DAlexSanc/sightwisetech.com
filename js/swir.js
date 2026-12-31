/* SWIR page: a chip, drops of water and a bottle, at any wavelength from 400 to 1700 nm.
   Loads after site.js, which sets ES, $, $$, clamp and calm. */
{
  const ir = $('.ir');
  if (ir) {
    /* absorption in 1/cm: water (Palmer and Williams; Kou, Labrie and Chylek) and silicon (Green), rounded */
    const WATER = [[400, 0], [700, 0.006], [850, 0.043], [900, 0.068], [950, 0.39], [970, 0.48], [1000, 0.36], [1050, 0.13], [1100, 0.18], [1150, 0.95], [1200, 1.2], [1250, 0.95], [1300, 1.1], [1350, 3], [1400, 12.5], [1450, 30], [1500, 20], [1550, 10.9], [1600, 6.7], [1650, 5.5], [1700, 5.7]];
    const SILICON = [[400, 1e5], [900, 306], [950, 157], [1000, 64], [1050, 16.3], [1100, 3.5], [1150, 0.68], [1200, 0.02], [1700, 0]];
    const look = (t, x) => { const i = Math.max(1, t.findIndex(p => x <= p[0])), [a, p] = t[i - 1], [b, q] = t[i]; return p + (q - p) * (x - a) / (b - a); };
    const L = ES ? {
      band: ['luz visible', 'infrarrojo cercano', 'infrarrojo de onda corta'],
      note: ['Así lo vemos nosotros: el chip es opaco, las gotas apenas se notan y la botella no deja ver su nivel.', 'Una cámara normal todavía alcanza esta luz, pero el silicio sigue opaco.', 'Aquí dejan de ver las cámaras normales. El silicio empieza a dejar pasar la luz.',
        'El silicio ya es transparente: se ven las conexiones de abajo, dos que faltan y una grieta.', 'El agua absorbe esta luz y se ve negra: saltan a la vista las gotas y el nivel de la botella.', 'El agua sigue oscura y el silicio, transparente. En 1700 nm terminan estos lentes y muchas cámaras SWIR.'],
    } : {
      band: ['visible light', 'near infrared', 'short-wave infrared'],
      note: ['This is how we see it: the chip is opaque, the drops hardly show and the bottle hides its level.', 'A normal camera still reaches this light, but silicon stays opaque.', 'This is where normal cameras stop seeing. Silicon starts to let the light through.',
        'Silicon is transparent now: you see the connections underneath, two that are missing and a crack.', 'Water absorbs this light and turns black: the drops and the level in the bottle stand out.', 'Water is still dark and silicon transparent. These lenses, and many SWIR cameras, end at 1700 nm.'],
    };
    const range = $('#ir-nm'), out = $('output', ir), band = $('.lf-read .lead', ir), label = $('label b', ir), note = $('.lf-note', ir), pads = $$('.pads button', ir), rows = $$('.rf-row', ir);
    const svg = $('svg', ir), chip = $('.ir-si', ir), drop = $('.ir-w', ir), liquid = $('.ir-l', ir);
    let raf = 0, touched = false;
    const set = nm => {
      const w = look(WATER, nm), inside = 0.03 + 0.57 * clamp((nm - 740) / 380);
      drop.style.opacity = 1 - Math.exp(-w * 0.2);                               /* a 1 mm drop, crossed twice */
      chip.style.opacity = 1 - 0.93 * Math.exp(-look(SILICON, nm) * 0.08);       /* 0.4 mm of silicon, crossed twice */
      liquid.style.opacity = inside * (1 - Math.exp(-w * 4));                    /* 4 cm of water behind the plastic */
      svg.style.setProperty('--gray', clamp((nm - 650) / 100).toFixed(2));
      out.innerHTML = nm + '<small> nm</small>'; label.textContent = nm + ' nm'; range.setAttribute('aria-valuetext', nm + ' nm');
      band.textContent = L.band[nm <= 700 ? 0 : nm <= 1000 ? 1 : 2];
      note.textContent = tie(L.note[nm <= 700 ? 0 : nm < 1000 ? 1 : nm < 1090 ? 2 : nm < 1370 ? 3 : nm <= 1560 ? 4 : 5]);
      ir.style.setProperty('--v', ((nm - 400) / 13).toFixed(2) + '%');
      rows.forEach(r => r.classList.toggle('in', nm >= +r.dataset.min && nm <= +r.dataset.max));
      pads.forEach(b => b.setAttribute('aria-pressed', +b.dataset.nm === nm));
    };
    const slide = (to, ms) => {
      cancelAnimationFrame(raf);
      if (calm.matches) { range.value = to; return set(to); }
      const from = +range.value, t0 = performance.now(), step = now => {
        const p = clamp((now - t0) / ms), nm = Math.round((from + (to - from) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2)) / 10) * 10;
        range.value = nm; set(nm);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    range.addEventListener('input', () => { touched = true; cancelAnimationFrame(raf); set(+range.value); });
    pads.forEach(b => b.addEventListener('click', () => { touched = true; slide(+b.dataset.nm, 900); }));
    set(+range.value);
    /* the first time it comes into view it travels once from visible light to where water turns black */
    if (!calm.matches) {
      const end = +range.value, io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (touched) return;
        range.value = 550; set(550);
        setTimeout(() => { if (!touched) slide(end, 4200); }, 900);
      }, { threshold: 0.45 });
      io.observe($('.lf-see', ir));
    }
  }
}
