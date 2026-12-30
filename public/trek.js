'use strict';
// ------------------------------------------------------------ the expedition: a second screen under the base, where a squad walks for real work
// where they go = a video being made, or the work of an agent; the land is the one of its project, the bar on top is its true progress
// a nest = something being computed right now: its life bar is what is left to do · a swarm = the alerts · the golden gate = the films that wait for an opinion · a camp = nobody at work
// The words come from QUEST, the facts from WORLD.quest(), the pictures from art3d/trek.py. This file knows nothing of the data.
// One conversation at a time on the whole page, base and expedition together: who speaks takes the air.
const AIR = { by: '', at: 0, busy: (me) => !!AIR.by && AIR.by !== me && Date.now() - AIR.at < 1500, take(me) { AIR.by = me; AIR.at = Date.now(); }, free(me) { if (AIR.by === me) AIR.by = ''; } };
const TREK = (() => {
  const S = 50, SIN = Math.sin((42 * Math.PI) / 180), COS = Math.cos((42 * Math.PI) / 180), TILE = 2400, HIGH = 460, TOP = 84, ART = '?v=9';
  // sheets: file, columns, size on the ground, height of the middle. things: file, width, height, height of the middle (in units)
  const SHEET = { fl: ['flame', 5, 3.3, 0.95], m: ['marines', 6, 3.3, 0.95], doc: ['medic', 5, 3.3, 0.95], bb: ['titan', 6, 8, 2], z: ['bugs', 4, 3.6, 0.7], y: ['spitters', 4, 3.6, 0.95], b: ['beast', 5, 6.4, 1.2], g: ['knight', 6, 4.4, 1.3], s: ['strider', 5, 5.2, 1.2], ship: ['ships', 2, 6.6, 0.95],
    marshal: ['marshal', 4, 3.3, 0.95], queen: ['queen', 4, 4.2, 1.3], hood: ['hood', 4, 3.6, 1.15], brute: ['brute', 4, 4, 1.1] };
  const THING = { spire: ['spire', 7.4, 7.4, 1.4], gate: ['gate', 4.8, 5.6, 1.6], camp: ['camp', 9.4, 7.05, 0.9], statue: ['statue-1', 5.25, 7, 2.4] };
  const pace = () => (wide > 24 ? 3.3 : 2.3); // a wide screen shows more road: they walk faster
  const FIRST = ['fl', 'm', 'doc', 'bb', 'z', 'y'], SHADOW = { fl: 36, m: 36, doc: 36, bb: 84, z: 40, y: 40, b: 88, g: 40, s: 62 };
  const near = (n) => (Math.random() - 0.5) * 2 * n, pick = (l) => l[Math.floor(Math.random() * l.length)], far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const face = (dx, dy) => ((Math.round(-Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  const img = {}, get = (f) => { if (!img[f]) { img[f] = new Image(); img[f].onload = (e) => { e.target.whole = true; }; img[f].onerror = () => { delete img[f]; }; img[f].src = `/art/${f}.webp${ART}`; } return img[f]; }, ready = (f) => get(f).whole;
  let el, canvas, ctx, head, sub, on = false, visible = false, last = 0, drawn = 0, clock = 0, saved = 0;
  let X = 0, cam = -9, march = false, halt = Infinity, crew = [], people = [], foes = [], things = [], bits = [], shots = [], ship = null, target = null, said = null, shown = '', land = 0, veil = 0, goal = null, since = 0, plot = null, turn = 0, k = 0.5, wide = 20;

  // ---- what this device remembers of the road
  const memo = { km: 0, kills: 0, fell: 0, ep: 0, nests: {}, met: {}, log: [], at: 0 };
  try { Object.assign(memo, JSON.parse(localStorage.getItem('trek') || '{}')); } catch { /* private window */ }
  const save = () => { memo.at = Date.now(); saved = clock; try { localStorage.setItem('trek', JSON.stringify(memo)); } catch { /* private window */ } };
  const log = (text) => { if (text && memo.log[0]?.[1] !== text) memo.log = [[Date.now(), text], ...memo.log].slice(0, 30); save(); };
  if (memo.at) memo.km += Math.min(12, (Date.now() - memo.at) / 36e5) * 3100; // they went on walking while the page was closed

  // ---- who is there
  const MEN = [['fl', 'fl', 3.4, -0.3], ['kim', 'm', 1, 1.5], ['vas', 'm', 0.5, -1.6], ['doc', 'doc', -1.9, 0.1], ['bb', 'bb', -5, 0.5]];
  const muster = () => { crew = MEN.map(([who, kind, x, y]) => ({ who, kind, at: [x, y], x: X + x, y, dir: 0, walk: Math.random() * 4, wait: 0, kick: 0, busy: 0, hurt: 0 })); };
  const edge = () => cam + wide + 3, body = (who) => crew.find((m) => m.who === who) || people.find((p) => p.who === who);
  const npc = (who, kind, x, y, dir = 4) => { const p = { who, kind, x, y, dir, walk: Math.random() * 4, wait: 0, kick: 0, busy: 0, hurt: 0, npc: true }; people.push(p); return p; };
  const thing = (kind, x, y, more) => { const t = { kind, x, y, ...more }; things.push(t); return t; };
  const HP = { z: 5, y: 8, b: 64 }, FAST = { z: 5, y: 3.4, b: 2.4 }, foe = (kind, x = edge(), y = near(2.6)) => foes.push({ kind, x: x + near(1.5), y, hp: HP[kind], dir: 4, walk: Math.random() * 9, wait: Math.random(), bite: 0 });
  const burst = (x, y, c, n, v, z = 0.7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = v * (0.4 + Math.random() * 0.6); bits.push({ x, y, z, vx: Math.cos(a) * f, vy: Math.sin(a) * f, vz: Math.random() * v, t: 0.6, max: 0.6, c, r: 12 }); } };
  const puff = (x, y, z, c, r = 10) => bits.push({ x, y, z, vx: -0.3, vy: 0.1, vz: 1.1, t: 2.2, max: 2.2, c, r, puff: true });
  const boom = (x, y, size) => { burst(x, y, '#ff9a2c', 24, 4 + size, 1); burst(x, y, '#ffe08a', 12, 3 + size, 1.6); bits.push({ x, y, z: 1, vx: 0, vy: 0, vz: 0, t: 0.6, max: 0.6, c: '#ffb04a', r: 44 * size, flash: true }); for (let i = 0; i < 8; i++) puff(x + near(size * 0.6), y + near(size * 0.4), 0.6 + Math.random() * 2, '#2a221e', 18 + size * 5); };
  const rocket = (x, y) => { const c = pick(['#ff9a2c', '#5fd0ff', '#a8e02a', '#fff2c4']); burst(x, y, c, 22, 5, 5.5); };

  // ---- the moments: each one is a little script that runs beside the drawing. yield = the next picture, and gives the time gone by
  function* wait(s) { while ((s -= yield) > 0); }
  function* until(f, max = 25) { while (!f() && (max -= yield) > 0); }
  function* reach(x, max = 40) { halt = x; march = X < x; yield* until(() => X >= x, max); march = false; halt = Infinity; }
  /** Somebody speaks. patient: how long they wait for silence in the base; without silence, they keep it for themselves. */
  function* talk(lines, patient = 25) {
    if (!lines?.length) return false;
    let w = patient; while (AIR.busy('trek') && (w -= yield) > 0); if (AIR.busy('trek')) return false;
    for (const [who, text, hold = 0] of lines) { AIR.take('trek'); if (hold) yield* wait(hold); said = { who, text }; let t = 1.9 + text.length * 0.062; while (t > 0) { AIR.take('trek'); t -= yield; } said = null; }
    AIR.free('trek'); return true;
  }
  function* fight(max = 30) { let quietFor = 0; while (max > 0 && quietFor < 0.8) { const dt = yield; max -= dt; quietFor = foes.length || target?.hot ? 0 : quietFor + dt; } for (const f of foes) f.hp = 0; }
  function* swarm(f, story) {
    for (const s of ['y', 'b']) get(SHEET[s][0]);
    const more = Math.min(4, f.alerts), waves = [6 + more, 5 + more]; march = true;
    for (let i = 0; i < waves[0]; i++) foe(i % 4 === 3 ? 'y' : 'z', edge() + i * 0.9);
    yield* until(() => foes.some((x) => x.x - X < 11), 14); march = false; const shout = story ? null : QUEST.wave.swarm(f);
    yield* talk(shout, 0.5); for (let i = 0; i < waves[1]; i++) foe(i % 5 === 4 ? 'y' : 'z', edge() + i * 0.7); if (more > 1 || story) foe('b', edge() + 4, 0);
    yield* fight(); yield* wait(0.6); if (story) yield* talk(story);
  }
  function* nest(f, t) {
    const was = memo.nests[t.id], n = thing('spire', edge() + 3, 1.9, { name: t.name, life: 100 - (was ?? t.pct ?? 0), left: 100 - (t.pct ?? 0), bar: t.pct != null });
    march = true; halt = n.x - 7.4; yield* until(() => n.x - X < 15, 30); yield* talk(QUEST.nest.see(t), 1); yield* reach(n.x - 7.4); target = n; n.hot = true;
    for (let i = 0; i < 5; i++) foe('z', n.x - 1.5, near(2)); yield* wait(4); for (let i = 0; i < 3; i++) foe(i ? 'z' : 'y', n.x - 1, near(2)); yield* wait(3.5); n.hot = false; n.life = n.left; yield* fight(12); target = null;
    if (t.pct >= 100) { boom(n.x, n.y, 3.4); things = things.filter((x) => x !== n); memo.fell++; log(QUEST.words.log.fell(t)); yield* talk(QUEST.nest.done(t)); } else { log(QUEST.words.log.nest(t)); yield* talk(QUEST.nest.stay(t, was)); }
    memo.nests = Object.fromEntries([...Object.entries(memo.nests).filter(([id]) => id !== t.id), [t.id, t.pct ?? 0]].slice(-24)); save();
  }
  const golden = (n, x) => [...Array(n)].map((_, i) => npc(i ? 'gold' + i : 'gold', i === 2 ? 's' : 'g', x + (i % 2) * 1.6, [0.4, -1.7, 2.2][i], 4)), vanish = (l) => { for (const p of l) { burst(p.x, p.y, '#8fe6ff', 18, 3, 1); bits.push({ x: p.x, y: p.y, z: 1.2, vx: 0, vy: 0, vz: 0, t: 0.5, max: 0.5, c: '#8fe6ff', r: 60, flash: true }); } people = people.filter((p) => !l.includes(p)); };
  function* gold(f, story) {
    get('knight'); get('strider'); const l = golden(3, edge()); yield* reach(l[0].x - 6.4); yield* talk(story || QUEST.wave.gold());
    for (const p of l) p.duel = true; for (const m of crew) if (m.who !== 'doc') m.duel = l[m.who === 'bb' ? 2 : m.who === 'vas' ? 1 : 0]; yield* wait(5.5); for (const m of [...crew, ...l]) m.duel = null;
    yield* wait(0.5); if (!story) yield* talk(QUEST.wave.after()); vanish(l);
  }
  function* gate(f) {
    get('knight'); const g = thing('gate', edge() + 2, 1.9), l = golden(2, g.x - 1.4); yield* reach(g.x - 7); log(QUEST.words.log.gate(f)); yield* talk(QUEST.gate(f)); yield* wait(1.5); vanish(l);
  }
  function* camp(f, story) { // around the fire: as long as nobody works, or just a moment
    const c = thing('camp', edge() + 3, 1.1, { fire: true }), seat = { fl: [2.3, -1.5], kim: [-2.2, -1.2], vas: [0.9, -2.7], doc: [-1.1, -2.8], bb: [-6, -0.4] };
    yield* reach(c.x - 1); for (const m of crew) { m.to = [c.x + seat[m.who][0], c.y + seat[m.who][1]]; m.look = m.who === 'bb' ? 0 : face(c.x - m.to[0], c.y - 0.6 - m.to[1]); }
    yield* until(() => crew.every((m) => far(m, { x: m.to[0], y: m.to[1] }) < 0.1), 8); yield* wait(0.8); yield* talk(story || QUEST.camp(f));
    if (f.idle) { let t = 24; while (facts()?.idle) { t -= yield; if (t < 0) { t = 40; yield* talk(QUEST.camp(facts() || f), 3); } } } else yield* wait(story ? 1.5 : 4);
    for (const m of crew) m.to = m.look = null; X = c.x + 0.5;
  }
  function* ruin(f, story) { const t = thing('statue', edge() + 2, 2, { old: true }); yield* reach(t.x - 5.4); yield* talk(story); }
  function* meet(f, story, who) {
    get(SHEET[who][0]); get('ships'); const g = npc(who, who, edge() + 2, 0.2); yield* reach(g.x - 6); yield* talk(story);
    ship = { x: g.x + 16, y: 1.4, z: 9, dir: 4, to: [g.x + 4.2, 1.1, 0] }; yield* until(() => !ship.to, 9); g.to = [ship.x - 1.3, ship.y - 0.5]; yield* until(() => !g.to, 5); yield* talk(QUEST.pickup(who));
    people = people.filter((p) => p !== g); yield* wait(0.7); ship.to = [ship.x - 26, 3, 11]; memo.met[who] = Date.now(); log(QUEST.words.log.met(who)); BASE.welcome?.(who); yield* until(() => !ship.to, 9); ship = null;
  }
  function* arrival(title) { march = false; for (let i = 0; i < 9; i++) { rocket(X + near(8), 1 + near(2)); if (i === 1) log(QUEST.words.log.done(title)); yield* wait(0.45); } yield* talk(QUEST.arrived(title)); }
  function* cross(to) { veil = 0.001; yield* until(() => veil >= 1, 4); land = to; things = []; get('land-' + to); yield* until(() => ready('land-' + to), 6); veil = -1; log(QUEST.words.log.land(to)); }

  /** The facts, with the place they are going to: a film being made first, kept as long as it is; another one after a while. */
  function facts() {
    const f = WORLD.quest?.(); if (!f?.ready) return null;
    const g = f.goals.find((x) => x.key === goal?.key); if (g) goal = { ...g, from: goal.from };
    return { ...f, ...(goal || f.goals[0] || { title: '', pct: null }) };
  }
  const steer = (f, g) => { goal = g ? { ...g, from: Date.now() } : null; since = clock; return { ...f, ...(goal || { title: '', pct: null }) }; };
  const PLAN = ['road', 'fight', 'tale', 'nest', 'gate', 'road', 'swarm', 'nest', 'tale', 'gold', 'road', 'nest', 'camp'];
  function* life() {
    yield* until(() => facts() && FIRST.every((s) => ready(SHEET[s][0])), 60); let f = facts(), n = 0; if (!f) return;
    f = steer(f, f.goals[0]); land = goal?.land ?? 3; get('land-' + land); yield* until(() => ready('land-' + land), 20); march = true; yield* wait(1.2);
    for (;;) {
      f = facts(); if (!f) { yield; continue; }
      if (goal && !f.goals.some((g) => g.key === goal.key)) { const old = goal; if (f.over(old)) yield* arrival(old.title); f = steer(f, f.goals[0]); } // gone from the list: finished, or stopped
      else if (goal && clock - since > 260 && f.goals.length > 1) f = steer(f, f.goals.find((g) => g.land !== goal.land) || f.goals[(f.goals.findIndex((g) => g.key === goal.key) + 1) % f.goals.length]);
      else if (!goal && f.goals.length) f = steer(f, f.goals[0]);
      if (goal && goal.land !== land) yield* cross(goal.land);
      if (f.idle) { yield* camp(f); march = true; yield* wait(2); continue; }
      let what = PLAN[turn++ % PLAN.length]; const next = QUEST.episodes[memo.ep], story = what === 'tale' || !memo.ep ? next?.[2](f) : null;
      if (what === 'fight') what = f.nests.length && !f.alerts ? 'nest' : 'swarm';
      if (what === 'nest' && !f.nests.length) what = 'swarm'; if (what === 'gate' && !f.waiting) what = 'road'; march = true;
      if (story) { const [name, kind, , who] = next, go = { road: () => talk(story, 40), camp: () => camp(f, story), swarm: () => swarm(f, story), gold: () => gold(f, story), meet: () => meet(f, story, who), ruin: () => ruin(f, story) }[kind]; yield* go(); memo.ep++; log(`« ${name} »`); }
      else if (what === 'nest') yield* nest(f, f.nests[n++ % f.nests.length]); else if (what === 'swarm') yield* swarm(f); else if (what === 'gold') yield* gold(f); else if (what === 'gate') yield* gate(f); else if (what === 'camp') yield* camp(f);
      else yield* talk(pick(QUEST.road(f)), 8);
      foes = foes.filter((x) => x.hp > 0); target = null; march = true; yield* wait(3 + Math.random() * 4);
    }
  }

  // ---- time
  const RANGE = { fl: 5.4, m: 9.5, bb: 12 };
  function shoot(m, o, dt) { // o: a foe, a nest or a guardian
    const a = Math.atan2(o.y - m.y, o.x - m.x); m.dir = face(o.x - m.x, o.y - m.y); m.busy = 0.35; m.wait -= dt;
    if (m.kind === 'fl') { m.kick = 0.1; for (let i = 0; i < 2; i++) { const b = a + near(0.16), v = 9 + near(2); bits.push({ x: m.x + Math.cos(a) * 1.5, y: m.y + Math.sin(a) * 1.5, z: 1, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vz: 0.4, t: 0.5, max: 0.5, c: pick(['#ff9a2c', '#ff6a1c', '#ffe08a']), r: 26, fire: true }); } if (o.hp) o.hp -= dt * 9; return; }
    if (m.wait > 0) return;
    if (m.kind === 'bb') { m.wait = 1.1; m.kick = 0.16; shots.push({ a: { ...m, x: m.x + 1.4, z: 3.6 }, b: { x: o.x, y: o.y }, t: 0.14, big: true }); burst(o.x, o.y, '#ffb04a', 16, 4); for (const f of foes) if (far(f, o) < 1.8) f.hp -= 7; } else { m.wait = 0.17; m.kick = 0.08; shots.push({ a: m, b: { x: o.x + near(0.3), y: o.y + near(0.3) }, t: 0.1 }); if (o.hp) o.hp -= 0.55; else if (Math.random() < 0.4) burst(o.x + near(0.6), o.y, o.npc ? '#8fe6ff' : '#ffb04a', 3, 2, 1.4); }
  }
  function step(m, x, y, v, dt) { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy), go = Math.min(d, v * dt); if (d < 0.02) return true; m.x += (dx / d) * go; m.y += (dy / d) * go; m.walk += go; if (d > 0.12) m.dir = face(dx, dy); return false; }
  function tick(dt) {
    clock += dt; const r = plot ||= life(), end = r.started ? r.next(dt) : (r.started = true, r.next()); if (end.done) plot = null;
    if (march && X >= halt) march = false; // there, even in the middle of a sentence
    if (march) { X += pace() * dt; memo.km += pace() * dt * 1.1; if (clock - saved > 8) save(); }
    if (veil) { veil += dt * 0.9; if (veil > 1 && veil < 2) veil = 1; if (veil < 0 && veil > -0.05) veil = 0; }
    cam += (X - wide * (wide < 24 ? 0.42 : 0.33) - cam) * Math.min(1, dt * 2.5);
    for (const m of crew) {
      m.busy -= dt; m.kick = Math.max(0, m.kick - dt); m.hurt = Math.max(0, m.hurt - dt);
      const o = m.duel || (m.kind === 'doc' ? null : foes.reduce((b, f) => (far(m, f) < RANGE[m.kind] && (!b || far(m, f) < far(m, b)) ? f : b), null) || (target?.hot && target.x - m.x < RANGE[m.kind] + 3 ? target : null));
      if (o) { if (m.kind === 'fl' && far(m, o) > 4.6) step(m, o.x - 3.6, o.y * 0.6, 4, dt); shoot(m, o, dt); continue; }
      const [x, y] = m.to || [X + m.at[0], m.at[1]]; if (step(m, x, y, march ? pace() + 1.3 : 3, dt) || (!march && far(m, { x, y }) < 0.1)) m.dir = m.look ?? 0;
      if (m.kind === 'doc') { const h = crew.find((c) => c.hurt > 0); if (h) { m.busy = 0.3; m.dir = face(h.x - m.x, h.y - m.y); if (Math.random() < 0.3) bits.push({ x: h.x + near(0.6), y: h.y, z: 1, vx: 0, vy: 0, vz: 1.6, t: 0.7, max: 0.7, c: '#6df08a', r: 16, calm: true }); } }
    }
    for (const p of people) {
      p.kick = Math.max(0, p.kick - dt); if (p.to && step(p, ...p.to, 2.8, dt)) p.to = null;
      if (p.duel) { const o = crew.find((m) => m.who !== 'doc' && m.duel === p) || crew[0]; p.dir = 4; p.kick = 0.2; if (Math.random() < 0.3) burst(p.x - 0.9, p.y, pick(['#8fe6ff', '#ffffff']), 5, 3, 1.3); if (p.kind === 's' && (p.wait -= dt) < 0) { p.wait = 0.8; shots.push({ a: { ...p, z: 1.6 }, b: { x: o.x + 1, y: o.y }, t: 0.3, blue: true }); burst(o.x + 1, o.y, '#8fe6ff', 8, 3); } }
    }
    for (const f of foes) {
      f.wait -= dt; f.bite = Math.max(0, f.bite - dt); const m = crew.filter((c) => c.kind !== 'doc').reduce((b, c) => (!b || far(f, c) < far(f, b) ? c : b), null), near0 = f.kind === 'y' ? 5 : f.kind === 'b' ? 2.8 : 1.4; if (!m) break;
      if (far(f, m) > near0 + (m.kind === 'bb' ? 1 : 0)) step(f, m.x, m.y, FAST[f.kind], dt); else if (f.wait <= 0) { f.wait = 0.6 + Math.random() * 0.5; f.bite = 0.22; f.dir = face(m.x - f.x, m.y - f.y); m.hurt = 0.7; if (f.kind === 'y') shots.push({ a: { ...f }, b: { x: m.x, y: m.y }, t: 0.4, max: 0.4, spit: true }); else burst((f.x + m.x) / 2, (f.y + m.y) / 2, '#ffb04a', 3, 2, 1); }
      for (const o of foes) if (o !== f) { const d = far(f, o), w = f.kind === 'b' || o.kind === 'b' ? 2.2 : 1.3; if (d < w && d > 0.001) { f.x += ((f.x - o.x) / d) * (w - d) * 0.2; f.y += ((f.y - o.y) / d) * (w - d) * 0.2; } }
      if (f.hp <= 0) { memo.kills++; burst(f.x, f.y, '#a8e02a', f.kind === 'b' ? 40 : 14, f.kind === 'b' ? 5 : 3); things.push({ kind: 'stain', x: f.x, y: f.y, r: f.kind === 'b' ? 74 : 32 }); }
    }
    foes = foes.filter((f) => f.hp > 0);
    if (ship?.to) { const [x, y, z] = ship.to, d = Math.hypot(x - ship.x, y - ship.y, z - ship.z), go = Math.min(d, (2 + d * 1.1) * dt); if (d < 0.08) { ship.to = null; ship.z = z; } else { ship.x += ((x - ship.x) / d) * go; ship.y += ((y - ship.y) / d) * go; ship.z += ((z - ship.z) / d) * go; if (ship.z < 2 && Math.random() < 0.6) puff(ship.x + near(2), ship.y + near(1), 0.2, '#b98a62', 13); } }
    for (const t of things) { if (t.kind === 'spire' && t.life != null) t.life += (t.left - t.life) * Math.min(1, t.hot ? dt * 0.35 : 0); if (t.fire && Math.random() < 0.35) bits.push({ x: t.x + near(0.25), y: t.y - 0.6, z: 0.35, vx: near(0.3), vy: 0, vz: 1.8, t: 0.6, max: 0.6, c: pick(['#ff9a2c', '#ff6a1c', '#ffe08a']), r: 24, fire: true }); }
    things = things.filter((t) => t.x > cam - 9).slice(-60); people = people.filter((p) => p.x > cam - 9);
    for (const s of shots) s.t -= dt; shots = shots.filter((s) => s.t > 0);
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (!b.puff && !b.flash && !b.fire && !b.calm) b.vz -= 7 * dt; } bits = bits.filter((b) => b.t > 0).slice(-320);
  }

  // ---- drawing
  const px = (x, y, z = 0) => [(x - cam) * S, 340 - TOP - (y * SIN + z * COS) * S], glows = {};
  function glow(x, y, z, color, r, a) {
    if (a <= 0 || r <= 0) return;
    glows[color] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(0.18, color); f.addColorStop(1, color + '00'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return c; })();
    const [u, v] = px(x, y, z); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glows[color], u - r, v - r, 2 * r, 2 * r); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function sprite(kind, col, u) { const [file, cols, size, z] = SHEET[kind]; if (!ready(file)) return; const n = img[file].naturalWidth / cols, [x, y] = px(u.x, u.y, z + (u.z || 0)), w = size * S; ctx.drawImage(img[file], (col % cols) * n, u.dir * n, n, n, x - w / 2, y - w / 2, w, w); }
  const shade = (x, y, r, a = 0.45) => { const [u, v] = px(x, y); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(u + r * 0.2, v + 3, r, r * 0.42, 0, 0, 7); ctx.fill(); };
  function one(o) {
    if (THING[o.kind]) { // a big thing
      const [file, w, tall, z] = THING[o.kind]; if (!ready(file)) return; const [x, y] = px(o.x, o.y, z); shade(o.x, o.y, w * 14, 0.4); ctx.save(); ctx.translate(x, y);
      if (o.old) { ctx.rotate(-0.1); ctx.filter = 'brightness(.62) saturate(.6)'; } ctx.drawImage(img[file], (-w * S) / 2, (-tall * S) / 2, w * S, tall * S); ctx.restore();
      if (o.kind === 'spire') glow(o.x, o.y, 3.4, '#a8e02a', 60, 0.3 + 0.2 * Math.sin(clock * 3)); if (o.kind === 'gate') glow(o.x, o.y, 2.2, '#5fd0ff', 90, 0.45 + 0.2 * Math.sin(clock * 2)); if (o.fire) glow(o.x, o.y - 0.5, 0.6, '#ff9a2c', 150 + 12 * Math.sin(clock * 11), 0.5); return;
    }
    if (o.kind === 'stain') return;
    shade(o.x, o.y, SHADOW[o.kind] || 38); const walk = Math.floor(o.walk * (o.kind === 'bb' ? 1.1 : o.kind === 'b' ? 1.6 : 2.3)) % 4, cols = SHEET[o.kind][1];
    if (o.hp) return sprite(o.kind, o.bite > 0 && cols > 4 ? 4 : o.kind === 'y' ? walk % 3 : walk, o);
    if (o.hurt > 0.45) glow(o.x, o.y, 1, '#ff4a2c', 44, 0.35);
    sprite(o.kind, cols === 4 ? walk : cols === 5 ? (o.busy > 0 || o.kick > 0 ? 4 : walk) : o.busy > 0 || o.kick > 0 ? 4 + +(o.npc ? Math.floor(clock * 6) % 2 : o.kick > 0) : walk, o);
    if (o.kick > 0 && !o.npc && o.kind !== 'fl') { const a = (-o.dir * Math.PI) / 4, r = o.kind === 'bb' ? 2.6 : 1.35; glow(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, o.kind === 'bb' ? 3.5 : 1.05, '#ffd24a', o.kind === 'bb' ? 80 : 32, 0.95); }
  }
  const dark = () => { const d = new Date(), t = window.BASE_HOUR ?? d.getHours() + d.getMinutes() / 60; return t >= 21.5 || t < 6 ? 1 : t >= 18.5 ? (t - 18.5) / 3 : t < 8 ? (8 - t) / 2 : 0; };
  const DUST = ['#8a6a35', '#5c6a3a', '#1c3440', '#7a3a1c'];
  function draw() {
    const w = canvas.clientWidth, high = canvas.clientHeight, ratio = Math.min(2, devicePixelRatio || 1, 2000 / (w || 1)); if (!w) return;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(high * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(high * ratio); }
    k = high / HIGH; const was = wide; wide = w / k / S; if (Math.abs(was - wide) > 1) cam = X - wide * (wide < 24 ? 0.42 : 0.33);
    ctx.setTransform(k * ratio, 0, 0, k * ratio, 0, 0); ctx.fillStyle = DUST[land]; ctx.fillRect(0, 0, w / k, HIGH);
    if (ready('land-' + land)) for (let i = Math.floor((cam * S) / TILE); i * TILE < cam * S + w / k; i++) ctx.drawImage(img['land-' + land], Math.round(i * TILE - cam * S), -TOP, TILE + 1, 680);
    for (const t of things) if (t.kind === 'stain') { const [x, y] = px(t.x, t.y); ctx.fillStyle = '#4d5a1488'; ctx.beginPath(); ctx.ellipse(x, y, t.r, t.r * 0.45, 0, 0, 7); ctx.fill(); }
    const night = dark(); if (night > 0) { ctx.fillStyle = `rgba(5,14,40,${0.44 * night})`; ctx.fillRect(0, 0, w / k, HIGH); }
    for (const o of [...things, ...crew, ...people, ...foes].sort((a, b) => b.y - a.y)) one(o);
    if (night > 0) for (const m of crew) glow(m.x + 1.6, m.y, 0.3, '#ffe0a0', m.kind === 'bb' ? 130 : 70, 0.22 * night);
    if (ship) { const [x, y] = px(ship.x, ship.y); ctx.fillStyle = '#0000004d'; ctx.beginPath(); ctx.ellipse(x + ship.z * 6, y + ship.z * 3, Math.max(40, 110 - ship.z * 6), 44, 0, 0, 7); ctx.fill(); sprite('ship', ship.z > 0.3 ? 1 : 0, ship); if (ship.z > 0.3) glow(ship.x, ship.y - 0.2, ship.z, '#ff9a2c', 60 + 10 * Math.sin(clock * 23), 0.5); }
    for (const s of shots) {
      const [x1, y1] = px(s.a.x, s.a.y, s.a.z || 1), [x2, y2] = px(s.b.x, s.b.y, 0.8);
      if (s.spit) { const t = 1 - s.t / s.max; glow(s.a.x + (s.b.x - s.a.x) * t, s.a.y + (s.b.y - s.a.y) * t, 1.2 + Math.sin(t * 3.14) * 1.4, '#a8e02a', 26, 1); continue; }
      ctx.strokeStyle = s.blue ? '#8fe6ff' : s.big ? '#ffd9a0' : '#ffe06a'; ctx.lineWidth = s.big || s.blue ? 7 : 3; ctx.globalAlpha = 0.85; ctx.setLineDash(s.big || s.blue ? [] : [22, 26]); ctx.lineDashOffset = Math.random() * 40; ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * 0.12, y1 + (y2 - y1) * 0.12); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (const b of bits) { const [x, y] = px(b.x, b.y, b.z), a = b.t / b.max; if (b.puff) { ctx.globalAlpha = a * 0.34; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, y, b.r + (1 - a) * 30, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } else glow(b.x, b.y, b.z, b.c, b.fire ? b.r * (1.7 - a) : b.flash ? b.r * (1.6 - a * 0.6) : b.r, b.fire ? a * 0.75 : a); }
    // words, small: the name and the life of a nest, who is who, who speaks
    const f = 11 / k, small = w < 560, font = (n, b = 700) => { ctx.font = `${b} ${n}px "Roboto Condensed","DejaVu Sans Condensed",sans-serif`; }; ctx.textAlign = 'center';
    for (const t of things) if (t.kind === 'spire' && t.name) { font(f); let name = t.name; while (ctx.measureText(name).width > 190 / k && name.length > 8) name = name.slice(0, -2).trimEnd() + '…'; const n = Math.max(70 / k, ctx.measureText(name).width + f), x = Math.min(w / k - n / 2 - 4, px(t.x, 0)[0]), y = Math.max(small ? 34 / k : 6 / k, px(t.x, t.y, 5.1)[1] - f * 1.6); ctx.fillStyle = '#070b0ed9'; ctx.fillRect(x - n / 2, y, n, f * (t.bar ? 2.1 : 1.5)); ctx.fillStyle = '#dff3a8'; ctx.fillText(name, x, y + f * 1.08); if (t.bar) { ctx.fillStyle = '#2b3416'; ctx.fillRect(x - n / 2 + f * 0.4, y + f * 1.45, n - f * 0.8, f * 0.32); ctx.fillStyle = '#a8e02a'; ctx.fillRect(x - n / 2 + f * 0.4, y + f * 1.45, ((n - f * 0.8) * Math.max(0, t.life)) / 100, f * 0.32); } }
    const tall = (o) => ({ bb: 5.2, queen: 3.2, hood: 2.9, g: 3, s: 2.8 })[o.kind] || 2.5;
    if (!small) { font(f * 0.92, 600); for (const m of [...crew, ...people.filter((p) => QUEST.names[p.who] && p.who !== 'gold')]) { const [x, y] = m.kind === 'bb' ? px(m.x, m.y - 1.5) : px(m.x, m.y, tall(m)); ctx.fillStyle = '#000a'; ctx.fillText(QUEST.names[m.who], x + 1.5, y + 1.5); ctx.fillStyle = said?.who === m.who ? '#ffd9a0' : '#e6eef2b0'; ctx.fillText(QUEST.names[m.who], x, y); } }
    const o = said && body(said.who); if (o) { const [x, y0] = px(o.x, o.y, tall(o)), y = Math.max(f * 1.6, y0 - f * (small ? 0.4 : 1.5)); ctx.fillStyle = '#f2f7fa'; ctx.beginPath(); ctx.ellipse(x, y - f * 0.5, f * 1.15, f * 0.72, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - f * 0.4, y); ctx.lineTo(x, y + f * 0.6); ctx.lineTo(x + f * 0.4, y); ctx.fill(); ctx.fillStyle = '#0e171c'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (i - 1) * f * 0.55, y - f * 0.5 - Math.max(0, Math.sin(clock * 9 - i)) * f * 0.2, f * 0.17, 0, 7); ctx.fill(); } }
    if (veil) { ctx.globalAlpha = Math.min(1, Math.abs(veil)); ctx.fillStyle = DUST[land]; ctx.fillRect(0, 0, w / k, HIGH); ctx.globalAlpha = 1; }
    write();
  }
  /** The two lines of text around the picture: where they go, and what is said. Touched only when they change. */
  function write() {
    const f = goal || {}, now = JSON.stringify([f.title, f.pct, said, memo.ep, facts()?.idle]); if (now === shown) return; shown = now; const idle = facts()?.idle;
    head.children[1].textContent = QUEST.words.to({ ...f, idle: idle || !f.title }) + (f.pct == null || idle ? '' : `, ${f.pct} %`); head.children[2].style.setProperty('--pct', `${idle ? 0 : f.pct ?? 0}%`); head.children[2].hidden = f.pct == null || !!idle; el.style.setProperty('--c', f.color || '#ff9a2c');
    sub.classList.toggle('on', !!said); if (said) { sub.children[0].textContent = QUEST.names[said.who.replace(/\d$/, '')] || ''; sub.children[1].textContent = said.text; sub.dataset.who = said.who === 'fl' ? 'fl' : body(said.who)?.npc ? 'npc' : ''; }
  }
  function loop(now) {
    if (!canvas.isConnected || quiet()) { on = false; last = 0; return; }
    requestAnimationFrame(loop); if (document.hidden || !visible) { last = now; return; } if (now - drawn < 45) return;
    const dt = Math.min(0.12, (now - (last || now)) / 1000); last = drawn = now; tick(dt); draw();
  }
  const wake = () => { if (!on && el?.isConnected && !quiet()) { on = true; requestAnimationFrame(loop); } };
  function view() {
    if (el) return el;
    canvas = h('canvas', { 'aria-hidden': 'true' }); ctx = canvas.getContext('2d'); head = h('span', { class: 'to' }, h('b', {}, QUEST.words.trek), h('span', {}), h('i', {})); sub = h('span', { class: 'sub', 'aria-live': 'off' }, h('b', {}), h('span', {}));
    el = h('button', { class: 'trek', onclick: () => WORLD.diary?.() }, canvas, head, sub); muster(); for (const s of FIRST) get(SHEET[s][0]); for (const t of ['spire', 'camp']) get(t);
    new IntersectionObserver((r) => { visible = r.at(-1).isIntersecting; }).observe(canvas); return el;
  }
  return { view, wake, memo, met: () => memo.met, again() { memo.ep = 0; turn = 0; save(); }, at(n, ep) { turn = n; if (ep != null) memo.ep = ep; plot = null; goal = null; },
    run(s, dt = 0.05) { for (let t = 0; t < s - 1e-6; t += dt) tick(dt); draw(); return this.now(); }, // for the tests
    now: () => ({ x: +X.toFixed(1), land, goal: goal?.title, ep: memo.ep, foes: foes.length, people: people.map((p) => p.who), things: things.filter((t) => t.kind !== 'stain').map((t) => t.kind), said, turn, march }) };
})();
