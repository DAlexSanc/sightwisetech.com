/* Lighting page: two parts under four lights. Loads after site.js and scope.js. */
{
  const lt = $('.lt');
  if (lt) {
    const L = ES ? { best: { ring: 'Para todo', polar: 'Sin brillo', side: 'Relieve', back: 'Contorno' }, say: { 'metal-ring': 'Luz pareja desde arriba. Se ve la pieza completa, pero el metal brilla y las marcas de maquinado distraen.', 'metal-polar': 'El mismo anillo sin reflejos: el código y el lote se leen completos.', 'metal-side': 'La superficie se apaga, y se encienden los rayones y el grabado.', 'metal-back': 'Queda la silueta: se nota la rebaba en el barreno grande.', 'board-ring': 'Luz pareja desde arriba. Se ven todos los componentes, y la soldadura brilla.', 'board-polar': 'Sin reflejos: se leen las letras y la soldadura deja de deslumbrar.', 'board-side': 'Las sombras dan relieve: se nota la forma de cada soldadura.', 'board-back': 'Casi nada: la luz solo pasa por los agujeros. En tarjetas sirve poco.' } }
      : { best: { ring: 'All-round', polar: 'No glare', side: 'Texture', back: 'Outline' }, say: { 'metal-ring': 'Even light from above. You see the whole part, but the metal shines and the machining marks get in the way.', 'metal-polar': 'The same ring without reflections: the code and the lot read completely.', 'metal-side': 'The surface goes dark, and the scratches and the engraving light up.', 'metal-back': 'The silhouette is left: the burr in the large hole shows.', 'board-ring': 'Even light from above. Every component shows, and the solder shines.', 'board-polar': 'Without reflections the lettering reads and the solder stops dazzling.', 'board-side': 'Shadows bring out the shape of each solder joint.', 'board-back': 'Almost nothing: light only gets through the holes. It’s little use on boards.' } };
    const pics = $$('.lt-pic img', lt), kinds = $$('.lt-k button', lt), parts = $$('.lt-p button', lt), out = $('output', lt), note = $('.lf-note', lt), sets = $$('.eq', lt);
    let kind = 'ring', part = 'metal', left = kinds.length, timer = 0;
    const set = () => {
      pics.forEach(p => { p.hidden = false; p.classList.toggle('on', p.dataset.k === part + '-' + kind); });
      out.textContent = L.best[kind]; note.textContent = L.say[part + '-' + kind]; sets.forEach(s => { s.hidden = s.dataset.k !== kind; });
      press(kinds, kinds.find(b => b.dataset.v === kind)); press(parts, parts.find(b => b.dataset.v === part));
    };
    const stop = () => { left = 0; clearInterval(timer); note.setAttribute('aria-live', 'polite'); };
    kinds.forEach(b => b.addEventListener('click', () => { stop(); kind = b.dataset.v; set(); }));
    parts.forEach(b => b.addEventListener('click', () => { stop(); part = b.dataset.v; set(); }));
    /* the first time it comes into view it shows the four lights once, unless someone chooses one first */
    if (!calm.matches) note.setAttribute('aria-live', 'off');
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && left && !calm.matches) timer = setInterval(() => { kind = kinds[(kinds.findIndex(b => b.dataset.v === kind) + 1) % kinds.length].dataset.v; set(); if (!--left) stop(); }, 2400);
    }, { threshold: 0.4 }).observe($('.lt-pic', lt));
  }
}
