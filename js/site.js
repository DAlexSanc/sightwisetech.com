/* SightwiseTech. Plain JavaScript, no libraries. Each block does one job and
   skips itself when its element is not on the page. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tie = s => s.replace(/(\d) (?=(mm|nm|MP|ms|AWG)\b)/g, '$1\u00a0'); /* a number and its unit stay on one line */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const desk = matchMedia('(min-width: 900px) and (min-height: 540px)');

/* the words these scripts write, in the language of the page (<html lang>) */
const ES = document.documentElement.lang.startsWith('es');
const T = ES ? {
  menu: ['Menú', 'Cerrar'],
  word: { pass: 'Aprobado', fail: 'Rechazado', wait: 'Listo' },
  film: { pass: 'Todos los pads bien impresos', excess: 'Pasta de más en unos pads, otros mal impresos', smear: 'Pasta corrida en los pads del borde', move: 'Esperando la siguiente pieza' },
  times: ' aumentos',
  ipc: ['IPC-A-610 revisa los pads de más de 1 mm con 1.5× a 3×.', 'IPC-A-610 revisa los pads de 0.5 a 1 mm con 3× a 7.5×.', 'IPC-A-610 revisa los pads de 0.25 a 0.5 mm con 7.5× a 10×.',
    'IPC-A-610 revisa los pads de menos de 0.25 mm con 20×, y hasta 40× para confirmar un rechazo.', 'Más de lo que IPC-A-610 pide en la línea: análisis de falla, primeras piezas y documentación.', 'Superficies, recubrimientos y fracturas, para laboratorios de calidad, ingeniería y nuevos productos.'],
  form: { missing: 'Escriba su nombre, un correo válido y un mensaje.', sending: 'Enviando…', send: 'Enviar', thanks: '<b>Gracias.</b> Recibimos su mensaje. Respondemos en menos de 24 horas, de lunes a viernes.',
    subject: 'Consulta', lens: (m, f, s, w, d) => `Lente Computar ${m} (${f} mm)\nSensor: ${s}″\nNecesito ver ${w} mm de ancho desde ${d} mm\nCantidad: `, model: m => `Lente Computar ${m}\nCantidad: \nCámara o tamaño de sensor: \nQué voy a inspeccionar: `, lines: ['Nombre', 'Empresa', 'Correo', 'Teléfono / WhatsApp', 'Industria'], mail: 'Su programa de correo debe mostrar el mensaje, listo para enviar. Si no se abrió nada, escriba a ' },
} : {
  menu: ['Menu', 'Close'],
  word: { pass: 'Pass', fail: 'Fail', wait: 'Ready' },
  film: { pass: 'Every pad printed clean', excess: 'Too much paste on some pads, others badly printed', smear: 'Paste smeared across the edge pads', move: 'Moving to the next one' },
  times: ' times',
  ipc: ['IPC-A-610 inspects pads wider than 1 mm at 1.5× to 3×.', 'IPC-A-610 inspects pads of 0.5 to 1 mm at 3× to 7.5×.', 'IPC-A-610 inspects pads of 0.25 to 0.5 mm at 7.5× to 10×.',
    'IPC-A-610 inspects pads under 0.25 mm at 20×, up to 40× to confirm a reject.', 'Past what IPC-A-610 asks of the line: failure analysis, first articles and documentation.', 'Surfaces, plating and fractures, for quality labs, R&D and new product introduction.'],
  form: { missing: 'Please fill in your name, a valid email and a message.', sending: 'Sending…', send: 'Send', thanks: '<b>Thank you.</b> Your message is with us. We answer within 24 hours, Monday to Friday.',
    subject: 'Enquiry', lens: (m, f, s, w, d) => `Computar ${m} lens (${f} mm)\nSensor: ${s}″\nI need to see ${w} mm across from ${d} mm\nQuantity: `, model: m => `Computar ${m} lens\nQuantity: \nCamera or sensor size: \nWhat I’m inspecting: `, lines: ['Name', 'Company', 'Email', 'Phone / WhatsApp', 'Industry'], mail: 'Your mail program should now show the message, ready to send. If nothing opened, write to ' },
};

