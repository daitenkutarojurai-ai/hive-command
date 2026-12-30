'use strict';
// ------------------------------------------------------------ the expedition: a second screen beside the base, where a squad walks for real work
// they leave from the base in a dropship (base.js): this screen takes over when the ship is gone, from the landing to the way back
// where they go = a video being made, or the work of an agent; the land is the one of its project, the bar on top is its true progress
// a nest = something being computed right now: its life bar is what is left to do · a swarm = the alerts · the golden gate = the films that wait for an opinion · a camp = nobody at work
// a worker met on the road = an agent really at work · an old statue = a film that was really seen a lot
// The words come from QUEST, the facts from WORLD.quest(), the pictures from art3d/trek.py. This file knows nothing of the data.
// One conversation at a time on the whole page, base and expedition together: who speaks takes the air.
const AIR = { by: '', at: 0, busy: (me) => !!AIR.by && AIR.by !== me && Date.now() - AIR.at < 1500, take(me) { AIR.by = me; AIR.at = Date.now(); }, free(me) { if (AIR.by === me) AIR.by = ''; } };
/** The faces of everybody who speaks: one picture, six by six (art3d/faces.sh). */
const FACE = { all: 'op fl kim vas doc bb marshal queen hood brute gold bug mother ship robot tank m0 m1 m2 m3 m4 m5 m6 m7 a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 a10 a11'.split(' '), put(el, key) { const i = Math.max(0, FACE.all.indexOf(key)); el.style.backgroundPosition = `${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%`; } };
/** The radio: one panel for everybody who speaks and is not the operator, at the base or on the road: a big face, a name, the words; the last ones said stay under them. The operator keeps her own corner, always (base.js: COMMS.her). */
const COMMS = (() => {
  let el, by = '', last = null, past = [];
  return {
    her: null, busy: () => !!by,
    say(from, { face, name, text, color }) {
      if (last) past = [last, ...past].slice(0, 7); last = { name, text, color }; by = from; if (!el) return;
      const [mug, who, words, before] = el.children; el.classList.add('on'); el.classList.remove('new'); void el.offsetWidth; el.classList.add('new'); el.style.setProperty('--w', color || '#6fb3dc'); FACE.put(mug, face); who.replaceChildren(h('b', {}, name), h('small', {}, QUEST.words.air[from]));
      words.textContent = text; before.replaceChildren(...past.map((x) => h('p', { style: `--w:${x.color || '#6fb3dc'}` }, h('b', {}, x.name), ' ', x.text)));
    },
    end(from) { if (by !== from) return; by = ''; el?.classList.remove('on'); if (el) el.children[1].lastChild.textContent = QUEST.words.air.off; },
    view() { if (!el) { el = h('div', { class: 'comms', 'aria-live': 'off' }, h('i', { class: 'face' }), h('div', { class: 'id' }, h('b', {}, QUEST.words.air.none), h('small', {}, QUEST.words.air.off)), h('p', { class: 'words' }), h('div', { class: 'past' })); FACE.put(el.firstChild, 'm7'); } return el; },
  };
})();
const TREK = (() => {
  const S = 50, SIN = Math.sin((42 * Math.PI) / 180), COS = Math.cos((42 * Math.PI) / 180), LAP = 48, DEEP = 1360, ART = '?v=13', PACE = 2.5;
  // sheets: file, columns, size on the ground, height of the middle. things: file, width, height, height of the middle (in units)
  const SHEET = { fl: ['flame', 5, 3.3, 0.95], m: ['marines', 6, 3.3, 0.95], doc: ['medic', 5, 3.3, 0.95], bb: ['titan', 6, 8, 2], z: ['bugs', 4, 3.6, 0.7], y: ['spitters', 4, 3.6, 0.95], b: ['beast', 5, 6.4, 1.2], g: ['knight', 6, 4.4, 1.3], s: ['strider', 5, 5.2, 1.2], ship: ['ships', 2, 6.6, 0.95], w: ['workers', 14, 3.3, 0.95],
    marshal: ['marshal', 4, 3.3, 0.95], queen: ['queen', 4, 4.2, 1.3], hood: ['hood', 4, 3.6, 1.15], brute: ['brute', 4, 4, 1.1] };
  const THING = { spire: ['spire', 7.4, 7.4, 1.4], gate: ['gate', 4.8, 5.6, 1.6], camp: ['camp', 9.4, 7.05, 0.9], statue: ['hero-1', 5.4, 6.75, 1.82] };
  const FIRST = ['fl', 'm', 'doc', 'bb', 'z', 'y'], SHADOW = { fl: 36, m: 36, doc: 36, bb: 84, z: 40, y: 40, b: 88, g: 40, s: 62 };
  const near = (n) => (Math.random() - 0.5) * 2 * n, pick = (l) => l[Math.floor(Math.random() * l.length)], far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const face = (dx, dy) => ((Math.round(-Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  const img = {}, get = (f) => { if (!img[f]) { img[f] = new Image(); img[f].onload = (e) => { e.target.whole = true; }; img[f].onerror = () => { delete img[f]; }; img[f].src = `/art/${f}.webp${ART}`; } return img[f]; }, ready = (f) => get(f).whole;

  // ---- the road of each land: the same points as in art3d/trek.py, one turn every 48 units, then it starts again. RIVER: where the bridge is
  const ROADS = [
    [[-24, -3], [-19, 3.5], [-13, 6.5], [-7, 3.5], [-3, -3.5], [2.5, -6.8], [8, -3.5], [11.5, 3], [16, 6.2], [20.5, 2.5]],
    [[-24, 3], [-19, 6.6], [-13.5, 3], [-10, -3.2], [-4.5, -6.6], [1, -3.2], [4.5, 2.8], [9.5, 6.6], [14.5, 2.4], [17.5, -1.8], [20.8, -1]],
    [[-24, -6], [-18.5, -3], [-15, 3.2], [-10, 6.6], [-4.5, 3.6], [-1, -2.6], [4, -6.6], [9.5, -3.6], [12.5, 2.4], [16.5, 4.8], [20.5, -0.5]],
    [[-24, 0], [-20, -5], [-15, -6.6], [-10, -2.5], [-6.5, 3.4], [-1, 6.8], [4.5, 3.4], [8, -3], [13, -6.4], [18, -2.6], [21, 1.8]]], RIVER = [[-5, 0.2], [2.9, 0.2], [11, -0.6], [-8.4, 0.3]], SHINE = ['#ff8a2c', '#9bd62a', '#35b6ff', '#a8e02a'];
  const maps = [], stream = (k, y) => RIVER[k][0] + 1.4 * Math.sin(0.24 * (y - RIVER[k][1]));
  function map(k) {
    if (maps[k]) return maps[k];
    const p = ROADS[k], n = p.length, at = (i) => [p[((i % n) + n) % n][0] + LAP * Math.floor(i / n), p[((i % n) + n) % n][1]], r = []; let long = 0;
    for (let i = 0; i <= n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < (i === n ? 1 : 24); j++) { const t = j / 24, q = [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)); if (r.length) long += Math.hypot(q[0] - r.at(-1)[0], q[1] - r.at(-1)[1]); r.push([...q, long]); } }
    const m = r.length - 1, spots = []; // the clearings: above the tops and the hollows of the road, when there is room. Same rule in trek.py
    for (let i = 0; i < m; i++) { const [x, y, s] = r[i], a = y - r[(i - 1 + m) % m][1], b = r[i + 1][1] - y; if (a * b <= 0 && Math.min(...r.flatMap(([u, v]) => [-LAP, 0, LAP].map((d) => Math.hypot(u + d - x, v - y - 3.7)))) > 3.3) spots.push({ s, x, y: y + 3.7 }); }
    return maps[k] = { r, long, spots };
  }
  /** The road at a distance s from its start: where, and which way it goes. */
  function at(s) {
    const { r, long } = map(land), lap = Math.floor(s / long), d = s - lap * long; let a = 0, b = r.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r[m][2] <= d) a = m; else b = m; }
    const t = (d - r[a][2]) / (r[b][2] - r[a][2] || 1), dx = r[b][0] - r[a][0], dy = r[b][1] - r[a][1], l = Math.hypot(dx, dy) || 1; return { x: r[a][0] + dx * t + lap * LAP, y: r[a][1] + dy * t, u: dx / l, v: dy / l };
  }
  const side = (s, w) => { const p = at(s); return [p.x - p.v * w, p.y + p.u * w]; }; // w: how far on the left of the road
  /** The next clearing, at least that far. */
  function clearing(least = 7) { const { spots, long } = map(land); for (let lap = Math.floor(X / long); ; lap++) for (const c of spots) if (c.s + lap * long >= X + least) return { s: c.s + lap * long, x: c.x + lap * LAP, y: c.y }; }

  let el, canvas, ctx, head, asked, spoke = null, on = false, visible = false, last = 0, drawn = 0, clock = 0, saved = 0;
  let land = 0, X = 4, cx = -20, cy = 0, slow = 1, march = false, halt = Infinity, crew = [], people = [], foes = [], things = [], bits = [], shots = [], ship = null, target = null, said = null, shown = '', veil = 0, goal = null, since = 0, plot = null, turn = 0, k = 0.5, vw = 800, vh = 700, front = 0, gaze = null, choice = null, lastAsk = -60, storm = 0, sky = 0;
  let away = false, order = null, live = false, tune = 0, chase = false; // away: from the order of the base until the ship has them back · live: this screen follows them · tune: the picture comes in

  // ---- what this device remembers of the road
  const memo = { km: 0, kills: 0, fell: 0, ep: 0, nests: {}, met: {}, log: [], at: 0, asked: [], shards: 0, pet: false };
  try { Object.assign(memo, JSON.parse(localStorage.getItem('trek') || '{}')); } catch { /* private window */ }
  const save = () => { memo.at = Date.now(); saved = clock; try { localStorage.setItem('trek', JSON.stringify(memo)); } catch { /* private window */ } };
  const log = (text) => { if (text && memo.log[0]?.[1] !== text) memo.log = [[Date.now(), text], ...memo.log].slice(0, 30); save(); };
  if (memo.at) memo.km += Math.min(12, (Date.now() - memo.at) / 36e5) * 3100; // they went on walking while the page was closed

  // ---- who is there. MEN: who, sheet, how far before the middle of the squad, how far on its left. RING: the same when they fight, turned towards the enemy
  const MEN = [['fl', 'fl', 2.4, 0.2], ['kim', 'm', 0.7, 0.95], ['vas', 'm', 0.1, -1], ['doc', 'doc', -1.6, 0.2], ['bb', 'bb', -4.2, 0]], RING = { fl: [2.1, 0.3], kim: [0.7, 1.7], vas: [0.6, -1.7], doc: [-1.2, 0.5], bb: [-1.9, -1.4] };
  const man = (who, x, y) => { const [, kind, a, b] = MEN.find((m) => m[0] === who), [u, v] = x == null ? side(X + a, b) : [x, y]; crew.push({ who, kind, at: [a, b], x: u, y: v, dir: 0, walk: Math.random() * 4, wait: 0, kick: 0, busy: 0, hurt: 0 }); }, muster = () => { crew = []; for (const m of MEN) man(m[0]); const c = at(X); cx = c.x; cy = c.y; };
  const body = (who) => crew.find((m) => m.who === who) || people.find((p) => p.who === who);
  const npc = (who, kind, x, y, dir = 4, more) => { const p = { who, kind, x, y, dir, walk: Math.random() * 4, wait: 0, kick: 0, busy: 0, hurt: 0, npc: true, ...more }; people.push(p); return p; };
  const thing = (kind, x, y, more) => { const t = { kind, x, y, ...more }; things.push(t); return t; };
  const HP = { z: 5, y: 8, b: 64 }, FAST = { z: 5, y: 3.4, b: 2.4 };
  /** Somebody of the swarm, just out of the picture. a: from which side, as an angle; without it, from where the road goes. */
  const foe = (kind, a, more = 0) => { const c = at(X), t = a ?? Math.atan2(c.v, c.u) + near(0.7); foes.push({ kind, x: c.x + Math.cos(t) * (vw / S / 2 + 1.6 + more) + near(1), y: clamp(c.y + Math.sin(t) * ((vh / S / 2 + 1.4 + more) / SIN) + near(1), -19, 19), hp: HP[kind], dir: 4, walk: Math.random() * 9, wait: Math.random(), bite: 0 }); };
  const nestling = (kind, n) => foes.push({ kind, x: n.x + near(1.6), y: n.y - 1.4, hp: HP[kind], dir: 2, walk: Math.random() * 9, wait: Math.random(), bite: 0 });
  const burst = (x, y, c, n, v, z = 0.7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = v * (0.4 + Math.random() * 0.6); bits.push({ x, y, z, vx: Math.cos(a) * f, vy: Math.sin(a) * f, vz: Math.random() * v, t: 0.6, max: 0.6, c, r: 12 }); } };
  const puff = (x, y, z, c, r = 10) => bits.push({ x, y, z, vx: -0.3, vy: 0.1, vz: 1.1, t: 2.2, max: 2.2, c, r, puff: true });
  const boom = (x, y, size) => { burst(x, y, '#ff9a2c', 24, 4 + size, 1); burst(x, y, '#ffe08a', 12, 3 + size, 1.6); bits.push({ x, y, z: 1, vx: 0, vy: 0, vz: 0, t: 0.6, max: 0.6, c: '#ffb04a', r: 44 * size, flash: true }); for (let i = 0; i < 8; i++) puff(x + near(size * 0.6), y + near(size * 0.4), 0.6 + Math.random() * 2, '#2a221e', 18 + size * 5); };
  const rocket = (x, y) => { const c = pick(['#ff9a2c', '#5fd0ff', '#a8e02a', '#fff2c4']); burst(x, y, c, 22, 5, 5.5); };

  // ---- the moments: each one is a little script that runs beside the drawing. yield = the next picture, and gives the time gone by
  function* wait(s) { while ((s -= yield) > 0); }
  function* until(f, max = 25) { while (!f() && (max -= yield) > 0); }
  function* reach(s, max = 60) { halt = s; march = X < s; yield* until(() => X >= s, max); march = false; halt = Infinity; }
  /** Somebody speaks. patient: how long they wait for silence in the base; without silence, they keep it for themselves. */
  function* talk(lines, patient = 25) {
    if (!lines?.length) return false;
    let w = patient; while (AIR.busy('trek') && (w -= yield) > 0); if (AIR.busy('trek')) return false;
    for (const [who, text, hold = 0] of lines) { AIR.take('trek'); if (hold) yield* wait(hold); said = { who, text }; let t = 1.9 + text.length * 0.062; while (t > 0) { AIR.take('trek'); t -= yield; } said = null; }
    AIR.free('trek'); return true;
  }
  /** They ask for orders: two buttons under the question. Without an answer, they decide (null). undefined: they could not ask. Not more than once a minute. */
  function* ask(o) {
    if (!o || !visible || clock - lastAsk < 45) return;
    let w = 8; while (AIR.busy('trek') && (w -= yield) > 0); if (AIR.busy('trek')) return;
    lastAsk = clock; said = { who: o.ask[0], text: o.ask[1] }; choice = { list: o.list, left: 15, max: 15, got: null };
    while (choice.got == null && choice.left > 0) { AIR.take('trek'); choice.left -= yield; } const got = choice.got; choice = said = null; AIR.free('trek');
    yield* talk(got == null ? o.none : o[got], got == null ? 2 : 9); return got;
  }
  /** A question on the road, and what the answer brings (QUEST.dilemmas). Each one comes once before any comes back. */
  function* dilemma(f) {
    const all = (QUEST.dilemmas || []).filter((d) => !d.if || d.if(f)); if (!all.length) return false;
    let left = all.filter((d) => !memo.asked.includes(d.id)); if (!left.length) { memo.asked = memo.asked.slice(-1); left = all.filter((d) => !memo.asked.includes(d.id)); }
    const d = pick(left), [who, text] = d.ask, sheet = { gold: 'g', queen: 'queen', marshal: 'marshal' }[who]; let guest = null;
    if (sheet) { get(SHEET[sheet][0]); const s = X + 11, [x, y] = side(s, 0.2), p = at(s); guest = npc(who, sheet, x, y, face(-p.u, -p.v)); yield* reach(s - 4.2); gaze = guest; } else { march = false; yield* wait(0.4); }
    const got = yield* ask({ ...d, ask: [who, typeof text === 'function' ? text(f) : text] });
    if (got !== undefined) {
      memo.asked = [...memo.asked, d.id]; if (got) log(QUEST.words.log.order(d.kept[got])); else save();
      const next = d.does[got || 'none'];
      if (next === 'shard') yield* shard(); else if (next === 'party') { const c = at(X); for (let i = 0; i < 8; i++) { rocket(c.x + near(6), c.y + near(4)); yield* wait(0.4); } } else if (next === 'pet') { memo.pet = true; save(); } else if (next === 'storm') { storm = 34; march = true; yield* wait(4); }
      if (guest) { gaze = null; vanish([guest]); guest = null; }
      if (next === 'swarm') yield* swarm(f); else if (next === 'camp') yield* camp(f);
    }
    if (guest) { gaze = null; vanish([guest]); }
    return got !== undefined;
  }
  /** A piece of the lamp of the thirteenth lighthouse. Twelve make it whole, then they start again. */
  function* shard() {
    const c = at(X + 1.2); memo.shards = (memo.shards % 12) + 1; const n = memo.shards; burst(c.x, c.y, '#ffe9a8', 30, 3, 1); bits.push({ x: c.x, y: c.y, z: 1.2, vx: 0, vy: 0, vz: 0.5, t: 1.6, max: 1.6, c: '#ffd27a', r: 80, flash: true }); log(QUEST.words.log.shard(n));
    if (n >= 12) for (let i = 0; i < 12; i++) { rocket(c.x + near(7), c.y + near(4)); yield* wait(0.35); } yield* talk(QUEST.shard(n), 9);
  }
  function* fight(max = 30) { let quietFor = 0; while (max > 0 && quietFor < 0.8) { const dt = yield; max -= dt; quietFor = foes.length || target?.hot ? 0 : quietFor + dt; } for (const f of foes) f.hp = 0; }
  function* swarm(f, story) {
    for (const s of ['y', 'b']) get(SHEET[s][0]);
    const more = Math.min(4, f.alerts), c = at(X + 3), way = Math.atan2(c.v, c.u), from = pick([[null], [way + 1.2, way - 1.2], [way, way + Math.PI], [0, 1.57, 3.14, 4.71]]), rush = (n, spit) => { for (let i = 0; i < n; i++) foe(i % spit === spit - 1 ? 'y' : 'z', from[0] == null ? undefined : from[i % from.length] + near(0.35), Math.floor(i / from.length) * 0.8); }; // ahead, from both sides, before and behind, or from everywhere
    march = true; rush(6 + more, 4); const near0 = () => foes.some((x) => far(x, at(X)) < 7); yield* until(near0, 9); march = false;
    yield* talk(story ? null : QUEST.wave.swarm(f), 0.5); rush(5 + more, 5); if (more > 1 || story) foe('b', from[0] ?? undefined, 3);
    yield* fight(); yield* wait(0.6); if (story) yield* talk(story);
  }
  function* nest(f, t) {
    const was = memo.nests[t.id], c = clearing(9), n = thing('spire', c.x, c.y, { name: t.name, life: 100 - (was ?? t.pct ?? 0), left: 100 - (t.pct ?? 0), bar: t.pct != null });
    march = true; halt = c.s - 6; yield* until(() => X >= c.s - 7, 40); yield* reach(c.s - 6.2); const got = yield* ask(QUEST.orders.nest(t)); if (got === undefined) yield* talk(QUEST.nest.see(t), 1);
    if (got === 'b') { slow = 0.42; yield* reach(c.s + 1.5); if (Math.random() < 0.55) { yield* talk(QUEST.orders.caught(), 5); slow = 1; } else { yield* reach(c.s + 8); slow = 1; return yield* talk(QUEST.orders.unseen(), 12); } }
    slow = 1; gaze = n; yield* reach(c.s - 0.4); target = n; n.hot = true;
    for (let i = 0; i < 5; i++) nestling('z', n); yield* wait(4); for (let i = 0; i < 3; i++) nestling(i ? 'z' : 'y', n); if (Math.random() < 0.5) { yield* wait(1.5); foe('z', 3.5); foe('z', 5.9); foe('z', 4.7); } yield* wait(3); n.hot = false; n.life = n.left; yield* fight(12); target = null;
    if (t.pct >= 100) { boom(n.x, n.y, 3.4); things = things.filter((x) => x !== n); memo.fell++; log(QUEST.words.log.fell(t)); yield* talk(QUEST.nest.done(t)); } else { log(QUEST.words.log.nest(t)); yield* talk(QUEST.nest.stay(t, was)); }
    gaze = null; memo.nests = Object.fromEntries([...Object.entries(memo.nests).filter(([id]) => id !== t.id), [t.id, t.pct ?? 0]].slice(-24)); save();
  }
  const golden = (n, s) => [...Array(n)].map((_, i) => { const [x, y] = side(s + (i % 2) * 1.5, [0.2, -1.9, 1.9][i]), p = at(s); return npc(i ? 'gold' + i : 'gold', i === 2 ? 's' : 'g', x, y, face(-p.u, -p.v)); }), vanish = (l) => { for (const p of l) { burst(p.x, p.y, '#8fe6ff', 18, 3, 1); bits.push({ x: p.x, y: p.y, z: 1.2, vx: 0, vy: 0, vz: 0, t: 0.5, max: 0.5, c: '#8fe6ff', r: 60, flash: true }); } people = people.filter((p) => !l.includes(p)); };
  function* gold(f, story) {
    get('knight'); get('strider'); const s = X + 12, l = golden(3, s); yield* reach(s - 6.6); yield* talk(story || QUEST.wave.gold());
    for (const p of l) p.duel = true; for (const m of crew) if (m.who !== 'doc') m.duel = l[m.who === 'bb' ? 2 : m.who === 'vas' ? 1 : 0]; yield* wait(5.5); for (const m of [...crew, ...l]) m.duel = null;
    yield* wait(0.5); if (!story) yield* talk(QUEST.wave.after()); vanish(l);
  }
  function* gate(f) {
    get('knight'); const c = clearing(8), g = thing('gate', c.x, c.y), l = golden(2, c.s + 1.6); yield* reach(c.s - 4.6); gaze = g; log(QUEST.words.log.gate(f)); const got = yield* ask(QUEST.orders.gate(f)); if (got === 'a') WORLD.act?.('review'); if (got === undefined) yield* talk(QUEST.gate(f)); yield* wait(1.5); gaze = null; vanish(l);
  }
  function* camp(f, story) { // around the fire: as long as nobody works, or just a moment
    const c = clearing(6), t = thing('camp', c.x, c.y - 0.5, { fire: true }), seat = { fl: [1.7, -1.7], kim: [-1.9, -0.9], vas: [0.3, -2.4], doc: [-1.2, -2.3], bb: [-4.6, -2.4] };
    yield* reach(c.s); gaze = t; for (const m of crew) { m.to = [t.x + seat[m.who][0], t.y + seat[m.who][1]]; m.look = m.who === 'bb' ? 0 : face(t.x - m.to[0], t.y - 0.6 - m.to[1]); }
    yield* until(() => crew.every((m) => far(m, { x: m.to[0], y: m.to[1] }) < 0.1), 8); yield* wait(0.8); yield* talk(story || QUEST.camp(f));
    if (f.idle) { let s = 24; while (facts()?.idle) { s -= yield; if (s < 0) { s = 40; yield* talk(QUEST.camp(facts() || f), 3); } } } else yield* wait(story ? 1.5 : 4);
    for (const m of crew) m.to = m.look = null; gaze = null;
  }
  function* ruin(f, story, more) { const c = clearing(6), t = thing('statue', c.x, c.y - 0.4, { old: true, ...more }); yield* reach(c.s - 1.6); gaze = t; for (const m of crew) m.look = face(t.x - m.x, t.y - m.y); yield* talk(story); yield* wait(0.6); gaze = null; for (const m of crew) m.look = null; }
  /** An agent who is really at work, met on the road with its load. */
  function* porter(f) {
    const w = pick(f.workers); get('workers'); const s0 = X + 13; let s = s0; const [x, y] = side(s, 1.1), p = npc('w', 'w', x, y, 4, { name: w.first, face: w.face, color: w.color }); march = true;
    while (s - X > 4.6) { s -= 1.7 * (yield); const [a, b] = side(s, 1.1); step(p, a, b, 2.4, 0.05); } march = false; p.dir = face(at(X).x - p.x, at(X).y - p.y); yield* talk(QUEST.porter(w), 4); march = true; let t = 9; while ((t -= yield) > 0) { s -= 0.09; const [a, b] = side(s, 1.7); step(p, a, b, 2.4, 0.05); } people = people.filter((q) => q !== p);
  }
  function* meet(f, story, who) {
    get(SHEET[who][0]); get('ships'); const c = clearing(8), g = npc(who, who, c.x - 0.4, c.y - 1.6); yield* reach(c.s - 2.6); gaze = g; g.dir = face(at(X).x - g.x, at(X).y - g.y); yield* talk(story);
    ship = { x: c.x + 12, y: c.y + 3, z: 9, dir: 4, to: [c.x + 1.2, c.y + 1, 0] }; yield* until(() => !ship.to, 9); g.to = [ship.x - 1, ship.y - 1]; yield* until(() => !g.to, 5); yield* talk(QUEST.pickup(who));
    people = people.filter((p) => p !== g); yield* wait(0.7); ship.to = [ship.x - 22, ship.y + 4, 11]; memo.met[who] = Date.now(); log(QUEST.words.log.met(who)); BASE.welcome?.(who); gaze = null; yield* until(() => !ship.to, 9); ship = null;
  }
  function* arrival(title) { march = false; const c = at(X); for (let i = 0; i < 9; i++) { rocket(c.x + near(6), c.y + near(4)); if (i === 1) log(QUEST.words.log.done(title)); yield* wait(0.45); } yield* talk(QUEST.arrived(title)); }
  const HOOK = 4.3; // the walker is too tall for the cabin: it hangs under the ship
  /** The ship comes from the base, puts the walker down, lands, and everybody gets out. */
  function* arrive() {
    const a = at(X), b = at(X + 4.6); chase = true; ship = { x: a.x - 23, y: a.y + 2, z: 8.8, dir: 0, load: true, to: [a.x - 4, a.y, 7.6] }; cx = ship.x; cy = ship.y; yield* until(() => !ship.to, 14); ship.to = [a.x, a.y, HOOK]; yield* until(() => !ship.to, 8);
    ship.load = false; man('bb', a.x, a.y); for (let i = 0; i < 8; i++) puff(a.x + near(1.4), a.y + near(0.8), 0.2, '#b98a62', 13); X += 10; ship.to = [b.x, b.y, 5]; yield* until(() => !ship.to, 6); ship.to = [b.x, b.y, 0]; yield* until(() => !ship.to, 6); chase = false;
    for (const who of ['fl', 'kim', 'vas', 'doc']) { man(who, ship.x + 0.6, ship.y - 1.3); yield* wait(0.55); } yield* wait(0.7); ship.to = [ship.x - 24, ship.y + 5, 12]; yield* talk(QUEST.landed(goal?.title), 4); yield* until(() => !ship.to, 9); ship = null;
  }
  /** The way back: the ship lands ahead of them, takes everybody, and leaves towards the base. */
  function* embark() {
    march = false; gaze = null; for (const m of crew) m.to = m.look = m.duel = null; yield* talk(QUEST.embark(goal?.title), 4); const b = at(X + 5.2), t = body('bb'); ship = { x: b.x + 23, y: b.y + 3, z: 8.8, dir: 4, to: [b.x, b.y, 0] }; yield* until(() => !ship.to, 12);
    for (const m of crew) if (m !== t) m.to = [ship.x - 0.6, ship.y - 1.2]; let w = 9; while (crew.length > 1 && (w -= yield) > 0) crew = crew.filter((m) => m === t || far(m, { x: m.to[0], y: m.to[1] }) > 0.15);
    crew = [t]; ship.to = [t.x, t.y, HOOK]; yield* until(() => !ship.to, 8); crew = []; ship.load = true; ship.dir = 4; chase = true; ship.to = [t.x - 23, t.y + 3, 10]; yield* until(() => !ship.to, 9); ship = null; chase = false;
  }

  /** The facts, with the place they are going to: a film being made first, kept as long as it is; another one after a while. */
  function facts() {
    const f = WORLD.quest?.(); if (!f?.ready) return null;
    const g = f.goals.find((x) => x.key === goal?.key); if (g) goal = { ...g, from: goal.from };
    return { ...f, ...(goal || f.goals[0] || { title: '', pct: null }) };
  }
  const steer = (f, g) => { goal = g ? { ...g, from: Date.now() } : null; since = clock; return { ...f, ...(goal || { title: '', pct: null }) }; };
  const PLAN = ['road', 'order', 'fight', 'tale', 'order', 'nest', 'porter', 'order', 'gate', 'swarm', 'order', 'stele', 'nest', 'order', 'tale', 'gold', 'order', 'porter', 'road', 'order', 'nest', 'camp'], LONG = 240; // seconds out there, before the ship comes back for them
  /** One departure after another: the base gives the order (TREK.go), and hears when they are back in the ship (TREK.out). */
  function* life() {
    for (;;) {
      live = false; crew = []; people = []; foes = []; things = []; bits = []; shots = []; ship = gaze = target = goal = choice = said = null; march = chase = false; halt = Infinity; slow = 1; veil = 0;
      yield* until(() => order && facts() && FIRST.every((s) => ready(SHEET[s][0])), Infinity); const { key } = order, there = key == null; order = null; let f = facts(); f = steer(f, f.goals.find((g) => g.key === key) || f.goals[0]);
      const next = goal?.land ?? 3; get('land-' + next); get('ships'); yield* until(() => ready('land-' + next) && ready('ships'), 20); land = next; X = 4 + Math.random() * map(land).long; storm = 0; live = true; tune = 0.9; log(QUEST.words.log.land(land)); // the picture comes in
      if (there) muster(); else yield* arrive(); yield* called(journey()); foes = []; yield* embark(); away = false; tune = 0.6;
    }
  }
  /** Called back: they drop what they are doing, once nothing attacks them any more. */
  function* called(trip) {
    let dt; for (;;) { if (since < 0 && !foes.length && !choice) break; if (trip.next(dt).done) return; dt = yield; }
    said = gaze = target = null; slow = 1; people = []; for (const t of things) t.hot = false; AIR.free('trek');
  }
  function* journey() {
    let n = 0; march = true; since = clock; yield* wait(1.2);
    for (;;) {
      let f = facts(); if (!f) { yield; continue; }
      if (goal && !f.goals.some((g) => g.key === goal.key)) { if (f.over(goal)) yield* arrival(goal.title); if (!f.idle) return; goal = null; } // gone from the list: finished, or stopped
      if (f.idle) { yield* camp(f); march = true; yield* wait(2); if (goal) continue; return; }
      if (clock - since > LONG) return; if (!goal) f = steer(f, f.goals[0]);
      let what = PLAN[turn++ % PLAN.length]; const next = QUEST.episodes[memo.ep], story = what === 'tale' || !memo.ep ? next?.[2](f) : null;
      if (what === 'fight') what = f.nests.length && !f.alerts ? 'nest' : 'swarm';
      if (what === 'nest' && !f.nests.length) what = 'swarm'; if ((what === 'gate' && !f.waiting) || (what === 'porter' && !f.workers?.length) || (what === 'stele' && !f.hits?.length)) what = 'road'; march = true;
      if (story) { const [name, kind, , who] = next, go = { road: () => talk(story, 40), camp: () => camp(f, story), swarm: () => swarm(f, story), gold: () => gold(f, story), meet: () => meet(f, story, who), ruin: () => ruin(f, story) }[kind]; yield* go(); memo.ep++; log(`« ${name} »`); }
      else if (what === 'order') { if (!(yield* dilemma(f))) yield* talk(pick(memo.pet && QUEST.pet ? [QUEST.pet(), ...QUEST.road(f)] : QUEST.road(f)), 8); } else if (what === 'nest') yield* nest(f, f.nests[n++ % f.nests.length]); else if (what === 'swarm') yield* swarm(f); else if (what === 'gold') yield* gold(f); else if (what === 'gate') yield* gate(f); else if (what === 'camp') yield* camp(f); else if (what === 'porter') yield* porter(f);
      else if (what === 'stele') { const t = pick(f.hits); yield* ruin(f, QUEST.stele(t), { name: t.title }); } else yield* talk(memo.pet && QUEST.pet && Math.random() < 0.3 ? QUEST.pet() : pick(QUEST.road(f)), 8);
      foes = foes.filter((x) => x.hp > 0); target = null; march = true; yield* wait(3 + Math.random() * 4);
    }
  }

  // ---- time
  const RANGE = { fl: 5.4, m: 9.5, bb: 12 };
  function shoot(m, o, dt) { // o: a foe, a nest or a guardian
    const a = Math.atan2(o.y - m.y, o.x - m.x); m.dir = face(o.x - m.x, o.y - m.y); m.busy = 0.35; m.wait -= dt;
    if (m.kind === 'fl') { m.kick = 0.1; for (let i = 0; i < 2; i++) { const b = a + near(0.16), v = 9 + near(2); bits.push({ x: m.x + Math.cos(a) * 1.5, y: m.y + Math.sin(a) * 1.5, z: 1, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vz: 0.4, t: 0.5, max: 0.5, c: pick(['#ff9a2c', '#ff6a1c', '#ffe08a']), r: 26, fire: true }); } if (o.hp) o.hp -= dt * 9; return; }
    if (m.wait > 0) return;
    if (m.kind === 'bb') { m.wait = 1.1; m.kick = 0.16; shots.push({ a: { ...m, x: m.x + Math.cos(a) * 1.4, y: m.y + Math.sin(a) * 1.4, z: 3.6 }, b: { x: o.x, y: o.y }, t: 0.14, big: true }); burst(o.x, o.y, '#ffb04a', 16, 4); for (const f of foes) if (far(f, o) < 1.8) f.hp -= 7; } else { m.wait = 0.17; m.kick = 0.08; shots.push({ a: m, b: { x: o.x + near(0.3), y: o.y + near(0.3) }, t: 0.1 }); if (o.hp) o.hp -= 0.55; else if (Math.random() < 0.4) burst(o.x + near(0.6), o.y, o.npc ? '#8fe6ff' : '#ffb04a', 3, 2, 1.4); }
  }
  function step(m, x, y, v, dt) { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy), go = Math.min(d, v * dt); if (d < 0.02) return true; m.x += (dx / d) * go; m.y += (dy / d) * go; m.walk += go; if (d > 0.12) m.dir = face(dx, dy); return false; }
  function tick(dt) {
    clock += dt; const r = plot ||= life(), end = r.started ? r.next(dt) : (r.started = true, r.next()); if (end.done) plot = null;
    if (march && X >= halt) march = false; // there, even in the middle of a sentence
    if (march) { X += PACE * slow * dt; memo.km += PACE * slow * dt * 1.1; if (clock - saved > 8) save(); }
    if (veil) { veil += dt * 0.9; if (veil > 1 && veil < 2) veil = 1; if (veil < 0 && veil > -0.05) veil = 0; }
    if ((storm -= dt) < -95) storm = 34; sky += ((storm > 0 ? 1 : 0) - sky) * Math.min(1, dt * 0.6); // bad weather, now and then
    tune = Math.max(0, tune - dt); if (!live) { cx += dt * 0.9; if (cx > 24) cx -= LAP; cy = Math.sin(clock * 0.07) * 4; return; } // nobody out there: the camera flies over the land
    const mid = at(X - 0.6), g = chase && ship ? { x: ship.x + (ship.to ? Math.sign(ship.to[0] - ship.x) * 2 : 0), y: ship.y + ship.z * 0.5 } : gaze ? { x: (mid.x + gaze.x) / 2, y: (mid.y + gaze.y) / 2 } : at(X + (march ? 1.6 : 0)), hot = !march && !target && foes.length; cx += (g.x - cx) * Math.min(1, dt * (chase ? 4 : 2.2)); cy += (g.y - (vh < 340 ? -0.5 : vh < 460 ? 0.4 : 1.6) - cy) * Math.min(1, dt * 2.2); const most = Math.max(0, (DEEP / 2 - vh / 2) / (SIN * S)); cy = clamp(cy, -most, most);
    if (hot) { const f = foes.reduce((b, f) => (!b || far(f, mid) < far(b, mid) ? f : b), null), a = Math.atan2(f.y - mid.y, f.x - mid.x); front += Math.atan2(Math.sin(a - front), Math.cos(a - front)) * Math.min(1, dt * 1.6); }
    for (const m of crew) {
      m.busy -= dt; m.kick = Math.max(0, m.kick - dt); m.hurt = Math.max(0, m.hurt - dt);
      const o = m.duel || (m.kind === 'doc' ? null : foes.reduce((b, f) => (far(m, f) < RANGE[m.kind] && (!b || far(m, f) < far(m, b)) ? f : b), null) || (target?.hot && far(m, target) < RANGE[m.kind] + 3 ? target : null)), [a, b] = RING[m.who], post = hot && !m.to ? [mid.x + a * Math.cos(front) - b * Math.sin(front), mid.y + a * Math.sin(front) + b * Math.cos(front)] : null;
      if (o) { if (m.kind === 'fl' && far(m, o) > 4.6 && far(m, mid) < 4) step(m, o.x, o.y, 3.4, dt); else if (post && Math.hypot(post[0] - m.x, post[1] - m.y) > 0.5) step(m, ...post, 2, dt); shoot(m, o, dt); continue; }
      const [x, y] = m.to || post || side(X + m.at[0], m.at[1] * (slow < 1 ? 0.3 : 1)), p = at(X + m.at[0]); if (step(m, x, y, march ? PACE * slow + 1.5 : 3, dt) || (!march && far(m, { x, y }) < 0.1)) m.dir = m.look ?? face(p.u, p.v);
      if (m.kind === 'doc') { const h = crew.find((c) => c.hurt > 0); if (h) { m.busy = 0.3; m.dir = face(h.x - m.x, h.y - m.y); if (Math.random() < 0.3) bits.push({ x: h.x + near(0.6), y: h.y, z: 1, vx: 0, vy: 0, vz: 1.6, t: 0.7, max: 0.7, c: '#6df08a', r: 16, calm: true }); } }
    }
    for (const p of people) {
      p.kick = Math.max(0, p.kick - dt); if (p.to && step(p, ...p.to, 2.8, dt)) p.to = null;
      if (p.duel) { const o = crew.find((m) => m.who !== 'doc' && m.duel === p) || crew[0], a = Math.atan2(o.y - p.y, o.x - p.x); p.dir = face(o.x - p.x, o.y - p.y); p.kick = 0.2; if (Math.random() < 0.3) burst(p.x + Math.cos(a) * 0.9, p.y + Math.sin(a) * 0.9, pick(['#8fe6ff', '#ffffff']), 5, 3, 1.3); if (p.kind === 's' && (p.wait -= dt) < 0) { p.wait = 0.8; shots.push({ a: { ...p, z: 1.6 }, b: { x: o.x, y: o.y }, t: 0.3, blue: true }); burst(o.x, o.y, '#8fe6ff', 8, 3); } }
    }
    for (const f of foes) {
      f.wait -= dt; f.bite = Math.max(0, f.bite - dt); const m = crew.filter((c) => c.kind !== 'doc').reduce((b, c) => (!b || far(f, c) < far(f, b) ? c : b), null), near0 = f.kind === 'y' ? 5 : f.kind === 'b' ? 2.8 : 1.4; if (!m) break;
      if (far(f, m) > near0 + (m.kind === 'bb' ? 1 : 0)) step(f, m.x, m.y, FAST[f.kind], dt); else if (f.wait <= 0) { f.wait = 0.6 + Math.random() * 0.5; f.bite = 0.22; f.dir = face(m.x - f.x, m.y - f.y); m.hurt = 0.7; if (f.kind === 'y') shots.push({ a: { ...f }, b: { x: m.x, y: m.y }, t: 0.4, max: 0.4, spit: true }); else burst((f.x + m.x) / 2, (f.y + m.y) / 2, '#ffb04a', 3, 2, 1); }
      for (const o of foes) if (o !== f) { const d = far(f, o), w = f.kind === 'b' || o.kind === 'b' ? 2.2 : 1.3; if (d < w && d > 0.001) { f.x += ((f.x - o.x) / d) * (w - d) * 0.2; f.y += ((f.y - o.y) / d) * (w - d) * 0.2; } }
      if (f.hp <= 0) { memo.kills++; burst(f.x, f.y, '#a8e02a', f.kind === 'b' ? 40 : 14, f.kind === 'b' ? 5 : 3); things.push({ kind: 'stain', x: f.x, y: f.y, r: f.kind === 'b' ? 74 : 32 }); }
    }
    foes = foes.filter((f) => f.hp > 0);
    if (ship?.to) { const [x, y, z] = ship.to, d = Math.hypot(x - ship.x, y - ship.y, z - ship.z), go = Math.min(d, Math.min(8, 1.2 + d * 1.1) * dt); if (d < 0.08) { ship.to = null; ship.z = z; } else { if (Math.hypot(x - ship.x, y - ship.y) > 3) ship.dir = face(x - ship.x, y - ship.y); ship.x += ((x - ship.x) / d) * go; ship.y += ((y - ship.y) / d) * go; ship.z += ((z - ship.z) / d) * go; if (ship.z < 2 && Math.random() < 0.6) puff(ship.x + near(2), ship.y + near(1), 0.2, '#b98a62', 13); } }
    for (const t of things) { if (t.kind === 'spire' && t.life != null) t.life += (t.left - t.life) * Math.min(1, t.hot ? dt * 0.35 : 0); if (t.fire && Math.random() < 0.35) bits.push({ x: t.x + near(0.25), y: t.y - 0.1, z: 0.35, vx: near(0.3), vy: 0, vz: 1.8, t: 0.6, max: 0.6, c: pick(['#ff9a2c', '#ff6a1c', '#ffe08a']), r: 24, fire: true }); }
    things = things.filter((t) => t.x > cx - 18).slice(-60); people = people.filter((p) => p.x > cx - 18);
    for (const s of shots) s.t -= dt; shots = shots.filter((s) => s.t > 0);
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (!b.puff && !b.flash && !b.fire && !b.calm) b.vz -= 7 * dt; } bits = bits.filter((b) => b.t > 0).slice(-320);
  }

  // ---- drawing
  const px = (x, y, z = 0) => [vw / 2 + (x - cx) * S, vh / 2 - ((y - cy) * SIN + z * COS) * S], glows = {};
  function glow(x, y, z, color, r, a) {
    if (a <= 0 || r <= 0) return;
    glows[color] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(0.18, color); f.addColorStop(1, color + '00'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return c; })();
    const [u, v] = px(x, y, z); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glows[color], u - r, v - r, 2 * r, 2 * r); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function sprite(kind, col, u) { const [file, cols, size, z] = SHEET[kind]; if (!ready(file)) return; const n = img[file].naturalWidth / cols, [x, y] = px(u.x, u.y, z + (u.z || 0)), w = size * S; ctx.drawImage(img[file], (col % cols) * n, u.dir * n, n, n, x - w / 2, y - w / 2, w, w); }
  const shade = (x, y, r, a = 0.45) => { const [u, v] = px(x, y); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(u + r * 0.2, v + 3, r, r * 0.42, 0, 0, 7); ctx.fill(); };
  const circle = (o, color, wide = 4) => { const [x, y] = px(o.x, o.y), r = o.kind === 'bb' ? 86 : 46; ctx.strokeStyle = color; ctx.lineWidth = wide; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.54, 0, 0, 7); ctx.stroke(); };
  /** The dropship, with the walker hanging under it when it carries it. */
  function vessel() {
    const [x, y] = px(ship.x, ship.y), up = ship.z > 0.3, w = Math.max(44, 120 - ship.z * 6); ctx.fillStyle = '#0000004d'; ctx.beginPath(); ctx.ellipse(x + ship.z * 6, y + ship.z * 3, w, w * 0.42, 0, 0, 7); ctx.fill();
    if (ship.load) { const z = Math.max(0, ship.z - HOOK); sprite('bb', 0, { x: ship.x, y: ship.y, z, dir: ship.dir }); ctx.strokeStyle = '#1a2126'; ctx.lineWidth = 5; for (const a of [-0.6, 0.6]) { ctx.beginPath(); ctx.moveTo(...px(ship.x + a, ship.y, z + 3.4)); ctx.lineTo(...px(ship.x + a * 0.6, ship.y, ship.z + 0.4)); ctx.stroke(); } }
    sprite('ship', up ? 1 : 0, ship); if (up) { glow(ship.x, ship.y - 0.2, ship.z, '#ff9a2c', 60 + 10 * Math.sin(clock * 23), 0.5); glow(ship.x, ship.y, ship.z + 1.6, '#7be08a', 18, clock % 1.2 < 0.7 ? 0.9 : 0.2); }
  }
  function one(o) {
    if (o === ship) return vessel();
    if (THING[o.kind]) { // a big thing
      const [file, w, tall, z] = THING[o.kind]; if (!ready(file)) return; const [x, y] = px(o.x, o.y, z); if (!o.old) shade(o.x, o.y, w * 14, 0.4); ctx.save(); ctx.translate(x, y);
      if (o.old) { ctx.rotate(-0.07); ctx.filter = 'brightness(.6) saturate(.55)'; } ctx.drawImage(img[file], (-w * S) / 2, (-tall * S) / 2, w * S, tall * S); ctx.restore();
      if (o.kind === 'spire') glow(o.x, o.y, 3.4, '#a8e02a', 60, 0.3 + 0.2 * Math.sin(clock * 3)); if (o.kind === 'gate') glow(o.x, o.y, 2.2, '#5fd0ff', 90, 0.45 + 0.2 * Math.sin(clock * 2)); if (o.fire) glow(o.x, o.y, 0.5, '#ff9a2c', 170 + 12 * Math.sin(clock * 11), 0.5); return;
    }
    if (o.kind === 'stain') return;
    shade(o.x, o.y, SHADOW[o.kind] || 38); if (o.color) circle(o, o.color); if (said && said.who === o.who) circle(o, `rgba(255,255,255,${0.45 + 0.35 * Math.sin(clock * 6)})`, 5); // who speaks
    const walk = Math.floor(o.walk * (o.kind === 'bb' ? 1.1 : o.kind === 'b' ? 1.6 : 2.3)) % 4, cols = SHEET[o.kind][1];
    if (o.hp) return sprite(o.kind, o.bite > 0 && cols > 4 ? 4 : o.kind === 'y' ? walk % 3 : walk, o); if (o.kind === 'w') return sprite('w', 4 + walk, o);
    if (o.hurt > 0.45) glow(o.x, o.y, 1, '#ff4a2c', 44, 0.35);
    sprite(o.kind, cols === 4 ? walk : cols === 5 ? (o.busy > 0 || o.kick > 0 ? 4 : walk) : o.busy > 0 || o.kick > 0 ? 4 + +(o.npc ? Math.floor(clock * 6) % 2 : o.kick > 0) : walk, o);
    if (o.kick > 0 && !o.npc && o.kind !== 'fl') { const a = (-o.dir * Math.PI) / 4, r = o.kind === 'bb' ? 2.6 : 1.35; glow(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, o.kind === 'bb' ? 3.5 : 1.05, '#ffd24a', o.kind === 'bb' ? 80 : 32, 0.95); }
  }
  const dark = () => { const d = new Date(), t = window.BASE_HOUR ?? d.getHours() + d.getMinutes() / 60; return t >= 21.5 || t < 6 ? 1 : t >= 18.5 ? (t - 18.5) / 3 : t < 8 ? (8 - t) / 2 : 0; };
  const DUST = ['#4a3a28', '#2c3230', '#141c24', '#3a1710'];
  /** The weather of the land: ash, acid rain, sparks or spores. */
  function weather() {
    if (sky < 0.03) return; const n = [34, 70, 40, 36][land], loop = (v, m) => ((v % m) + m) % m; ctx.fillStyle = ['rgba(70,52,34,.3)', 'rgba(22,40,18,.28)', 'rgba(10,60,90,.14)', 'rgba(60,70,10,.16)'][land]; ctx.globalAlpha = sky; ctx.fillRect(0, 0, vw, vh);
    ctx.strokeStyle = ['#ffb070', '#b9e07a', '#5fd0ff', '#c8f05a'][land]; ctx.lineWidth = [3, 2, 3, 5][land]; ctx.globalAlpha = sky * [0.34, 0.42, 0.5, 0.75][land]; ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = i * 97.31, b = i * 61.7, v = 1 + (i % 5) * 0.16, [x, y, dx, dy] = [[loop(a * 7 - clock * 900 * v, vw + 300) - 150, loop(b * 5 + clock * 60, vh), 90, -7], [loop(a * 7 - clock * 260 * v, vw + 60) - 30, loop(b * 9 + clock * 1100 * v, vh + 60) - 30, -9, 38], [loop(a * 7 + 10 * Math.sin(clock + i), vw), loop(b * 9 + clock * 150 * v, vh), 0, 12], [loop(a * 7 + clock * 70 * v, vw), loop(b * 9 - clock * 90 * v, vh), 3, -3]][land]; ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  /** The little map in the corner: the road, the river, who is where. */
  function chart(w) {
    const m = map(land), W = 104 / k, H = 56 / k, x0 = 8 / k, y0 = 38 / k, u = (x) => x0 + ((x + 24) / LAP) * W, v = (y) => y0 + H * 0.56 - (y / 24) * H, turn = Math.floor((at(X).x + 24) / LAP) * LAP, dot = (x, y, c, r) => { if (x < -24 || x > 24) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(u(x), v(y), r / k, 0, 7); ctx.fill(); };
    ctx.fillStyle = '#060b0fb8'; ctx.fillRect(x0, y0, W, H); ctx.strokeStyle = SHINE[land] || '#3a2a1a'; ctx.globalAlpha = 0.7; ctx.lineWidth = 2 / k; ctx.beginPath(); for (let y = -11; y <= 12; y += 2) ctx.lineTo(u(stream(land, y)), v(y)); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#d8c9a4'; ctx.lineWidth = 1.6 / k; ctx.beginPath(); for (let i = 0; i < m.r.length; i += 6) ctx.lineTo(u(m.r[i][0]), v(m.r[i][1])); ctx.stroke();
    for (const c of m.spots) dot(c.x, c.y, '#7f8f99', 1.8); for (const t of things) if (t.kind !== 'stain') dot(t.x - turn, t.y, { spire: '#a8e02a', gate: '#ffd24a', camp: '#ff9a2c' }[t.kind] || '#e6eef2', 3.4); const p = at(X); dot(p.x - turn, p.y, '#ffffff', 4.2); dot(p.x - turn, p.y, goal?.color || '#ff9a2c', 3);
  }
  function draw() {
    const w = canvas.clientWidth, high = canvas.clientHeight, ratio = Math.min(2, devicePixelRatio || 1, 1500 / (w || 1)); if (!w || !high) return;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(high * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(high * ratio); }
    k = Math.max(w / (S * (high < 280 ? (w > 560 ? 26 : 15) : 17.5)), high / DEEP); vw = w / k; vh = high / k;
    ctx.setTransform(k * ratio, 0, 0, k * ratio, 0, 0); ctx.fillStyle = DUST[land]; ctx.fillRect(0, 0, vw, vh);
    if (ready('land-' + land)) for (let i = Math.floor((cx - vw / S / 2 + 24) / LAP); -24 + i * LAP < cx + vw / S / 2; i++) { const [x, y] = px(-24 + i * LAP, 0); ctx.drawImage(img['land-' + land], Math.round(x), Math.round(y - DEEP / 2), LAP * S + 1, DEEP); }
    if (SHINE[land]) { const lap = Math.round((cx - RIVER[land][0]) / LAP) * LAP; for (let i = 0; i < 9; i++) { const y = 19 - ((clock * 1.7 + i * 4.3) % 38); glow(stream(land, y) + lap + 0.6 * Math.sin(i * 2.4), y, 0, SHINE[land], 30, 0.28 + 0.16 * Math.sin(clock * 2 + i)); } } // the river runs
    for (const t of things) if (t.kind === 'stain') { const [x, y] = px(t.x, t.y); ctx.fillStyle = '#4d5a1488'; ctx.beginPath(); ctx.ellipse(x, y, t.r, t.r * 0.45, 0, 0, 7); ctx.fill(); }
    const night = dark(); if (night > 0) { ctx.fillStyle = `rgba(5,14,40,${0.44 * night})`; ctx.fillRect(0, 0, vw, vh); }
    for (const o of [...things, ...crew, ...people, ...foes, ...(ship && ship.z < 0.6 ? [ship] : [])].sort((a, b) => b.y - a.y)) one(o);
    if (night > 0) for (const m of crew) glow(m.x + Math.cos((-m.dir * Math.PI) / 4) * 1.6, m.y + Math.sin((-m.dir * Math.PI) / 4) * 1.6, 0.3, '#ffe0a0', m.kind === 'bb' ? 130 : 70, 0.22 * night);
    if (ship && ship.z >= 0.6) vessel();
    for (const s of shots) {
      const [x1, y1] = px(s.a.x, s.a.y, s.a.z || 1), [x2, y2] = px(s.b.x, s.b.y, 0.8);
      if (s.spit) { const t = 1 - s.t / s.max; glow(s.a.x + (s.b.x - s.a.x) * t, s.a.y + (s.b.y - s.a.y) * t, 1.2 + Math.sin(t * 3.14) * 1.4, '#a8e02a', 26, 1); continue; }
      ctx.strokeStyle = s.blue ? '#8fe6ff' : s.big ? '#ffd9a0' : '#ffe06a'; ctx.lineWidth = s.big || s.blue ? 7 : 3; ctx.globalAlpha = 0.85; ctx.setLineDash(s.big || s.blue ? [] : [22, 26]); ctx.lineDashOffset = Math.random() * 40; ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * 0.12, y1 + (y2 - y1) * 0.12); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (const b of bits) { const [x, y] = px(b.x, b.y, b.z), a = b.t / b.max; if (b.puff) { ctx.globalAlpha = a * 0.34; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, y, b.r + (1 - a) * 30, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } else glow(b.x, b.y, b.z, b.c, b.fire ? b.r * (1.7 - a) : b.flash ? b.r * (1.6 - a * 0.6) : b.r, b.fire ? a * 0.75 : a); }
    weather();
    // the name and the life of a nest, the name of an old statue
    const f = 11 / k; ctx.textAlign = 'center'; ctx.font = `700 ${f}px "Roboto Condensed","DejaVu Sans Condensed",sans-serif`;
    for (const t of things) if (t.name && Math.abs(t.x - cx) < vw / S / 2 + 1) { let name = t.name; while (ctx.measureText(name).width > 170 / k && name.length > 8) name = name.slice(0, -2).trimEnd() + '…'; const n = Math.max(70 / k, ctx.measureText(name).width + f), x = clamp(px(t.x, 0)[0], n / 2 + 4, vw - n / 2 - 4), y = Math.max(32 / k, px(t.x, t.y, t.kind === 'spire' ? 5.1 : 5.6)[1] - f * 1.6); ctx.fillStyle = '#070b0ed9'; ctx.fillRect(x - n / 2, y, n, f * (t.bar ? 2.1 : 1.5)); ctx.fillStyle = t.kind === 'spire' ? '#dff3a8' : '#ffe2b0'; ctx.fillText(name, x, y + f * 1.08); if (t.bar) { ctx.fillStyle = '#2b3416'; ctx.fillRect(x - n / 2 + f * 0.4, y + f * 1.45, n - f * 0.8, f * 0.32); ctx.fillStyle = '#a8e02a'; ctx.fillRect(x - n / 2 + f * 0.4, y + f * 1.45, ((n - f * 0.8) * Math.max(0, t.life)) / 100, f * 0.32); } }
    if (high > 290) chart(w);
    if (!live) { ctx.fillStyle = 'rgba(5,12,18,.66)'; ctx.fillRect(0, 0, vw, vh); ctx.fillStyle = 'rgba(95,208,255,.07)'; ctx.fillRect(0, ((clock * 90) % (vh + 160)) - 160, vw, 160); }
    if (tune > 0) { ctx.fillStyle = `rgba(9,16,21,${Math.min(1, tune * 1.3)})`; ctx.fillRect(0, 0, vw, vh); for (let i = 0; i < 46; i++) { ctx.fillStyle = `rgba(${pick(['190,220,235', '95,208,255', '255,255,255'])},${Math.random() * 0.4 * Math.min(1, tune * 2)})`; ctx.fillRect(Math.random() * vw - 60, Math.random() * vh, 40 + Math.random() * vw * 0.6, 2 + Math.random() * 7); } } // the signal comes in
    if (veil) { ctx.globalAlpha = Math.min(1, Math.abs(veil)); ctx.fillStyle = DUST[land]; ctx.fillRect(0, 0, vw, vh); ctx.globalAlpha = 1; }
    write();
  }
  /** The words around the picture: where they go, who speaks (with the face), and the orders they wait for. Touched only when they change. */
  function write() {
    if (choice) asked.style.setProperty('--left', `${(100 * Math.max(0, choice.left)) / choice.max}%`);
    const f = goal || {}, idle = facts()?.idle, now = JSON.stringify([f.title, f.pct, said, idle, choice?.list, live, away]); if (now === shown) return; shown = now;
    el.classList.toggle('home', !live); head.children[1].textContent = !live ? QUEST.words[away ? 'signal' : 'home'] : QUEST.words.to({ ...f, idle: idle || !f.title }) + (f.pct == null || idle ? '' : `, ${f.pct} %`); head.children[2].style.setProperty('--pct', `${idle ? 0 : f.pct ?? 0}%`); head.children[2].hidden = f.pct == null || !!idle; el.style.setProperty('--c', f.color || '#ff9a2c');
    if (said !== spoke) { spoke = said; const o = said && body(said.who), who = said?.who.replace(/^gold\d$/, 'gold'); // the operator answers from her corner, the others are on the radio
      COMMS.her?.(who === 'radio' ? said.text : ''); if (!said || who === 'radio') COMMS.end('trek'); else COMMS.say('trek', { face: o?.face || who, name: o?.name || QUEST.names[who] || '', text: said.text, color: who === 'fl' ? '#ff9a2c' : o?.npc ? '#ffd24a' : '#5fd0ff' }); }
    asked.replaceChildren(...(choice?.list || []).map(([key, text]) => h('button', { onclick: () => { if (choice) choice.got = key; } }, text))); asked.classList.toggle('on', !!choice);
  }
  function loop(now) {
    if (!canvas.isConnected || quiet()) { on = false; last = 0; return; }
    requestAnimationFrame(loop); if (document.hidden || !visible) { last = now; return; } if (now - drawn < 45) return;
    const dt = Math.min(0.12, (now - (last || now)) / 1000); last = drawn = now; tick(dt); draw();
  }
  const wake = () => { if (!on && el?.isConnected && !quiet()) { on = true; requestAnimationFrame(loop); } };
  function view() {
    if (el) return el;
    const open = () => WORLD.diary?.(); canvas = h('canvas', { 'aria-hidden': 'true', onclick: open }); ctx = canvas.getContext('2d'); head = h('button', { class: 'to', onclick: open }, h('b', {}, QUEST.words.trek), h('span', {}), h('i', {}));
    asked = h('div', { class: 'ask' });
    const roll = h('div', { class: 'roll', onclick: open }, MEN.map(([who]) => { const f = h('i', { class: 'face' }); FACE.put(f, who); return h('span', {}, f, h('b', {}, QUEST.names[who])); })); // the squad, while it is at the base
    el = h('div', { class: 'trek home' }, canvas, roll, head, asked); cx = near(20); for (const s of FIRST) get(SHEET[s][0]); for (const t of ['spire', 'camp']) get(t);
    new IntersectionObserver((r) => { visible = r.at(-1).isIntersecting; }).observe(canvas); return el;
  }
  return { view, wake, memo, met: () => memo.met, again() { memo.ep = 0; memo.asked = []; turn = 0; save(); }, at(n, ep) { turn = n; if (ep != null) memo.ep = ep; plot = null; away = true; order = { key: null }; },
    /** The base: here they come (key: where they go; null: they are there already). out: are they still away. recall: the ship goes back for them after what they are doing. */
    go(key) { away = true; order = { key }; }, out: () => away, recall() { since = -999; },
    run(s, dt = 0.05) { for (let t = 0; t < s - 1e-6; t += dt) tick(dt); draw(); return this.now(); }, // for the tests
    order(key) { if (choice) choice.got = key; lastAsk = -999; }, weather(on) { storm = on ? 34 : 0; if (on) sky = 1; },
    now: () => ({ x: +X.toFixed(1), land, goal: goal?.title, ep: memo.ep, foes: foes.length, people: people.map((p) => p.who), things: things.filter((t) => t.kind !== 'stain').map((t) => t.kind), said, turn, march, live, away, crew: crew.length, ship: ship && [+ship.x.toFixed(1), +ship.z.toFixed(1)], choice: choice?.list }) };
})();
