const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];

// the time, like on a real new tab
const tick = () => { const d = new Date(); $('#time').textContent = (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0'); };
tick(); setInterval(tick, 5000);

// in Edge, the Edge button comes first
if (/Edg\//.test(navigator.userAgent)) {
  for (const get of all('.get')) {
    const [chrome, edge] = [get.querySelector('[data-store=chrome]'), get.querySelector('[data-store=edge]')];
    chrome.classList.add('second'); edge.classList.remove('second'); get.prepend(edge);
  }
}

// wallpapers: the picture, and the same picture cut to its hills in front of the clock
const WALLS = [
  ['mountains', 'Mountains'], ['nepal', 'Himalaya, Nepal'], ['norway', 'Northern lights, Norway'], ['japan', 'Mount Fuji, Japan'], ['switzerland', 'Alps, Switzerland'],
  ['morocco', 'Sahara, Morocco'], ['chile', 'Patagonia, Chile'], ['canada', 'Rocky Mountains, Canada'], ['usa', 'Monument Valley, USA'], ['iceland', 'Highlands, Iceland'],
  ['newzealand', 'Milford Sound, New Zealand'], ['bolivia', 'Salt flats, Bolivia'],
];
let wanted = 'mountains';
async function show(id) {
  wanted = id;
  for (const b of all('[data-w][aria-pressed]')) b.setAttribute('aria-pressed', b.dataset.w === id);
  if (!$(`#scene [data-w="${id}"]`)) {
    const img = new Image(), mask = new Image();
    img.src = `w/${id}.avif`; mask.src = `w/${id}-mask.webp`;
    try { await Promise.all([img.decode(), mask.decode()]); } catch { return; }
    if (!$(`#scene [data-w="${id}"]`)) {
      for (const [box, cut] of [['#scene', false], ['#front', true]]) {
        const v = document.createElement('div'), i = img.cloneNode();
        v.className = 'view'; v.dataset.w = id; i.alt = '';
        if (cut) i.style.webkitMaskImage = i.style.maskImage = `url(w/${id}-mask.webp)`;
        v.append(i); $(box).append(v);
      }
      $('#scene').offsetWidth; // so the new picture fades in
    }
  }
  if (wanted === id) for (const v of all('.hero .view')) v.classList.toggle('on', v.dataset.w === id);
}
for (const [id, name] of WALLS) {
  const b = document.createElement('button');
  b.dataset.w = id; b.setAttribute('aria-pressed', id === wanted);
  b.innerHTML = `<img src="w/${id}-thumb.jpg" width="480" height="270" alt="" loading="lazy"><span>${name}</span>`;
  $('#strip').append(b);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-w]');
  if (!b) return;
  show(b.dataset.w);
  if (b.closest('#strip')) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

// modes
const SAYS = {
  chill: 'Videos you didn’t finish, your music and a quote to start with.',
  study: 'What’s due, how many days until the exam, and a timer to focus.',
  code: 'The next contests, and the sites you code with.',
  work: 'Today’s tasks, the month ahead and your work apps.',
};
const tabs = all('[role=tab]');
function mode(m, focus) {
  for (const t of tabs) { const on = t.dataset.m === m; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) { $('#shot').setAttribute('aria-labelledby', t.id); if (focus) t.focus(); } }
  for (const i of all('#shot img')) i.classList.toggle('on', i.dataset.m === m);
  $('#says').textContent = SAYS[m];
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => mode(t.dataset.m));
  t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); mode(tabs[(i + d + tabs.length) % tabs.length].dataset.m, true); } });
});
