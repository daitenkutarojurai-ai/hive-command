'use strict';
// ------------------------------------------------------------ the page around the base
const seen = new Map(), log = [], answered = new Set();
let shown = '', card = null, warned = '', timer = 0, ticking = false;
const color = (id) => data.projects.find((p) => p.id === id)?.color || '#9fb0ba';
const name = (id) => data.projects.find((p) => p.id === id)?.name || '';

/** What changed since the last look, told as a short log. */
function follow() {
  const first = !seen.size, now = new Map([...data.agents.map((a) => ['a' + a.id, [a.project, a.name]]), ...data.builds.map((b) => ['b' + b.project + b.title, [b.project, b.title]]), ...data.cards.map((c) => ['c' + c.id, [c.project, c.title]])]);
  const say = (key, [project, text], back) => log.unshift({ at: clock(), project, what: { a: back ? 'went to rest' : first ? 'is at work' : 'started', b: back ? 'finished' : first ? 'is being built' : 'building started', c: 'asks you' }[key[0]], text });
  for (const [k, v] of now) if (!seen.has(k)) say(k, v);
  for (const [k, v] of seen) if (!now.has(k) && k[0] !== 'c') say(k, v, true);
  seen.clear(); for (const [k, v] of now) seen.set(k, v);
  log.length = Math.min(log.length, 9);
}
async function answer(c, yes) {
  answered.add(c.id); data.cards = data.cards.filter((x) => x.id !== c.id);
  if (!data.demo) {
    const r = await fetch('api/answer', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: c.id, answer: yes ? 'yes' : 'no' }) }).catch(() => null);
    if (r?.status === 404) return toast('This card is gone.');
    if (!r?.ok) { answered.delete(c.id); return toast('Not saved. Is hive.py still running?'); }
  }
  toast(`${yes ? c.yes || 'Yes' : c.no || 'No'}: noted.`); shown = ''; render();
}
/** One card at a time: drag it right for yes, left for no, or use the buttons. */
function orders() {
  const list = data.cards, c = list[0];
  if (!c) return h('section', { class: 'card orders' }, h('h3', {}, 'Your orders'), h('div', { class: 'none' }, h('b', {}, 'Nothing waits for you.'), h('p', {}, 'When an agent needs a yes or a no, its question lands here.')));
  const leave = (yes) => { if (quiet()) return answer(c, yes); el.classList.remove('held'); el.style.transform = `translateX(${yes ? 130 : -130}%) rotate(${yes ? 14 : -14}deg)`; el.style.opacity = 0; setTimeout(() => answer(c, yes), 230); };
  const el = card = h('article', { class: 'order ' + c.kind, style: `--c:${color(c.project)}` }, h('small', {}, h('i', {}), { alert: 'Alert', idea: 'Idea', review: 'To approve' }[c.kind] || 'Question', ' · ', name(c.project) || 'Hive'), h('h4', {}, c.title), h('p', {}, c.text || ''));
  let x0 = null, dx = 0;
  el.addEventListener('pointerdown', (e) => { if (!e.button) { x0 = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); el.classList.add('held'); } });
  el.addEventListener('pointermove', (e) => { if (x0 != null) { dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`; el.dataset.go = dx > 60 ? 'yes' : dx < -60 ? 'no' : ''; } });
  const drop = () => { if (x0 == null) return; x0 = null; el.classList.remove('held'); if (Math.abs(dx) > 90) leave(dx > 0); else { el.style.transform = ''; el.dataset.go = ''; } };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', () => { dx = 0; drop(); });
  return h('section', { class: 'card orders' }, h('h3', {}, 'Your orders', h('span', { class: 'n' }, list.length)), h('div', { class: 'pile' }, list.length > 2 ? h('div', { class: 'under two' }) : null, list.length > 1 ? h('div', { class: 'under' }) : null, el),
    h('div', { class: 'two-buttons' }, h('button', { class: 'no', onclick: () => leave(false) }, c.no || 'No'), h('button', { class: 'yes', onclick: () => leave(true) }, c.yes || 'Yes')));
}
const meter = (label, value, more) => h('div', { class: 'meter t-' + tone(value, 75, 89) }, h('span', {}, label), h('b', {}, value == null ? '–' : `${value} %`), h('div', { class: 'cells' }, ...Array.from({ length: 24 }, (_, i) => h('i', { class: value != null && i < Math.round((value / 100) * 24) ? 'on' : '' }))), h('small', {}, more));
function projects() {
  return data.projects.slice(0, 6).map((p) => {
    const team = data.agents.filter((a) => a.project === p.id), b = data.builds.filter((x) => x.project === p.id);
    return h('section', { class: 'card project', style: `--p:${p.color}` }, h('h3', {}, p.name, h('span', { class: 'n' }, plural(team.length, 'agent'))),
      ...b.map((x) => h('div', { class: 'build' }, h('span', {}, x.title), h('b', {}, x.pct == null ? '' : `${x.pct} %`), h('div', { class: 'bar' }, h('i', { style: `width:${x.pct ?? 100}%` })))),
      team.length ? h('ul', {}, ...team.map((a) => h('li', {}, h('b', {}, a.name), h('span', {}, `${JOBS[a.job]?.[0] || 'works'}${a.what ? `: ${a.what}` : ''}`)))) : h('p', { class: 'dim' }, 'No agent on this project right now.'));
  });
}
function render() {
  const { got, ...rest } = data, now = JSON.stringify(rest) + answered.size;
  if (now === shown) return BASE.update();
  if (card?.classList.contains('held')) return; // a card is in your hand: wait
  shown = now; follow();
  $('#where').textContent = data.demo ? 'demo: a made-up studio' : 'your agents, as a base';
  const m = data.machine;
  const journal = h('section', { class: 'card grow' }, h('h3', {}, 'Log'), h('ul', { class: 'log' }, ...log.map((l) => h('li', { style: `--c:${color(l.project)}` }, h('time', {}, l.at), h('span', {}, h('b', {}, l.text), ' ', l.what)))));
  const side = h('div', { class: 'side' }, orders(), journal), low = h('div', { class: 'grid' }, ...projects(),
    h('section', { class: 'card' }, h('h3', {}, 'This computer'), meter('Processor', m.cpu, m.cpu == null ? 'not measured here' : m.cpu >= 90 ? 'close to its limit' : m.cpu > 75 ? 'busy' : 'room to spare'), meter('Memory', m.ram, m.ram == null ? 'not measured here' : `${100 - m.ram} % free`)),
    h('section', { class: 'card' }, h('h3', {}, 'Garage', h('span', { class: 'n' }, data.garage.length)), data.garage.length ? h('ul', {}, ...data.garage.map((g) => h('li', {}, h('b', {}, g.name), h('span', {}, g.when)))) : h('p', { class: 'dim' }, 'No scheduled job found.')));
  const base = BASE.view(), top = $('.command');
  if (top) { top.lastElementChild.replaceWith(side); $('.grid').replaceWith(low); } else $('#main').replaceChildren(h('div', { class: 'command' }, base, side), low);
}
async function tick() {
  if (ticking) return;
  ticking = true; clearTimeout(timer);
  if (!document.hidden) try {
    const r = await fetch('api/state', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(r.status);
    const next = await r.json();
    if (!next.demo) for (const id of answered) if (!next.cards.some((c) => c.id === id)) answered.delete(id); // the same file name may ask again
    if (next.warning && next.warning !== warned) toast(warned = next.warning);
    next.cards = next.cards.filter((c) => !answered.has(c.id)); next.got = Date.now(); data = next; render(); CINE.follow();
  } catch (e) { if (data) BASE.update(); else $('#main').replaceChildren(h('p', { class: 'wait' }, 'hive.py does not answer. Start it again in your terminal; this page will find it.')); }
  ticking = false; timer = setTimeout(tick, 2000);
}
$('#work').setAttribute('aria-pressed', String(workMode.on));
$('#work').onclick = () => { setWork(!workMode.on); toast(workMode.on ? 'Work mode: the animations are hidden.' : 'The animations are back.'); };
tick();
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
