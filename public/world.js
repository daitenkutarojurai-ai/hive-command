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
      return { id: a.id, soul: QUEST.soul(a.name), tag: count[a.project] > 1 ? `${base} ${n}` : base, color: p?.color || '', job: JOBS[a.job]?.[1] || 'door', site: on.indexOf(p), helpers: a.helpers, project: a.project, name: a.name, what: a.what ? short(a.what, 44) : '', does: (JOBS[a.job]?.[0] || 'works') + (a.what ? ` (${short(a.what, 70)})` : ''), min: a.min };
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
  /** The journal of the expedition. */
  function diary() {
    const m = TREK.memo, f = quest(), n = m.ep, stat = (v, t) => h('div', {}, h('b', {}, v), h('span', {}, t)), box = h('dialog', { class: 'sheet', 'aria-label': 'Journal of the expedition' }), shut = () => box.close();
    box.append(h('h2', {}, 'Journal of the expedition'), h('p', { class: 'dim' }, 'Ember, Kit, Vasco, Doc and Tiny walk towards what is really being built. A nest is a build: its life goes down as the build goes up.'),
      h('div', { class: 'miles' }, stat(QUEST.words.km(m.km), 'walked'), stat(m.kills.toLocaleString('en'), 'creatures beaten'), stat(m.fell, 'nests destroyed'), stat(`${Math.min(n, QUEST.episodes.length)} / ${QUEST.episodes.length}`, 'episodes')),
      ...m.log.slice(0, 8).map(([at, t]) => h('p', { class: 'step' }, h('small', {}, new Date(at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })), ' ', t)),
      ...QUEST.episodes.map(([title, , say], i) => (i >= n ? h('p', { class: 'dim' }, `${i + 1}. …`) : h('details', { open: i === n - 1 }, h('summary', {}, `${i + 1}. ${title}`), (say({ ...f, ...(f.goals[0] || { title: '…' }) }) || []).map(([w, text]) => h('p', {}, h('b', {}, QUEST.names[w]), ' ', text))))),
      h('p', { class: 'two' }, n >= QUEST.episodes.length ? h('button', { onclick: () => { TREK.again(); shut(); } }, 'Start again') : null, h('button', { onclick: shut }, 'Close')));
    box.addEventListener('close', () => box.remove()); box.addEventListener('click', (e) => e.target === box && shut()); document.body.append(box); box.showModal();
  }
  const speech = (a) => `${a.tag}${a.project ? ', for ' + project(a.project).name : ''}: “${a.name}”. It ${a.does}${a.helpers ? `, with ${plural(a.helpers, 'helper')}` : ''}${a.min ? `, for ${a.min} min` : ''}.`;
  function about(id) {
    const a = agents().find((x) => x.id === id);
    if (a) return `${speech(a)} They say that ${a.soul.first} ${a.soul.is}.`;
    if (id.startsWith('guest:')) return QUEST.about({ key: id.slice(6) });
    if (id.startsWith('statue:')) { const x = statues().find((y) => 'statue:' + y.id === id); return x && QUEST.statue.about(x, statues().slice(1)); }
    if (id.startsWith('pad:')) { const t = parked().find((g) => 'pad:' + g.key === id); return t && `${t.name}. Waiting in the garage: ${t.when}.`; }
    const s = sites()[+id.slice(4)], team = agents().filter((x) => x.project === s?.key), b = builds().filter((x) => x.project === s?.key);
    return s && `${project(s.key).name}. ${b.length ? b.map((x) => `“${x.title}” is ${x.pct == null ? 'being built' : `at ${x.pct} %`}`).join(', ') + '. ' : 'Nothing is being built. '}${team.length ? `${plural(team.length, 'agent')} on site.` : 'Nobody on site.'}`;
  }
  /** What the operator tells about everything else: each project in turn, the cards that wait, the next goals, this computer. Only true facts. Each visit starts with another one. */
  const first = Math.floor(Math.random() * 97);
  function around() {
    const team = [], goals = [], asks = [], all = [], cards = data.cards || [], m = data.machine;
    for (const p of data.projects) {
      const a = data.agents.filter((x) => x.project === p.id), b = data.builds.filter((x) => x.project === p.id), c = cards.filter((x) => x.project === p.id), top = b.filter((x) => x.pct != null).sort((x, y) => y.pct - x.pct)[0], long = [...a].sort((x, y) => y.min - x.min)[0];
      team.push([`${p.name}: ${a.length ? `${plural(a.length, 'agent')}, the longest on “${short(long.name, 50)}”${long.min ? ` for ${long.min} min` : ''}` : 'nobody at work right now'}.`, null, 'n:team:' + p.id]);
      if (top) goals.push([`${p.name}: “${short(top.title, 50)}” is at ${top.pct} %.${top.goals?.length ? ` Goals: ${top.goals.slice(0, 3).join(', ')}.` : ''}`, null, 'n:goal:' + p.id]);
      if (c.length) asks.push([`${p.name} waits for you: ${short(c[0].title, 70)}${/[.?!]$/.test(c[0].title) ? '' : '.'}`, null, 'n:ask:' + p.id]);
    }
    if (cards.length) all.push([`${plural(cards.length, 'order')} waiting for you, commander.`, null, 'n:orders']);
    if (m.cpu != null) all.push([`The power plant runs at ${m.cpu} %${m.ram != null ? `, and ${100 - m.ram} % of the memory is free` : ''}.`, null, 'n:machine']);
    const helpers = data.agents.reduce((t, a) => t + (a.helpers || 0), 0);
    if (helpers) all.push([`${plural(helpers, 'helper')} in the field with your agents.`, null, 'n:helpers']);
    if (data.garage?.length) { const g = data.garage[first % data.garage.length]; all.push([`In the garage: ${g.name}, ${g.when}.`, null, 'n:garage']); }
    const mix = [], heaps = [asks, all, goals, team].filter((l) => l.length); // one of each kind in turn
    for (let i = 0; heaps.some((l) => l[i]); i++) for (const l of heaps) if (l[i]) mix.push(l[i]);
    const cut = mix.length ? first % mix.length : 0;
    return [...mix.slice(cut), ...mix.slice(0, cut)];
  }
  /** Two sentences about the base, then one about the rest, and so on until everything is told. */
  function woven(base, rest) {
    const out = [], a = [...base], b = [...rest];
    while (a.length || b.length) out.push(...a.splice(0, 2), ...b.splice(0, a.length ? 1 : 2));
    return out;
  }
  function lines(phase, chosen) {
    if (chosen) { const t = about(chosen); if (t) return [[t, null, chosen]]; }
    if (!fresh()) return [['Looking for your agents. One moment.', null]];
    if (phase === 'siege') return [['Red alert. No agent is working: the swarm is taking the base!', null], ['Defences are falling. Give an agent some work to save us.', null]];
    if (phase === 'fallen') return [['The base has fallen: no agent is working.', null], ['Start an agent and I will have the base rebuilt.', null]];
    if (phase === 'rebuild') return [['An agent is back. We are retaking the base!', null]];
    const out = [], a = agents(), b = builds(), bad = alerts(), teams = [...new Set(a.map((x) => x.project))];
    if (bad.length) out.push([`${plural(bad.length, 'alert')}: the swarm attacks from the south. First one: ${bad[0].title}.`, null, 'alert']);
    if (threats().big) out.push([`This computer is at ${data.machine.cpu} %. A giant is coming.`, null, 'big']);
    out.push([a.length ? `${plural(a.length, 'agent')} at work: ${teams.map((p) => `${a.filter((x) => x.project === p).length} on ${project(p)?.name || 'something else'}`).join(', ')}.` : 'No agent at work any more. The swarm is getting closer…', null, 'team']);
    for (const x of a) out.push([speech(x), null, x.id]);
    if (b.length) out.push([`${plural(b.length, 'building site')}: ${b.slice(0, 3).map((x) => x.title + (x.pct == null ? '' : ` at ${x.pct} %`)).join(', ')}.`, null, 'builds']);
    if (parked().length) out.push([`${plural(parked().length, 'machine')} in the garage. ${parked()[0].name}: ${parked()[0].when}.`, null, 'garage']);
    return woven(out, around());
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
        line('#c9d6de', 'Story', STORY.mark(), () => { STORY.next(); BASE.tale(); }),
        line('#ffb52a', QUEST.words.trek, QUEST.words.mark(TREK.memo.ep), () => diary()),
        squad?.any ? line('#8fe6ff', 'Squad', { ready: 'ready, tap to send it out', out: `boards for ${squad.title}`, away: 'on an expedition, tap to call it back', back: 'back at the base' }[squad.state], squad.go) : null,
        parked().length ? line('#6d7c85', 'Garage', `${parked()[0].name}, ${parked()[0].when}`) : null].filter(Boolean))];
  }
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  /** The true figures the story leans on. */
  function facts() {
    if (!fresh()) return null;
    const now = new Date(), top = builds()[0], a = alerts()[0];
    return { hour: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), late: now.getHours() < 5, days: Math.max(1, Math.round((now - new Date('2026-12-30T00:00')) / 864e5)), build: top && { title: short(top.title, 44), pct: top.pct }, alert: a && short(a.title, 44), touch: matchMedia('(pointer: coarse)').matches, agents: agents().map((y) => ({ ...y, name: short(y.name, 44) })) };
  }
  /** What the squads leave for: each thing being built, then the work of each agent. Said when they leave, when they come back, and when it is over. */
  function missions() {
    const one = (id, title, p, out, back, said, over) => { const t = `“${short(title, 34)}”`; return { id, title, tag: short(title, 20), color: project(p)?.color || '#9fb0ba', out, back, over,
      go: [[['lead', `We leave for ${t}!`], ['guard', 'Come back in one piece.'], ['pilot', 'All aboard, taking off.']], [['lead', 'Move out, squad!'], ['guard', 'Where to?'], ['lead', `${t}. Commander’s orders.`]], [['lead', 'Our ride is here!'], ['pilot', `Next stop, ${t}.`], ['guard', 'Bring me back a rock.']]],
      home: [[['lead', said], ['guard', 'Good work.']], [['lead', said], ['guard', 'And my rock?']]], done: [[['lead', `${t} is finished!`], ['guard', 'The commander will be pleased.']]] }; };
    const to = (id) => (project(id) ? `, for ${project(id).name}` : '');
    return [
      ...builds().map((b) => one(`b:${b.project}:${b.title}`, b.title, b.project, `The squad boards for “${short(b.title, 60)}”${to(b.project)}.`, `The squad is back. “${short(b.title, 60)}” ${b.pct == null ? 'is still being built' : `is at ${b.pct} %`}.`, b.pct == null ? 'Still building over there.' : `${b.pct} %, and moving on.`, `The squad is back: “${short(b.title, 60)}” is no longer being built.`)),
      ...agents().map((a) => one('a:' + a.id, a.name, a.project, `The squad boards to help ${a.tag}: “${short(a.name, 60)}”.`, `The squad is back. ${a.tag} is still at work: “${short(a.name, 60)}”.`, `${a.tag} is holding on.`, `The squad is back: ${a.tag} has finished.`))];
  }
  /** Small talk on the base: short exchanges, by kind. What is said about the work is true; the rest is only soldiers' humour. Who speaks: see cast() in base.js. */
  function chats({ phase, foes, night, guests: here = [], statues: stone = [] }) {
    const g = 'guard', g2 = 'guard2', bug = 'bug', bug2 = 'bug2';
    if (phase === 'siege') return [[[[bug, 'Skreee!']], [[bug, 'Nobody at work?'], [bug2, 'Then we help ourselves.']]], [[[g, 'There are too many!'], [g2, 'Hold the line!']], [[g, 'We need an agent. Now!']]]];
    if (phase === 'fallen') return [[[[bug, 'Quiet here.'], [bug2, 'Too quiet.']], [[bug, 'Nobody is working.'], [bug2, 'This is our home now.']], [[bug, 'Did you eat the antenna?'], [bug2, 'Only a bite.']], [[bug, 'What if they come back?'], [bug2, 'Skrrr…']]]];
    if (phase === 'rebuild') return [[[[g, 'The base is ours again!']]]];
    const a = agents(), wait = parked(), cpu = fresh() ? data.machine.cpu : null, orders = (data?.cards || []).length, out = [];
    a.forEach((x, i) => {
      const mate = a.length > 1 ? a[(i + 1) % a.length].id : g, w = x.what, own = [];
      if (x.job === 'gem') own.push([[x.id, w ? `Reading: ${w}` : 'Digging in the archives.'], [mate, pickOne(['And?', 'Found it?', 'Bring me a crystal.'])]]);
      if (x.job === 'gas') own.push([[x.id, w ? `Running: ${w}` : 'Command sent.'], [mate, pickOne(['Step back, just in case.', 'Does it work?', 'Copy that.'])]]);
      if (x.job === 'site') own.push([[x.id, w ? `Writing: ${w}` : 'Laying the foundations.'], [mate, pickOne(['Wear your helmet.', 'Where are the plans?', 'Straight walls, please.'])]]);
      if (x.job === 'door') own.push([[x.id, 'Thinking…'], [mate, pickOne(['Shh, genius at work.', 'Take your time.', 'I can see the smoke.'])]]);
      if (x.helpers) own.push([[x.id, `I have ${plural(x.helpers, 'helper')} with me.`], [g, 'And I have one radio.']]);
      if (x.min >= 45) own.push([[x.id, `${x.min} minutes on this one.`], [mate, 'A break?'], [x.id, 'After this crystal.']]);
      if (project(x.project)) own.push([[mate, 'Who do you work for?'], [x.id, `${project(x.project).name}.`]]);
      out.push(own, own.slice(0, 1)); // what they really do comes back most often
      const boss = project(x.project)?.name, ram = data.machine.ram, toil = [[[x.id, `My mission: ${short(x.name, 42)}.`], [mate, pickOne(['And mine?', 'Good luck.', 'Copy that.'])]]];
      if (x.job === 'gem' || x.job === 'gas') toil.push([[x.id, 'My back…'], [mate, 'Bend your knees.']], [[x.id, 'How many trips so far?'], [mate, 'I stopped counting.']], [[x.id, 'Do we get paid, by the way?'], [mate, 'In crystals.']]);
      if (x.job === 'gem') toil.push([[x.id, 'One more crystal for the base.'], [mate, 'Put it over there.']], [[x.id, 'So shiny.'], [mate, 'Hands off, it is the commander’s.']], ...(boss ? [[[x.id, `This crystal is for ${boss}.`], [mate, 'Express delivery.']]] : []), ...(ram != null ? [[[x.id, `${100 - ram} % of the crystals left.`], [mate, ram >= 80 ? 'Dig slower.' : 'Plenty.']]] : []));
      if (x.job === 'gas') toil.push([[x.id, 'This gas smells of eggs.'], [mate, 'That is you.']], [[x.id, 'One more can.'], [mate, 'Do not shake it!']], [[x.id, 'Who left the valve open?'], [mate, 'Not me.']], ...(boss ? [[[x.id, `A can for ${boss}.`], [mate, 'Sign here.']]] : []), ...(cpu != null ? [[[x.id, `${100 - cpu} % of the gas left.`], [mate, cpu >= 85 ? 'Easy on the tap!' : 'We have room.']]] : []));
      if (x.job === 'site') toil.push([[x.id, 'Pass me the big wrench.'], [mate, 'You already have mine.']], [[x.id, 'Who drew this plan?'], [mate, 'The commander.'], [x.id, 'It is beautiful.']]);
      if (foes) toil.push([[x.id, 'They are shooting over there!'], [mate, 'Head down and keep working.']], [[x.id, 'I am no soldier.'], [g, 'Stay behind us.']]);
      out.push(toil, toil);
    });
    out.push(...QUEST.talk(a, foes), ...stone.map((x) => QUEST.statue.chat(x))); // each agent in character, then the guest
    const c = { agent: a.length ? { ...pickOne(a) } : null, best: quest().best, foes }; if (c.agent) c.agent.name = short(c.agent.name, 42);
    for (const x of here) { const l = QUEST.guest(x.key, c); out.push(l, l, l); }
    const made = builds().filter((b) => b.pct != null).slice(0, 3).map((b) => [[g, `How is “${short(b.title, 34)}” going?`], [a.find((y) => y.project === b.project)?.id || g2, b.pct >= 90 ? `${b.pct} %. Almost there.` : `${b.pct} %. ${b.pct < 40 ? 'Pouring the concrete.' : 'Going up.'}`]]);
    if (made.length) out.push(made);
    if (wait.length) out.push(wait.slice(0, 3).map((t) => [['pad:' + t.key, `My next trip: ${t.when}.`], [g, pickOne(['Engine off until then.', 'Be on time.', 'Noted.'])]]));
    out.push([
      [[g, 'See anything?'], [g2, 'Nothing. More nothing.']], [[g, 'What are we guarding?'], [g2, 'Code.'], [g, 'A treasure, then.']], [[g, 'All quiet.'], [g2, 'Never say that.']], [[g, 'Is the lady down there talking to us?'], [g2, 'That is the operator. Stand straight.']],
      ...(night ? [[[g, 'Nice night.'], [g2, 'Too quiet.']], [[g, 'Is the commander asleep?'], [g2, 'The base never is.']]] : [[[g, 'It is hot in this armour.'], [g2, 'Think of snow.']]])]);
    if (orders) out.push([[[g, `${plural(orders, 'order')} waiting for the commander.`], [g2, 'Shh. They are watching.']]]);
    if (cpu != null) out.push([[[g, 'The power plant?'], [g2, cpu >= 90 ? `${cpu} %. I smell smoke.` : cpu >= 75 ? `${cpu} %. Getting hot.` : `${cpu} %. Easy.`]]]);
    if (foes) { const b = alerts()[0]; out.push(...Array(3).fill([[[g, 'Contact, south!'], [g2, 'Fire at will!']], [[bug, 'Skrrr!'], [g, 'What did it say?'], [g2, 'Nothing polite.']], [['tank', 'Tank in position.'], [g, 'At last.']], ...(b ? [[[g, `It is the alert “${short(b.title, 40)}”.`], [g2, 'That one again?']]] : [])])); }
    return out;
  }
  function resources() {
    const cpu = data.machine.cpu, ram = data.machine.ram, one = (drawing, value, t, title) => h('span', { class: 'r t-' + t, title }, art(drawing), h('b', {}, value));
    return [ram == null ? '' : one(GEM, `${100 - ram} %`, tone(ram, 75, 89), 'Crystals: the memory still free'), cpu == null ? '' : one(GAS, `${100 - cpu} %`, tone(cpu, 75, 89), 'Gas: the computing power still free'), one(DEPOT, `${data.agents.length}/12`, 'good', 'Supply: your agents at work')];
  }
  return {
    words: { agent: 'Agent', title: 'The base', closer: 'Closer', wider: 'Wider', follow: 'Follow the action by itself', operator: 'Operator', go: 'Next message', alt: 'The base: your agents gather, build and defend', done: 'Done!', out: 'leaving on a mission', back: 'back from a mission', calm: 'base safe', raid: 'under attack', siege: 'base overrun', fallen: 'base destroyed', rebuild: 'rebuilding', wait: 'connecting…' },
    ready: () => !!data, quest, act, diary, statues, agents, sites, threats, parked, missions, facts, names: STORY.names, tale: STORY.tale, told: STORY.told, felt: STORY.felt, flight: STORY.flight, poke: STORY.poke, lines, chats, report, resources,
    idle: () => (fresh() ? !data.agents.length : null), // true: no agent at work · null: we do not know yet
  };
})();
