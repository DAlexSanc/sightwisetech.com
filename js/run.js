/* INSPECTR page: a drawn board you can break, and the inspection that finds it.
   Loads after site.js, which sets ES (Spanish page or not) and T (shared words). */
{
  const box = document.querySelector('.try'), rec = document.querySelector('.rec');
  if (box) {
    const CHECKS = ES ? {
      print:    { ok: '26B07', no: 'dice 26B01', what: 'El texto no coincide con su código' },
      wires:    { ok: '6 de 6', no: 'pos. 5: verde, no azul', what: 'Orden de cables, posición 5' },
      polarity: { ok: 'C3 correcto', no: 'C3 invertido', what: 'C3 invertido' },
      presence: { ok: '4 de 4', no: 'falta R4', what: 'Falta R4' },
      paste:    { ok: '9 de 9 pads', no: 'pad 5 corrido', what: 'Pasta corrida, pad 5' },
      slot:     { ok: '3.20 mm', no: '3.31 mm, límite 3.25', what: 'Ranura 3.31 mm, límite 3.25' },
    } : {
      print:    { ok: '26B07', no: 'reads 26B01', what: 'Print does not match its code' },
      wires:    { ok: '6 of 6', no: 'position 5: green, not blue', what: 'Wire order, position 5' },
      polarity: { ok: 'C3 correct', no: 'C3 reversed', what: 'C3 reversed' },
      presence: { ok: '4 of 4', no: 'R4 missing', what: 'R4 missing' },
      paste:    { ok: '9 of 9 pads', no: 'pad 5 smeared', what: 'Paste smeared, pad 5' },
      slot:     { ok: '3.20 mm', no: '3.31 mm, limit 3.25', what: 'Slot 3.31 mm, limit 3.25' },
    };
    const W = ES ? { good: 'Las seis verificaciones están bien.', many: ' verificaciones fallaron', pass: 'Aprobada', fail: 'Rechazada', none: 'Nada', small: '1 imagen pequeña', one: 'Imagen completa y acercamiento de la falla',
      more: n => `Imagen completa y ${n} acercamientos de las fallas`, look: ['Revisando', 'Verificando la tarjeta'] }
      : { good: 'All six checks are good.', many: ' checks failed', pass: 'Pass', fail: 'Fail', none: 'Nothing', small: '1 small picture', one: 'Full picture, and a close-up of the failure',
      more: n => `Full picture, and ${n} close-ups of the failures`, look: ['Looking', 'Checking the board'] };
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $1 = s => box.querySelector(s), verdict = $1('.try-verdict'), rows = [...box.querySelectorAll('.try-list button')];
    const parts = [...box.querySelectorAll('.fault')], broken = new Set(), count = { all: 0, pass: 0, fail: 0 };
    let timer = 0, started = false;

    const paint = () => {
      parts.forEach(p => { const on = broken.has(p.dataset.id); p.classList.toggle('bad', on); p.setAttribute('aria-pressed', on); });
      rows.forEach(b => b.setAttribute('aria-pressed', broken.has(b.dataset.id)));
    };
    const say = (state, word, text) => { verdict.dataset.verdict = state; verdict.children[0].textContent = word; verdict.children[1].textContent = text; };
    const finish = () => {
      box.classList.remove('running'); box.classList.add('done');
      const bad = Object.keys(CHECKS).filter(k => broken.has(k)), pass = !bad.length;
      rows.forEach(b => { const no = broken.has(b.dataset.id), c = CHECKS[b.dataset.id]; b.dataset.r = no ? 'no' : 'ok'; b.querySelector('em').textContent = no ? c.no : c.ok; });
      box.querySelectorAll('.mark').forEach(m => m.classList.toggle('on', broken.has(m.dataset.for)));
      say(pass ? 'pass' : 'fail', T.word[pass ? 'pass' : 'fail'], pass ? W.good : bad.length === 1 ? CHECKS[bad[0]].what : bad.length + W.many);
      count.all++; count[pass ? 'pass' : 'fail']++;
      for (const k in count) $1(`[data-n="${k}"]`).textContent = count[k];
      if (rec) {
        const set = (k, v) => { rec.querySelector(`[data-rec="${k}"]`).textContent = v; };
        set('time', new Date().toLocaleString(ES ? 'es-MX' : 'en', { dateStyle: 'medium', timeStyle: 'medium' }));
        set('unit', count.all); set('result', pass ? W.pass : W.fail); set('why', pass ? W.none : bad.map(k => CHECKS[k].what).join('. '));
        set('pics', pass ? W.small : bad.length === 1 ? W.one : W.more(bad.length));
      }
    };
    const run = () => {
      started = true; clearTimeout(timer);
      box.classList.remove('done', 'running'); void box.offsetWidth;
      box.querySelectorAll('.mark').forEach(m => m.classList.remove('on'));
      rows.forEach(b => { b.dataset.r = ''; b.querySelector('em').textContent = ''; });
      say('wait', ...W.look);
      box.classList.add('running');
      timer = setTimeout(finish, quiet ? 0 : 1250);
    };
    const flip = id => { broken.has(id) ? broken.delete(id) : broken.add(id); paint(); run(); };

    box.classList.add('ready');
    parts.forEach(p => {
      p.addEventListener('click', () => flip(p.dataset.id));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(p.dataset.id); } });
    });
    rows.forEach(b => b.addEventListener('click', () => flip(b.dataset.id)));
    $1('.new-board').addEventListener('click', () => { broken.clear(); paint(); run(); });

    /* the first board arrives with its capacitor the wrong way round */
    broken.add('polarity'); paint();
    new IntersectionObserver(([e], io) => { if (e.isIntersecting && !started) { run(); io.disconnect(); } }, { threshold: 0.35 }).observe(box);
  }
}
