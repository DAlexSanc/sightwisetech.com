/* Guide to choosing a microscope: four answers give a head, optics, stand and light. The words and photos come with the page, in .pk-data.
   Loads after site.js and scope.js. */
{
  const pk = $('.pk');
  if (pk) {
    const D = JSON.parse($('.pk-data', pk).textContent), form = $('form', pk), box = $('.pk-t', pk), pic = $('.pk-pic img', pk), PART = ['hand', 'board', 'large'];
    const label = n => $(`input[name=${n}]:checked + span`, form).textContent;
    const headFor = (task, d, time) => task === 'side' ? 'turn' : task === 'both' ? 'trino' : task === 'work' ? 'rework' : task === 'doc' || time === 'shift' ? (d === 'd4' ? 'digital' : 'ufa') : d === 'd1' ? 'mag' : 'stereo';
    const optics = (k, d) => ({ mag: 'x2', ufa: 'x30', digital: 'x1250', turn: 'x1250' })[k] || (d === 'd1' ? 'a3' : d === 'd2' || (d === 'd3' && k !== 'stereo') ? 'a5' : 'std');
    const set = () => {
      const v = Object.fromEntries(new FormData(form)), k = headFor(v.task, v.detail, v.time), id = D.photo[k][v.part], dd = $$('dd', box), src = pic.getAttribute('src').replace(/[^/]+\.webp$/, id + '.webp');
      const lines = [D.ipc[v.task === 'side' && v.detail === 'd1' ? 'd1s' : v.detail], D.optics[optics(k, v.detail)], D.stands[D.stand[k][PART.indexOf(v.part)]], D.lights[D.light[k]]];
      $('h3', box).textContent = D.heads[k]; $('p', box).textContent = D.why[v.task === 'doc' && (k === 'ufa' || k === 'digital') ? 'doc' : k]; lines.forEach((t, i) => { dd[i].textContent = tie(t); });
      if (pic.getAttribute('src') !== src) { [pic.width, pic.height] = D.size[id]; pic.src = src; }
      const ask = $('.btn', box); ask.href = `${D.contact}#${D.topic[k]}`; $('.more', box).href = D.page[k];
      ask.dataset.say = [D.heads[k], ...$$('dt', box).slice(1).map((t, i) => t.textContent + ': ' + lines[i + 1]), D.ask.small + ': ' + label('detail'), D.ask.qty, D.ask.what].join('\n');
    };
    form.addEventListener('change', set);
    form.addEventListener('submit', e => e.preventDefault());
    /* the contact page finds what was chosen here and writes it in the message */
    box.addEventListener('click', e => { const a = e.target.closest('.btn'); if (a) try { sessionStorage.setItem('ask', a.dataset.say); } catch { /* private window: the form opens empty */ } });
    set();
  }
}
