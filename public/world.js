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
      return { id: a.id, tag: count[a.project] > 1 ? `${base} ${n}` : base, color: p?.color || '', job: JOBS[a.job]?.[1] || 'door', site: on.indexOf(p), helpers: a.helpers, project: a.project, name: a.name, does: (JOBS[a.job]?.[0] || 'works') + (a.what ? ` (${short(a.what)})` : ''), min: a.min };
    });
  }
  const builds = () => (fresh() ? data.builds : []), alerts = () => (data?.cards || []).filter((c) => c.kind === 'alert');
  const threats = () => ({ small: Math.min(6, alerts().length * 2), spit: Math.min(2, alerts().length), big: fresh() && data.machine.cpu >= 90 });
  const parked = () => (data?.garage || []).slice(0, 6).map((g) => ({ ...g, key: `${g.name} ${g.when}` }));
  const sites = () => onPlots().map((p) => { const all = builds().filter((x) => x.project === p.id).sort((x, y) => (y.pct ?? -1) - (x.pct ?? -1)), b = all[0], n = agents().filter((a) => a.project === p.id).length; return { key: p.id, tag: p.name.toUpperCase().slice(0, 18), color: p.color, title: b?.title || '', titles: all.map((x) => x.title), pct: b?.pct ?? null, more: Math.max(0, all.length - 1), busy: n > 0, team: n ? plural(n, 'agent') : '' }; });
  const speech = (a) => `${a.tag}${a.project ? ', for ' + project(a.project).name : ''}: “${a.name}”. It ${a.does}${a.helpers ? `, with ${plural(a.helpers, 'helper')}` : ''}${a.min ? `, for ${a.min} min` : ''}.`;
  function about(id) {
    const a = agents().find((x) => x.id === id);
    if (a) return speech(a);
    if (id.startsWith('pad:')) { const t = parked().find((g) => 'pad:' + g.key === id); return t && `${t.name}. Waiting in the garage: ${t.when}.`; }
    const s = sites()[+id.slice(4)], team = agents().filter((x) => x.project === s?.key), b = builds().filter((x) => x.project === s?.key);
    return s && `${project(s.key).name}. ${b.length ? b.map((x) => `“${x.title}” is ${x.pct == null ? 'being built' : `at ${x.pct} %`}`).join(', ') + '. ' : 'Nothing is being built. '}${team.length ? `${plural(team.length, 'agent')} on site.` : 'Nobody on site.'}`;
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
    return out;
  }
  function report(phase, chosen, choose) {
    const a = agents(), bad = alerts(), line = (c, title, text, f, on) => h('button', { class: 'ln' + (on ? ' on' : ''), style: `--c:${c}`, onclick: f || (() => {}) }, h('b', {}, title), h('span', {}, text));
    if (!fresh()) return [line('#6d7c85', 'Link', 'connecting…')];
    const on = sites().map((s) => s.key), ids = [...on, ...data.projects.map((p) => p.id).filter((id) => !on.includes(id)), ''], groups = ids.map((id) => [id, a.filter((x) => (project(x.project) ? x.project : '') === id), builds().filter((x) => (project(x.project) ? x.project : '') === id)]).filter(([, team, made]) => team.length || made.length);
    return [
      a.length ? null : line('var(--bad)', 'Agents', 'none at work'),
      ...groups.flatMap(([id, team, made]) => { // one block per project: who is on it, then what is being built
        const c = project(id)?.color || '#9fb0ba', n = on.indexOf(id);
        return [h('p', { class: 'of', style: `--c:${c}` }, h('b', {}, project(id)?.name || 'No project'), team.length ? plural(team.length, 'agent') : 'nobody on site'),
          ...team.map((x) => line(c, x.tag, x.does + (x.helpers ? `, ${plural(x.helpers, 'helper')}` : ''), () => choose(x.id), chosen === x.id)),
          ...made.slice(0, 3).map((x) => line(c, x.pct == null ? 'Building' : `${x.pct} %`, x.title, () => n >= 0 && choose('site' + n), chosen === 'site' + n))];
      }),
      bad.length ? line('var(--bad)', plural(bad.length, 'alert'), bad[0].title) : line('var(--good)', 'Threats', 'none')].filter(Boolean);
  }
  function resources() {
    const cpu = data.machine.cpu, ram = data.machine.ram, one = (drawing, value, t, title) => h('span', { class: 'r t-' + t, title }, art(drawing), h('b', {}, value));
    return [ram == null ? '' : one(GEM, `${100 - ram} %`, tone(ram, 75, 89), 'Crystals: the memory still free'), cpu == null ? '' : one(GAS, `${100 - cpu} %`, tone(cpu, 75, 89), 'Gas: the computing power still free'), one(DEPOT, `${data.agents.length}/12`, 'good', 'Supply: your agents at work')];
  }
  return {
    words: { title: 'Live base', operator: 'Operator', go: 'Next message', alt: 'The base: your agents gather, build and defend', done: 'Done!', calm: 'base safe', raid: 'under attack', siege: 'base overrun', fallen: 'base destroyed', rebuild: 'rebuilding', wait: 'connecting…' },
    ready: () => !!data, agents, sites, threats, parked, lines, report, resources,
    idle: () => (fresh() ? !data.agents.length : null), // true: no agent at work · null: we do not know yet
  };
})();