/* ---------- phone menu ---------- */
{
  const top = $('.top'), btn = $('.menu-btn');
  if (top && btn) {
    const set = open => {
      top.classList.toggle('open', open);
      document.documentElement.classList.toggle('no-scroll', open);
      btn.setAttribute('aria-expanded', open);
      btn.textContent = T.menu[+open];
    };
    btn.addEventListener('click', () => set(!top.classList.contains('open')));
    $('nav', top).addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { set(false); btn.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', () => set(false));
  }
}

/* ---------- parts arrive once, as they come into view ---------- */
{
  const seen = new IntersectionObserver(list => {
    for (const e of list) if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => seen.observe(el));
}

/* ---------- the S window ----------
   Proportions of the logo's S: three strokes of 70 and two openings of 75, 360 in all.
   The left piece is what lies outside the S on the left, plus the lower opening.
   The right piece is what lies outside on the right, plus the upper opening. */
function drawS(sw) {
  const box = $('.sw-box', sw), W = box.clientWidth, H = box.clientHeight;
  if (!W || !H) return;
  const k = H / 360, s = 70 * k, c = 75 * k, R = s + c / 2, r = c / 2;
  const wrap = $('.wrap'), m = wrap ? parseFloat(getComputedStyle(wrap).paddingLeft) : Math.min(32, Math.max(16, innerWidth * 0.022));
  const x1 = m + R, x2 = Math.max(x1 + 1, W - m - R), e = 1;
  const left = `M${-e} ${-e}H${x1}V0A${R} ${R} 0 0 0 ${x1} ${2 * s + c}H${x2}A${r} ${r} 0 0 1 ${x2} ${2 * (s + c)}H${-e}Z`;
  const right = `M${W + e} ${s}H${x1}A${r} ${r} 0 0 0 ${x1} ${s + c}H${x2}A${R} ${R} 0 0 1 ${x2} ${H}V${H + e}H${W + e}Z`;
  for (const [side, d] of [['l', left], ['r', right]]) {
    let svg = $('.piece.' + side, box);
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'piece ' + side);
      svg.setAttribute('aria-hidden', 'true');
      svg.append(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
      box.append(svg);
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.firstChild.setAttribute('d', d);
  }
  for (const [n, v] of Object.entries({ s, c, r, x1, x2 })) sw.style.setProperty('--' + n, v.toFixed(1) + 'px');
}
{
  const all = $$('.sw');
  const fit = new ResizeObserver(list => list.forEach(e => drawS(e.target.closest('.sw'))));
  all.forEach(sw => { drawS(sw); fit.observe($('.sw-box', sw)); });

  /* the S at the foot of the page closes when it is reached */
  const last = $('.close .sw');
  if (last && !calm.matches) {
    last.classList.add('enter');
    last.style.setProperty('--open', 1);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { last.style.setProperty('--open', 0); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(last);
  }
}

/* ---------- home: the S opens onto the footage as you scroll ---------- */
{
  const scene = $('.scene'), film = $('#film');
  if (scene && film) {
    const sw = $('.sw', scene), box = $('.sw-box', scene), home = film.parentElement;
    const inOut = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    let staged = false, queued = false;
    const update = () => {
      queued = false;
      const r = scene.getBoundingClientRect();
      if (staged) {
        const p = clamp((parseFloat(getComputedStyle(sw).top) - r.top) / (r.height - sw.offsetHeight));
        sw.style.setProperty('--open', inOut(clamp((p - 0.05) / 0.45)).toFixed(4));
        sw.style.setProperty('--zoom', (1 + 0.55 * clamp(p / 0.6)).toFixed(4));
        sw.style.setProperty('--film', clamp((p - 0.38) / 0.1).toFixed(3));
        sw.style.setProperty('--say', inOut(clamp((p - 0.54) / 0.18)).toFixed(4));
      } else if (!calm.matches) {
        sw.style.setProperty('--open', inOut(clamp((-r.top - 10) / (box.offsetHeight * 0.95))).toFixed(4));
      }
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    const arrange = () => {
      staged = desk.matches && !calm.matches;
      scene.classList.toggle('live', staged);
      film.classList.toggle('staged', staged);
      ['--open', '--zoom', '--film', '--say'].forEach(n => sw.style.removeProperty(n));
      staged ? box.insertBefore(film, $('.piece', box)) : home.append(film);
      home.hidden = staged;
      update();
    };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    desk.addEventListener('change', arrange);
    calm.addEventListener('change', arrange);
    arrange();
  }
}

/* ---------- footage: the verdict follows what the picture shows ---------- */
{
  const { pass: PASS, excess: EXCESS, smear: SMEAR, move: MOVE } = T.film;
  /* seconds in video/paste-*.mp4, taken from the colors of the boxes in each frame */
  const CUES = [[0, 'wait', MOVE], [0.2, 'pass', PASS], [2.3, 'wait', MOVE], [2.8, 'pass', PASS], [3.5, 'wait', MOVE], [3.7, 'fail', EXCESS],
    [7.35, 'wait', MOVE], [7.8, 'fail', SMEAR], [9.95, 'wait', MOVE], [10.6, 'fail', SMEAR], [12.4, 'wait', MOVE], [14.2, 'pass', PASS]];
  $$('.film').forEach(film => {
    const video = $('video', film), say = $('.verdict', film), word = $('.word', say), why = $('.why', say);
    let shown = '', raf = 0;
    const show = () => {
      const t = video.currentTime;
      const cue = CUES.findLast ? CUES.findLast(c => c[0] <= t) : CUES.filter(c => c[0] <= t).pop();
      if (cue && cue[1] + cue[2] !== shown) {
        shown = cue[1] + cue[2];
        say.dataset.verdict = cue[1]; word.textContent = T.word[cue[1]]; why.textContent = cue[2];
      }
    };
    const loop = () => { show(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      /* an iPhone in Low Power Mode refuses to start it: offer the play button */
      if (e.isIntersecting && !calm.matches) { video.play().catch(no => { if (no.name === 'NotAllowedError') video.controls = true; }); loop(); } else video.pause();
    }, { threshold: 0.05 }).observe(video);
    if (calm.matches) { video.controls = true; video.addEventListener('timeupdate', show); }
  });
}

/* ---------- home: choose by magnification ---------- */
{
  const rf = $('.rf');
  if (rf) {
    const MAX = 1250, range = $('.rf-range', rf), out = $('output', rf), note = $('.rf-note', rf), name = $('.rf-name', rf);
    const rows = $$('.rf-row', rf), pics = $$('.rf-stage img', rf), pads = $$('.pads button', rf);
    const tidy = v => v < 10 ? Math.round(v * 2) / 2 : v < 100 ? Math.round(v) : Math.round(v / 10) * 10;
    const NOTES = [3.01, 7.51, 10.01, 40.01, 250.01, Infinity].map((below, i) => [below, tie(T.ipc[i])]);
    const set = (mag, from) => {
      const v = Math.log(mag) / Math.log(MAX);
      if (from !== 'range') range.value = Math.round(v * 1000);
      out.textContent = mag + '×';
      range.setAttribute('aria-valuetext', mag + T.times);
      rf.style.setProperty('--v', (v * 100).toFixed(2) + '%');
      let pick = null;
      rows.forEach(r => {
        const on = mag >= +r.dataset.min - 0.3 && mag <= +r.dataset.max;
        r.classList.toggle('in', on);
        if (on && (!pick || +r.dataset.rank < +pick.dataset.rank)) pick = r;
      });
      pick = pick || rows.reduce((a, b) => Math.abs(b.dataset.min - mag) < Math.abs(a.dataset.min - mag) ? b : a);
      pics.forEach(p => p.classList.toggle('on', p.dataset.for === pick.dataset.id));
      name.textContent = $('b', pick).textContent;
      note.textContent = NOTES.find(n => mag < n[0])[1];
      pads.forEach(b => b.setAttribute('aria-pressed', from === b));
    };
    range.addEventListener('input', () => set(tidy(MAX ** (range.value / 1000)), 'range'));
    pads.forEach(b => b.addEventListener('click', () => set(+b.dataset.mag, b)));
    set(20, pads[3]);
  }
}

/* ---------- products: one large photo, small ones to switch it ---------- */
$$('.view').forEach(view => {
  const main = $('.view-main img', view), cap = $('figcaption', view), all = $$('.thumbs button', view);
  all.forEach(b => b.addEventListener('click', () => {
    const img = $('img', b);
    all.forEach(o => o.setAttribute('aria-pressed', o === b));
    main.style.opacity = 0;
    const next = new Image();
    next.onload = next.onerror = () => { main.src = next.src; main.alt = img.alt; main.style.opacity = 1; };
    next.src = img.src;
    cap.textContent = b.dataset.cap;
  }));
});
{
  const jump = $('.jump');
  if (jump) {
    const links = $$('a', jump), list = $('ul', jump);
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const on = a.hash === '#' + e.target.id;
        on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        if (on) list.scrollTo({ left: a.offsetLeft - 16, behavior: calm.matches ? 'auto' : 'smooth' });
      });
    }), { rootMargin: '-35% 0px -60% 0px' });
    links.forEach(a => { const t = $(a.hash); if (t) spy.observe(t); });
  }
}

