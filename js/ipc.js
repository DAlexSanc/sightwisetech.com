/* The guide to IPC magnification: a land width or a wire gauge in, the magnification out.
   Values: IPC-A-610J and IPC/WHMA-A-620E. Loads after site.js, which sets ES, $, $$, clamp and tie. */
{
  const mg = $('.mg');
  if (mg) {
    const AWG = [[10, 2.59], [12, 2.05], [14, 1.63], [16, 1.29], [18, 1.02], [20, 0.81], [22, 0.64], [24, 0.51], [26, 0.4], [28, 0.32], [30, 0.25], [32, 0.2]];
    const PAD = [[1.5, 3, 4], [3, 7.5, 10], [7.5, 10, 20], [20, 20, 40]], WIRE = [[0, 0, 1.75], [1.5, 3, 4], [3, 7.5, 10], [10, 10, 20]]; /* inspection from, to, and to confirm a reject */
    const L = ES ? {
      to: ' a ', ref: v => `y hasta ${v}× para confirmar un rechazo`, bare: 'A simple vista', ask: { pads: 'Mi pad más angosto mide', wire: 'Mi cable más delgado es' }, view: v => `Con ${v}×`,
      ex: ['pads de 0805 y 1206, y componentes de inserción', 'pads de 0402 y 0603, y SOIC con paso de 1.27 mm', 'pads de 0201, y QFP con paso de 0.5 a 0.65 mm', 'pads de 01005, y QFN con paso de 0.4 mm'].map(t => `Por ejemplo: ${t}.`), wire: d => `El conductor mide ${d} mm de diámetro.`,
      cap: { pads: $('figcaption', mg).textContent, wire: 'El conductor sin aislante. Uno de sus hilos está cortado, y es más fácil verlo con el aumento de la norma.' },
    } : {
      to: ' to ', ref: v => `and up to ${v}× to confirm a reject`, bare: 'Naked eye', ask: { pads: 'My narrowest land measures', wire: 'My thinnest wire is' }, view: v => `At ${v}×`,
      ex: ['0805 and 1206 pads, and through-hole parts', '0402 and 0603 pads, and SOIC at 1.27 mm pitch', '0201 pads, and QFP at 0.5 to 0.65 mm pitch', '01005 pads, and QFN at 0.4 mm pitch'].map(t => `For example: ${t}.`), wire: d => `The conductor is ${d} mm across.`,
      cap: { pads: $('figcaption', mg).textContent, wire: 'The conductor without its insulation. One of its strands is cut, and the standard’s magnification makes it easier to see.' },
    };
    const range = $('#mg-r'), out = $('output', mg), lead = $('.lf-read .lead', mg), label = $('label', mg), note = $('.lf-note', mg), cap = $('figcaption', mg), kinds = $$('.mg-k button', mg), sets = $$('.eq', mg), bare = $('.mg-no', mg);
    const views = ['.mg-1', '.mg-2'].map(s => $(s, mg)), text = $('.mg-t', mg);
    const at = { pads: +range.value, wire: 640 };
    let kind = 'pads';
    const set = () => {
      let size, r, i, said;
      if (kind === 'pads') {
        const v = 0.1 * 20 ** (range.value / 1000); size = v < 0.5 ? Math.round(v * 100) / 100 : Math.round(v * 20) / 20;
        i = size > 1 ? 0 : size > 0.5 ? 1 : size >= 0.25 ? 2 : 3; r = PAD[i]; said = size.toFixed(2) + ' mm'; note.textContent = tie(L.ex[i]);
      } else {
        const [a, d] = AWG[Math.round(range.value / 1000 * (AWG.length - 1))]; size = d;
        i = a < 14 ? 0 : a <= 22 ? 1 : a <= 28 ? 2 : 3; r = WIRE[i]; said = a + ' AWG'; note.textContent = tie(L.wire(d.toFixed(2)));
      }
      at[kind] = +range.value;
      out.textContent = !r[1] ? L.bare : r[0] === r[1] ? r[0] + '×' : r[0] + '×' + L.to + r[1] + '×'; out.classList.toggle('word', !r[1]);
      lead.textContent = L.ref(r[2]); label.firstElementChild.textContent = L.ask[kind]; label.lastElementChild.textContent = tie(said); range.setAttribute('aria-valuetext', said);
      const mag = r[1] || r[2];
      views.forEach((g, j) => g.setAttribute('transform', `translate(${j ? 525 : 140} 262) scale(${(14 * size * (j ? mag : 1)).toFixed(3)})`));
      text.textContent = L.view(mag);
      const none = kind === 'wire' && i === 0;
      sets.forEach(s => { s.hidden = none || +s.dataset.i !== (kind === 'pads' ? i : i - 1); }); bare.hidden = !none;
    };
    kinds.forEach(b => b.addEventListener('click', () => {
      if (b.dataset.k === kind) return;
      kind = b.dataset.k; range.value = at[kind]; cap.textContent = L.cap[kind];
      kinds.forEach(o => o.setAttribute('aria-pressed', o === b));
      $$('.k-pads', mg).forEach(g => { g.style.display = kind === 'pads' ? '' : 'none'; }); $$('.k-wire', mg).forEach(g => { g.style.display = kind === 'wire' ? '' : 'none'; });
      set();
    }));
    range.addEventListener('input', set);
    set();
  }
}
