'use strict';
// ------------------------------------------------------------ what the base shows: the answers to base.js, taken from the server's data
const JOBS = { read: ['reads and searches', 'gem'], web: ['browses the web', 'gem'], run: ['runs commands', 'gas'], write: ['writes', 'site'], lead: ['leads other agents', 'site'], think: ['is thinking', 'door'] };
const WORLD = (() => {
  const fresh = () => data && Date.now() - data.got < 20000, short = (t, n = 46) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
  const project = (id) => data.projects.find((p) => p.id === id);
  /** The base has three building plots: the projects of the config file first, then the busiest. They keep their place. */
  let plots = [];
  function onPlots() {
    const busy = (p) => data.agents.filter((a) => a.project === p.id).length + data.builds.filter((b) => b.project === p.id).length;
    plots = plots.filter((id) => project(id));
    for (const p of [...data.projects].sort((a, b) => busy(b) - busy(a))) {
      if (plots.includes(p.id)) continue;
      const free = plots.length < 3 ? plots.length : busy(p) ? plots.findIndex((id) => !busy(project(id))) : -1;
      if (free >= 0) plots[free] = p.id;
    }
    return plots.map(project);
  }
  function agents() {
    if (!fresh()) return [];
    const count = {}, nth = {}, on = onPlots();
    for (const a of data.agents) count[a.project] = (count[a.project] || 0) + 1;
    return data.agents.map((a) => {
      const p = project(a.project), n = (nth[a.project] = (nth[a.project] || 0) + 1), base = p?.tag || 'Agent';
      return { id: a.id, soul: QUEST.soul(a.name), tag: count[a.project] > 1 ? `${base} ${n}` : base, color: p?.color || '', job: JOBS[a.job]?.[1] || 'door', site: on.indexOf(p), helpers: a.helpers, project: a.project, kind: a.job, name: a.name, what: a.what ? short(a.what, 44) : '', does: (JOBS[a.job]?.[0] || 'works') + (a.what ? ` (${short(a.what, 70)})` : ''), min: a.min };
    });
  }
  const builds = () => (fresh() ? data.builds : []), alerts = () => (data?.cards || []).filter((c) => c.kind === 'alert');
  const threats = () => ({ small: Math.min(6, alerts().length * 2), spit: Math.min(2, alerts().length), big: fresh() && data.machine.cpu >= 90 });
  const parked = () => (data?.garage || []).slice(0, 6).map((g) => ({ ...g, key: `${g.name} ${g.when}` }));
  const sites = () => onPlots().map((p) => { const all = builds().filter((x) => x.project === p.id).sort((x, y) => (y.pct ?? -1) - (x.pct ?? -1)), b = all[0], n = agents().filter((a) => a.project === p.id).length; return { key: p.id, tag: p.name.toUpperCase().slice(0, 18), color: p.color, title: b?.title || '', titles: all.map((x) => x.title), pct: b?.pct ?? null, more: Math.max(0, all.length - 1), busy: n > 0, team: n ? plural(n, 'agent') : '' }; });
  /** What went really well, from "trophies" in config.json: the first one has the statue, the others a flame around it. 50,000: bronze. 500,000: gold. A million: white gold. */
  const statues = () => (data?.trophies || []).filter((x) => x.count >= 5e4).sort((a, b) => b.count - a.count).slice(0, 7).map((x) => ({ id: x.title, title: short(x.title, 50), views: x.count, unit: x.unit || 'views', rank: x.count >= 1e6 ? 3 : x.count >= 5e5 ? 2 : 1, project: project(x.project)?.name || '', color: project(x.project)?.color || '#9fb0ba' }));
  // ---- the expedition (trek.js): where it goes, what it meets. Each project has its own land
  const landOf = (id) => { const n = data.projects.findIndex((p) => p.id === id); return n < 0 ? 3 : n % 4; };
  function quest() {
    const one = (key, title, p, pct) => ({ key, title: short(title, 40), project: p || '', land: landOf(p), color: project(p)?.color || '#c9d6de', pct }), made = builds().filter((b) => b.title), team = agents();
    const goals = made.map((b) => one(`b:${b.project}:${b.title}`, b.title, b.project, b.pct ?? null)).sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1)), top = statues()[0];
    for (const a of team) if (!goals.some((g) => g.project === (a.project || ''))) goals.push(one('a:' + a.id, a.name, a.project, null));
    return { ready: fresh(), idle: fresh() && !data.agents.length, goals, agents: team.length, machines: 0, alerts: alerts().length, waiting: (data?.cards || []).filter((c) => c.kind !== 'alert').length, best: top && { title: top.title, views: `${top.views.toLocaleString('en')} ${top.unit}` },
      workers: team.map((a) => ({ first: a.soul.first, face: a.soul.face, color: a.color || '#c9d6de', name: short(a.name, 40) })), hits: statues().map((x) => ({ title: x.title, views: `${x.views.toLocaleString('en')} ${x.unit}` })),
      nests: made.filter((b) => b.pct != null).map((b) => ({ id: `${b.project}:${b.title}`, name: short(b.title, 40), pct: b.pct })), over: (g) => g.key.startsWith('b:') && g.pct >= 90 };
  }
  /** An answer given to the squad that opens something for real: here, the cards that wait for you. */
  const act = (what) => { if (what === 'review') document.querySelector('.card.orders')?.scrollIntoView({ behavior: quiet() ? 'auto' : 'smooth', block: 'center' }); };
  /** A window to read something, with a cross that stays in sight. again: opens it once more, further on. */
  function page(title, ...kids) {
    const box = h('dialog', { class: 'sheet', 'aria-label': title }), shut = () => box.close(); document.querySelectorAll('dialog.sheet').forEach((d) => d.close());
    box.append(h('button', { class: 'shut', 'aria-label': 'Close', onclick: shut }, '✕'), h('h2', {}, title), ...kids.flat().filter(Boolean));
    box.addEventListener('close', () => box.remove()); box.addEventListener('click', (e) => e.target === box && shut()); document.body.append(box); box.showModal(); return box;
  }
  const newest = (box) => [...box.querySelectorAll('details')].at(-1)?.scrollIntoView({ block: 'center' });
  const read = (list, n, tell) => list.slice(0, n).map(([title, a, b], i) => h('details', { open: i === n - 1 }, h('summary', {}, `${i + 1}. ${title}`), ...tell(b || a)));
  /** The journal of the expedition. */
  function diary() {
    const m = TREK.memo, f = quest(), n = m.ep, all = QUEST.episodes, stat = (v, t) => h('div', {}, h('b', {}, v), h('span', {}, t));
    return page('Journal of the expedition', h('p', { class: 'dim' }, 'Ember, Kit, Vasco, Doc and Tiny walk towards what is really being built. When something is finished, they bring it back to the base. A nest is a build: its life goes down as the build goes up.'),
      h('div', { class: 'miles' }, stat(QUEST.words.km(m.km), 'walked'), stat(m.kills.toLocaleString('en'), 'creatures beaten'), stat(m.fell, 'nests destroyed'), stat(`${Math.min(n, all.length)} / ${all.length}`, 'episodes read')),
      m.log.slice(0, 8).map(([at, t]) => h('p', { class: 'step' }, h('small', {}, new Date(at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })), ' ', t)),
      read(all, n, (say) => (say({ ...f, ...(f.goals[0] || { title: '…' }) }) || []).map(([w, text]) => h('p', {}, h('b', {}, QUEST.names[w]), ' ', text))),
      h('p', { class: 'two' }, n < all.length ? h('button', { onclick: () => { m.ep++; TREK.save(); newest(diary()); } }, n ? 'Read the next episode' : 'Read the first episode') : h('button', { onclick: () => { TREK.again(); diary(); } }, 'Start again'), h('button', { onclick: () => saga() }, 'The story of the base')));
  }
  /** The story of the base, one chapter at a time. */
  function saga() {
    const f = { ...facts(), visits: 1, a: agents()[0] }, n = STORY.at(), left = STORY.chapters.length - n, who = (w) => (/^m\d$/.test(w) ? STORY.names.men[+w[1]] : STORY.names[w] || 'Agent');
    return page('The story of the base', h('p', { class: 'dim' }, `Vega, Milo, the operator and the others wonder about their world. One chapter at a time.${left > 0 ? ` ${left} to go.` : ''}`),
      h('p', { class: 'two' }, left > 0 ? h('button', { onclick: () => { STORY.next(); newest(saga()); } }, n ? 'Read the next chapter' : 'Read the first chapter') : null, n > 1 ? h('button', { onclick: () => { STORY.again(); saga(); } }, 'Start again') : null),
      read(STORY.chapters, n, (say) => (say(f) || [['radio', 'I miss a figure to tell you this one. Come back later.']]).map(([w, text]) => h('p', {}, h('b', {}, who(w)), ' ', text))));
  }
  // ---- what was finished lately (hive.py): one object each at the base, for a few hours
  const since = (at) => { const m = Math.max(1, Math.round(Date.now() / 60000 - at / 60)); return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };
  const loot = () => (data?.finished || []).map((x) => { const p = project(x.project); return { id: x.id, kind: x.kind === 'agent' ? 'agent' : 'ticket', at: x.at, title: x.title, short: short(x.title, 40), project: x.project, color: p?.color || '#9fb0ba', note: `${x.kind === 'agent' ? 'Agent' : 'Build'}${p ? ' ' + p.tag : ''}, ${since(x.at)}` }; });
  const brought = (l) => (l.length > 1 ? `The squad brings back ${l.length} finished tasks. The last one: “${l[0].short}”.` : `The squad brings back a finished task: “${l[0].title}”.`);
  const speech = (a) => `${a.tag}${a.project ? ', for ' + project(a.project).name : ''}: “${a.name}”. It ${a.does}${a.helpers ? `, with ${plural(a.helpers, 'helper')}` : ''}${a.min ? `, for ${a.min} min` : ''}.`;
  function about(id) {
    const a = agents().find((x) => x.id === id);
    if (a) return `${speech(a)} They say that ${a.soul.first} ${a.soul.is}.`;
    if (id.startsWith('loot:')) { const x = loot().find((y) => 'loot:' + y.id === id); return x && `Finished ${since(x.at)}${x.project && project(x.project) ? `, for ${project(x.project).name}` : ''}: “${x.title}”.`; }
    if (id.startsWith('guest:')) return QUEST.about({ key: id.slice(6) });
    if (id.startsWith('statue:')) { const x = statues().find((y) => 'statue:' + y.id === id); return x && QUEST.statue.about(x, statues().slice(1)); }
    if (id.startsWith('pad:')) { const t = parked().find((g) => 'pad:' + g.key === id); return t && `${t.name}. Waiting in the garage: ${t.when}.`; }
    const s = sites()[+id.slice(4)], team = agents().filter((x) => x.project === s?.key), b = builds().filter((x) => x.project === s?.key);
    return s && `${project(s.key).name}. ${b.length ? b.map((x) => `“${x.title}” is ${x.pct == null ? 'being built' : `at ${x.pct} %`}`).join(', ') + '. ' : 'Nothing is being built. '}${team.length ? `${plural(team.length, 'agent')} on site.` : 'Nobody on site.'}`;
  }
  /** What the operator says: one line, the most important thing that is true right now. chosen: what was touched. */
  function line(phase, chosen) {
    const t = chosen && about(chosen); if (t) return [t, null];
    if (!fresh()) return ['Looking for your agents. One moment.', null];
    const a = agents(), b = builds(), bad = alerts(), last = loot()[0], next = parked()[0] ? ` In the garage: ${parked()[0].name}, ${parked()[0].when}.` : '';
    if (phase === 'siege') return ['No agent is working: the swarm is taking the base. Start an agent to save it.', null];
    if (phase === 'fallen') return [`The base has fallen: no agent is working.${next}`, null];
    if (phase === 'rebuild') return ['An agent is back. The base is being rebuilt.', null];
    if (bad.length) return [`${plural(bad.length, 'alert')}: ${bad[0].title}.`, act.bind(null, 'review')];
    if (threats().big) return [`This computer is at ${data.machine.cpu} %: everything slows down.`, null];
    if (!a.length) return [`Nobody at work.${next}`, null];
    return [`${plural(a.length, 'agent')} at work${b.length ? `, ${plural(b.length, 'build')} going up` : ''}.${last ? ` Last finished: “${last.short}”, ${since(last.at)}.` : ''}`, null];
  }
  // ---- the words above their heads: what they really work on, or a joke. One at a time, then a long silence (base.js)
  const lately = [], pickOne = (list) => list[Math.floor(Math.random() * list.length)], any = (l) => { const left = l.filter(([, t]) => !lately.includes(t)), x = pickOne(left.length ? left : l); if (x) { lately.push(x[1]); if (lately.length > 14) lately.shift(); } return x; };
  /** What an agent says of its own work. Only true. */
  function toil(a) {
    const it = `“${short(a.name, 44)}”`, w = a.what, b = builds().find((x) => x.project === a.project && x.pct != null), does = { read: ['I am reading', 'I am reading, for'], web: ['On the web', 'I am browsing the web, for'], run: ['I am running', 'I am running commands, for'], write: ['I am writing', 'I am writing, for'], lead: ['I lead my team', 'I lead my team, for'] }[a.kind];
    return [`I am working on ${it}.`, !does ? `I am thinking about ${it}.` : w ? `${does[0]}: ${w}.` : `${does[1]} ${it}.`, ...(a.min >= 45 ? [`${a.min >= 90 ? `${Math.round(a.min / 60)} h` : `${a.min} min`} on ${it} already. Getting there.`] : []), ...(a.helpers ? [`I have ${plural(a.helpers, 'helper')} with me, for ${it}.`] : []), ...(b ? [`“${short(b.title, 40)}” is at ${b.pct} %.`] : [])].map((t) => [a.id, t]);
  }
  /** The next bubble: [who, text]. who: one agent that was touched. The rest: who is on the map right now (chatter, base.js). */
  function quip({ who, phase, agents: ids = [], guards = [], guests: here = [], walker, foes, night }) {
    const team = agents(); if (who) { const a = team.find((x) => x.id === who); return a && any(toil(a)); }
    const J = QUEST.jokes, man = guards.length ? 'm' + pickOne(guards) : '', beast = foes ? 'bug' : '';
    if (phase === 'fallen') return beast && any(J.lost.map((t) => [beast, t])); if (phase === 'siege') return man && any([[man, 'We need an agent. Quick!'], [man, 'We are holding, but not for long.']]); if (phase === 'rebuild') return null;
    const on = team.filter((a) => ids.includes(a.id)), a = on.length && pickOne(on); if (a && Math.random() < 0.6) return any(toil(a));
    const wait = (data?.cards || []).length, news = [...(wait && man ? [[man, `${plural(wait, 'order')} waiting for you, commander.`]] : []), ...(foes && man && alerts()[0] ? [[man, `It is the alert “${short(alerts()[0].title, 40)}”.`]] : [])];
    const fun = [...(a ? [[a.id, QUEST.quirk({ soul: a.soul, job: a.job }, foes)], [a.id, QUEST.quirk({ soul: a.soul, job: a.job }, foes)]] : []), ...(man ? [...(J[man] || []), ...J.guard, ...(night ? J.night : [])].map((t) => [man, t]) : []), ...here.map((k) => ['g:' + k, pickOne(QUEST.greet[k])]), ...(walker ? [['bb', pickOne(QUEST.greet.bb)]] : []), ...(beast ? J.bug.map((t) => [beast, t]) : [])];
    return any(news.length && Math.random() < 0.3 ? news : fun);
  }
  function report(phase, chosen, choose, squad) {
    const a = agents(), bad = alerts(), line = (c, title, text, f, on) => h('button', { class: 'ln' + (on ? ' on' : ''), style: `--c:${c}`, onclick: f || (() => {}) }, h('b', {}, title), h('span', {}, text));
    if (!fresh()) return [line('#6d7c85', 'Link', 'connecting…')];
    const on = sites().map((s) => s.key), ids = [...on, ...data.projects.map((p) => p.id).filter((id) => !on.includes(id)), ''], groups = ids.map((id) => [id, a.filter((x) => (project(x.project) ? x.project : '') === id), builds().filter((x) => (project(x.project) ? x.project : '') === id)]).filter(([, team, made]) => team.length || made.length);
    const box = (c, title, note, rows) => h('div', { class: 'team' + (rows.length > 5 ? ' big' : ''), style: `--c:${c}` }, h('p', { class: 'of' }, h('b', {}, title), note), h('div', { class: 'ls' }, rows)); // a small column
    return [
      ...groups.map(([id, team, made]) => { // one column per project: who is on it, then what is being built
        const c = project(id)?.color || '#9fb0ba', n = on.indexOf(id);
        return box(c, project(id)?.name || 'No project', team.length ? plural(team.length, 'agent') : 'no agent', [
          ...team.map((x) => line(c, x.tag, x.does + (x.helpers ? `, ${plural(x.helpers, 'helper')}` : ''), () => choose(x.id), chosen === x.id)),
          ...made.slice(0, 3).map((x) => line(c, x.pct == null ? 'Building' : `${x.pct} %`, x.title, () => n >= 0 && choose('site' + n), chosen === 'site' + n))]);
      }),
      box(bad.length || !a.length ? '#ff5a4a' : '#5fc24e', 'The base', bad.length ? 'under attack' : 'safe', [
        a.length ? null : line('var(--bad)', 'Agents', 'none at work'),
        bad.length ? line('var(--bad)', plural(bad.length, 'alert'), bad[0].title) : line('var(--good)', 'Threats', 'none'),
        line('#ffb52a', 'Journal', 'the expedition and the story', () => diary()),
        squad?.any ? line('#8fe6ff', 'Squad', { ready: 'ready, tap to send it out', out: `boards for ${squad.title}`, away: 'on an expedition, tap to call it back', back: 'back at the base' }[squad.state], squad.go) : null,
        parked().length ? line('#6d7c85', 'Garage', `${parked()[0].name}, ${parked()[0].when}`) : null].filter(Boolean))];
  }
  /** The true figures the story leans on. */
  function facts() {
    if (!fresh()) return null;
    const now = new Date(), top = builds()[0], a = alerts()[0];
    return { hour: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), late: now.getHours() < 5, days: Math.max(1, Math.round((now - new Date('2026-12-30T00:00')) / 864e5)), build: top && { title: short(top.title, 44), pct: top.pct }, alert: a && short(a.title, 44), touch: matchMedia('(pointer: coarse)').matches, agents: agents().map((y) => ({ ...y, name: short(y.name, 44) })) };
  }
  /** What the squad is out for: each thing being built, then the work of each agent. */
  function missions() {
    const one = (id, title, p) => ({ id, title, tag: short(title, 20), color: project(p)?.color || '#9fb0ba' });
    return [...builds().map((b) => one(`b:${b.project}:${b.title}`, b.title, b.project)), ...agents().map((a) => one('a:' + a.id, a.name, a.project))];
  }
  function resources() {
    const cpu = data.machine.cpu, ram = data.machine.ram, one = (drawing, value, t, title) => h('span', { class: 'r t-' + t, title }, art(drawing), h('b', {}, value));
    return [ram == null ? '' : one(GEM, `${100 - ram} %`, tone(ram, 75, 89), 'Crystals: the memory still free'), cpu == null ? '' : one(GAS, `${100 - cpu} %`, tone(cpu, 75, 89), 'Gas: the computing power still free'), one(DEPOT, `${data.agents.length}/12`, 'good', 'Supply: your agents at work')];
  }
  return {
    words: { agent: 'Agent', title: 'The base', closer: 'Closer', wider: 'Wider', follow: 'Follow the action by itself', operator: 'Operator', go: 'Open', alt: 'The base: your agents gather, build and defend', done: 'Done!', out: 'leaving on a mission', back: 'back from a mission', calm: 'base safe', raid: 'under attack', siege: 'base overrun', fallen: 'base destroyed', rebuild: 'rebuilding', wait: 'connecting…',
      guard: 'guard', shelf: 'BROUGHT BACK', loot: 'Brought back', empty: 'Nothing finished in the last hours. The next finished task lands here.', more: (n) => `Show ${n} more`, less: 'Show less' },
    ready: () => !!data, quest, act, diary, statues, agents, sites, threats, parked, missions, facts, names: STORY.names, poke: STORY.poke, loot, brought, line, quip, report, resources,
    idle: () => (fresh() ? !data.agents.length : null), // true: no agent at work · null: we do not know yet
  };
})();
