/* What the microscope pages share: the same spot on a board at any magnification. Loads after site.js, which sets ES, $, $$ and calm. */
const LEVELS = [112, 56, 28, 14, 7, 3.5, 1.75]; /* the pictures, by the millimetres each one shows across */
/* shows a field of f millimetres: the picture that just covers it, and the sharper ones inside it */
const look = (eye, f) => {
  const base = Math.min(...LEVELS.filter(l => l >= f), 112);
  eye.style.setProperty('--f', f.toFixed(3));
  $$('img', eye).forEach(i => { const w = +i.dataset.w; i.hidden = !(w === base || (w < base && w > f * 0.12)); });
};
const mm = v => v >= 19.95 ? v.toFixed(0) : v >= 1.995 ? v.toFixed(1).replace(/\.0$/, '') : v.toFixed(2);
const mag = v => (v < 19.95 ? v.toFixed(1).replace(/\.0$/, '') : v.toFixed(0)) + '×';
const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