/* ---------- contact form ----------
   FORM_URL: paste the address of a form service here (Formspree, for example) and the form sends in the page.
   While it is empty, the form opens the visitor's own mail program with the message written. */
{
  const FORM_URL = '';
  const form = $('#contact-form');
  if (form) {
    const done = $('.sent'), btn = $('button[type=submit]', form), data = n => (form.elements[n].value || '').trim();
    const tell = html => { done.hidden = false; done.innerHTML = html; done.focus(); };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = $$('[required]', form).filter(f => { const no = !f.checkValidity(); f.setAttribute('aria-invalid', no); return no; });
      if (bad.length) { bad[0].focus(); return tell(T.form.missing); }
      if (form.elements._gotcha.value) return;
      if (FORM_URL) {
        btn.disabled = true; btn.textContent = T.form.sending;
        try {
          const res = await fetch(FORM_URL, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          if (!res.ok) throw 0;
          form.hidden = true;
          return tell(T.form.thanks);
        } catch { btn.disabled = false; btn.textContent = T.form.send; }
      }
      const lines = ['name', 'company', 'email', 'phone', 'industry'].map((n, i) => data(n) && `${T.form.lines[i]}: ${data(n)}`).filter(Boolean);
      const subject = `${data('topic') || T.form.subject}${data('company') ? ', ' + data('company') : ''}`;
      location.href = 'mailto:contact@sightwisetech.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(data('message') + '\n\n' + lines.join('\n'));
      tell(T.form.mail + '<a href="mailto:contact@sightwisetech.com">contact@sightwisetech.com</a>.');
    });
    form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
    /* contact.html#inspectr and the like choose the subject; "page" tells you where the visitor came from */
    const [about, ...lens] = decodeURIComponent(location.hash.slice(1)).split(';');
    const topic = [...form.elements.topic.options].find(o => o.dataset.id && o.dataset.id === about);
    if (topic) topic.selected = true;
    /* from the lens finder: model, focal length, sensor, width and distance. From the model tables: only the model. */
    if (about === 'lenses' && [1, 5].includes(lens.length) && lens.every(x => /^[\w./-]{1,20}$/.test(x))) form.elements.message.value = lens.length === 5 ? T.form.lens(...lens) : T.form.model(lens[0]);
    /* from the guide to choosing a microscope: the equipment it named */
    try { const said = sessionStorage.getItem('ask'); if (said && topic && !lens.length) form.elements.message.value = said; sessionStorage.removeItem('ask'); } catch { /* nothing was kept */ }
    form.elements.page.value = (document.referrer || 'direct') + ' > ' + location.pathname + location.hash;
  }
}
