'use strict';
// ------------------------------------------------------------ two small films: a convoy leaves when a build starts, and its goals are ticked when it is finished
// Split screen: the film on one side, your own base, live, on the other (BASE.film in base.js). Each one is shown once. Films: public/film/.
const CINE = (() => {
  const REST = 10 * 60e3, LONG = { start: 10, done: 12 }; // two convoys never follow each other closely; a film closes by itself
  let known = null, waiting = [], playing = false, last = 0, off = false;
  try { off = localStorage.getItem('films') === '0'; } catch { /* private window */ }
  const key = (b) => `${b.project} ${b.title}`;
  /** Compares the builds with the last look. Nothing is shown for what was already there when the page opened. */
  function follow() {
    const now = new Map(data.builds.map((b) => [key(b), b]));
    if (known) {
      for (const [k, b] of now) if (!known.has(k)) waiting.push({ kind: 'start', b });
      for (const [k, b] of known) if (!now.has(k)) waiting.push({ kind: 'done', b });
    }
    known = now; waiting = waiting.slice(-3);
    if (playing || off || quiet() || document.hidden) { if (!playing) waiting = []; return; }
    const next = waiting.find((x) => x.kind === 'done') || waiting.find(() => Date.now() - last > REST);
    waiting = [];
    if (next) play(next.kind, next.b);
  }
  async function play(kind, b) {
    if (playing || quiet()) return;
    playing = true; if (kind === 'start') last = Date.now();
    const film = kind === 'start' ? 'convoy' : 'victory', p = data.projects.findIndex((x) => x.id === b.project), project = data.projects[p];
    const video = h('video', { muted: true, playsinline: true, preload: 'auto', src: `film/${film}.mp4`, poster: `film/${film}.jpg`, 'aria-hidden': 'true' }); video.muted = true;
    await Promise.race([new Promise((ok) => { video.oncanplaythrough = video.onerror = ok; video.load(); }), new Promise((ok) => setTimeout(ok, 5000))]);
    const own = Array.isArray(b.goals) ? b.goals.filter((g) => typeof g === 'string' && g) : [], goals = (own.length ? own : kind === 'start' ? ['Build it', 'Test it', 'Hand it over'] : ['Built', 'Handed over']).slice(0, 6);
    const canvas = h('canvas'), end = () => { if (!d.open || d.classList.contains('out')) return; d.classList.add('out'); setTimeout(() => d.close(), 380); };
    const d = h('dialog', { class: 'cine', 'aria-label': 'Film', style: `--p:${project?.color || '#9fb0ba'}` }, h('div', { class: 'cfilm' }, video),
      h('div', { class: 'field2' }, canvas, h('div', { class: 'brief' }, project ? h('p', { class: 'place' }, project.name) : null, h('h2', {}, kind === 'start' ? 'The convoy leaves' : 'Mission accomplished'), h('p', { class: 'what' }, b.title),
        h('ol', { class: 'goals' }, goals.map((g, i) => h('li', { class: kind === 'done' ? 'ok' : '', style: `--at:${(1.4 + i * 0.55).toFixed(2)}s` }, h('i'), h('span', {}, g)))),
        h('div', { class: 'row' }, h('button', { class: 'yes', onclick: end }, 'Continue'), h('button', { onclick: () => { off = true; try { localStorage.setItem('films', '0'); } catch { /* private window */ } end(); toast('No more films on this device.'); } }, 'No more films')))));
    let alive = true, before = performance.now(), drawn = 0;
    const start = before, site = WORLD.sites().findIndex((s) => s.key === b.project);
    document.body.append(d);
    d.addEventListener('close', () => { alive = false; d.remove(); playing = false; BASE.wake(); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(); });
    d.addEventListener('click', (e) => { if (!e.target.closest('button,.brief')) end(); });
    d.showModal(); d.querySelector('.yes').focus({ preventScroll: true }); video.play().catch(() => {});
    requestAnimationFrame(function loop(now) {
      if (!alive) return;
      requestAnimationFrame(loop);
      if (quiet()) return d.close();
      const t = (now - start) / 1000, k = Math.min(1, t / 9), e = k * k * (3 - 2 * k);
      if (now - drawn > 38) { const dt = Math.min(0.12, Math.max(0, now - before) / 1000); before = drawn = now; BASE.film(canvas, site, 26 - 9 * e, dt); } // slowly closer to the building site
      if (t > LONG[kind]) end();
    });
  }
  return { follow, play };
})();
