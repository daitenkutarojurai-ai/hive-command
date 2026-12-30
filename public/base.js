'use strict';
// ------------------------------------------------------------ the base: everything on it is something real
// a worker = an agent at work, in the colour of its project · crystals = it reads and searches · gas = it runs commands · building site = it writes
// one building site per project: its building grows with the true progress of what is being made there, and takes off when it is finished
// the swarm = the problems: a few raiders for each alert, a giant when the server is close to its limit
// the squad leaves in a dropship for something being made right now (WORLD.missions): the small screen follows it (trek.js), then the ship brings it back
// more than three rented machines: one mothership at the starport, a cell for each machine; its drones carry parts to the sites, a film reel for each picture that is finished
// the statue = the film seen the most, from 50 000 views; around it, a flame for each other film that went as far
// a guest = somebody who comes for a while, one at a time, because a film was finished or because the expedition met them (trek.js, quest.js)
// nobody at work at all: the swarm takes the base, building after building. The first agent back takes it back.
// This file knows nothing of the data: WORLD answers its questions (the script loaded just before this one).
const BASE = (() => {
  const S = 50, SIN = Math.sin((42 * Math.PI) / 180), COS = Math.cos((42 * Math.PI) / 180);
  // Two arrangements of the same base: wide for a computer or an open Fold, tall for a phone held upright. Same places as in art3d/base.py.
  // PREY: what the swarm destroys, in this order: x, y, size. DECK: the outline of the platform: around it, the void (sky.webp). The operator is over the void, in the free corner.
  // LZ, RAMP, CALL, AWAY: where the dropship lands, the side of its ramp, the way there from the door, and where it comes from. SEA: where it goes out with the squad, towards the small screen. WALKER: where the walker of the squad waits.
  // HIVE: where the mothership hovers. STATUE: x, y, size: alone on free ground, nothing in front of it, no name over it. WALK: where the guest strolls, JOIN: where they arrive on it.
  const PLACES = {
    wide: { end: '', W: 2200, H: 1080, CMD: [-9.5, 5], PLANT: [1.4, 9], PIPE: [[1040, 212], [905, 239], [775, 226]], SITES: [[2, -3.6], [9, -3.6], [16, -3.6]], NEST: [20.2, -12], ROAM: [18, 11], FRONT: -11, PORT: [12, 10.6], RADAR: [-19.4, 12.8], HIVE: [12, 10.6, 0.9], STATUE: [19.4, 3.7, 0.8], JOIN: 2, WALK: [[-3, 6.4], [-3.2, 2.4], [-3.3, -1.8], [-3.3, -6.9], [1, -8.6], [5, -9.2], [9, -9.4], [13, -9.2], [16.6, -8.4]], LZ: [-15.6, -3.9], RAMP: 1, CALL: [[-9.8, -3.4]], AWAY: [-31, 2], SEA: [30, -2], WALKER: [-7, -5.8],
      DECK: [[-24, 15], [-24, -6.6], [-22.4, -8], [-4.2, -8], [-0.4, -13.9], [24, -13.9], [24, 6.4], [6.6, 6.4], [5.2, 8.2], [5.2, 13.6], [3.8, 15]],
      GEMS: [[-19.6, 7], [-18, 8.8], [-20.2, 4.6], [-18.6, 2.6], [-16.6, 10.6], [-20.6, 9.4]], LAMPS: [[-14.6, -0.4], [-4.2, -6.9], [12.6, 2.8], [-4.6, 6.6], [12.5, -8.6]], BLUE: [[5.4, 3.2], [-20.6, -6.6], [20.6, -7.4]],
      DEPOTS: [[-3, 8.5, 6], [-1.3, 12.6, 4]], GUARD: [[5.4, -9.6], [13.4, -9.6], [9.6, -10.8], [1.6, -9.4], [16.8, -8.6], [7.4, -11.8], [11.6, -12], [3.4, -11.6]], TANK: [[-3.2, -6.8], [12.4, -11.4]], OUT: [[-9.6, -2.2], [-3.4, -2.2], [-3.2, -7.4]],
      EDGES: [[23, 1], [8, -13.4], [-4.8, -7.6], [-23, -3]], PREY: [[16, -3.6, 3.6], [9, -3.6, 3.6], [12, 10.6, 4.6], [1.4, 9, 3.6], [2, -3.6, 3.6], [-19.4, 12.8, 2.6], [-15.6, -3.9, 4], [-9.5, 5, 6]],
      ROAD: { gem: [[-15, 0.8], [-12.8, -1.6]], gas: [[-0.6, 5.4], [-3, 3.6], [-3.3, -1.7]], depot: [[-3.2, 5], [-3.3, -1.7]], site: [[-3.2, -7.2], [-3.3, -1.9]] } },
    tall: { end: '-tall', W: 1100, H: 1480, CMD: [-5, 11.5], PLANT: [7.4, 7.9], PIPE: [[800, 422], [670, 389], [520, 342]], SITES: [[-7, -3.6], [0, -3.6], [7, -3.6]], NEST: [9.2, -12.2], ROAM: [9, 11], FRONT: -10.5, PORT: [5.6, 16.4], RADAR: [-9, 19.4], HIVE: [5.6, 16.4, 0.9], STATUE: [-8.3, -11.2, 0.62], JOIN: 0, WALK: [[-3.5, 1.4], [-3.5, -7.4], [-0.6, -8.2], [2.4, -8.6], [5.4, -8.4], [2.6, -11.8], [-1, -12.6], [-4.4, -12]], LZ: [1, 6.4], RAMP: -1, CALL: [[-3.4, 4.6]], AWAY: [16, 9], SEA: [3, -36], WALKER: [6.6, -9.4],
      DECK: [[-13, 24], [-13, -12.6], [-10.6, -14.4], [4.4, -14.4], [6.2, -15.6], [13, -15.6], [13, 11.6], [1.4, 11.6], [0.3, 13], [0.3, 24]],
      GEMS: [[-9.8, 6.6], [-8.3, 5.2], [-9.9, 3.8], [-10.2, 8.6], [-7.7, 3.4], [-9, 2.4]], LAMPS: [[-3.4, 0.9], [-10.4, -8.4], [3.8, -8.6]], BLUE: [[3.6, 1], [10.2, 3.4]],
      DEPOTS: [[-2.8, -12.3, 6], [0.2, -12.5, 6]], GUARD: [[2.8, -9], [5.2, -10.6], [-5.2, -8.6], [3, -12.8], [0.4, -9], [-1.4, -8.8], [8.8, -8.4], [5, -13]], TANK: [[2.4, -8.4], [4.6, -12.8]], OUT: [[-3.5, 1.5], [-3.5, -7.4]],
      EDGES: [[10.6, -6], [0, -14], [-10.6, -9], [10.8, 9]], PREY: [[7, -3.6, 3.6], [0, -3.6, 3.6], [5.6, 16.4, 4.6], [7.4, 7.9, 3.6], [-7, -3.6, 3.6], [-9, 19.4, 2.6], [1, 6.4, 3.4], [-5, 11.5, 6]],
      ROAD: { gem: [[-6.6, 4.8]], gas: [[5.2, 3.2], [0, 2.2], [-3.2, 3.6]], depot: [[-3.5, -8.4], [-3.5, 1.6]], site: [[-3.5, -7.2], [-3.5, 1.6]] } },
  };
  let P, W, H, DOOR, GAS, SITES, GEMS, DEPOTS, GUARD, NEST, EDGES, PREY;
  function arrange(name) {
    P = PLACES[name]; ({ W, H, SITES, GEMS, DEPOTS, GUARD, NEST, PREY } = P); EDGES = [NEST, ...P.EDGES];
    DOOR = [P.CMD[0], P.CMD[1] - 6.1]; GAS = [P.PLANT[0] + 0.55, P.PLANT[1] - 2.5];
  }
  arrange('wide');
  /** Is there something under these feet? */
  const deck = (x, y) => { let ok = false; const e = P.DECK; for (let i = 0, j = e.length - 1; i < e.length; j = i++) if ((e[i][1] > y) !== (e[j][1] > y) && x < ((e[j][0] - e[i][0]) * (y - e[i][1])) / (e[j][1] - e[i][1]) + e[i][0]) ok = !ok; return ok; };
  const SOME = { guards: 4, helpers: 2, drones: 3, crew: 9 }; // how many are shown at once: the picture stays readable. The others are inside, and the list under the picture has them all
  const px = (x, y, z = 0) => [W / 2 + x * S, H / 2 - (y * SIN + z * COS) * S];
  const ROOF = [1.2, 3.2, 2.9, 3.6, 4.5], POSTS = [[-2.2, -3.3, 7], [0, -3.45, 6], [2.2, -3.3, 5], [-3.5, -0.9, 0]];
  // sheets: columns, size on the ground, height of the middle
  const ARMY = { units: [14, 3.3, 0.95], m: [6, 3.3, 0.95], z: [4, 3.6, 0.7], y: [4, 3.6, 0.95], b: [5, 6.4, 1.2], k: [2, 4.6, 0.7], v: [2, 5.2, 0.75], marshal: [4, 3.3, 0.95], queen: [4, 4.2, 1.3], hood: [4, 3.6, 1.15], brute: [4, 4, 1.1], fl: [5, 3.3, 0.95], doc: [5, 3.3, 0.95], bb: [6, 8, 2] };
  const ART = '?v=13'; // raise it when a drawing changes
  const files = { units: 'workers', drone: 'drone', m: 'marines', z: 'bugs', y: 'spitters', b: 'beast', k: 'tanks', v: 'ships', fl: 'flame', doc: 'medic', bb: 'titan', dish: 'dish', fly: 'stage-fly', sky: 'sky' }, scenery = { map: 'base', s1: 'stage-1', s2: 'stage-2', s3: 'stage-3', s4: 'stage-4' }, img = {};
  let el, cams, canvas, own, ctx, ground, filming = 0, talk, radio, units = new Map(), guards = [], foes = [], bits = [], shots = [], stains = [], sites = [], last = 0, drawn = 0, clock = 0, chosen = '', visible = true, on = false, away = 0;
  let trouble = { small: 0, spit: 0, big: false }, garage = [], told = false, still0 = '', since0 = 0; // read again with each new data, never at each picture
  let phase = 'calm', since = 0, fell = [], quietFor = 0, wave = 2, fleet = [], lines = [], line = 0, typed = 0, lineAt = 0, view = { k: 1, dx: 0, dy: 0 };

  const get = (k, f) => { if (!img[k]) { img[k] = new Image(); img[k].onload = (e) => { e.target.whole = true; if (quiet() && el?.isConnected) draw(); }; img[k].onerror = () => { delete img[k]; setTimeout(() => get(k, f), 4000); }; img[k].src = `/art/${f}.webp${ART}`; } };
  const load = () => { for (const [k, f] of Object.entries(files)) get(k, f); for (const [k, f] of Object.entries(scenery)) get(k + P.end, f + P.end); };
  // the rented machines (optional: WORLD.fleet): up to three, each one has its pad over the void. Waiting = landed; at work = it flies above the site it renders for; a spark falls for each picture that comes back. More of them: the mothership
  const PORT = [[-2.25, -2.1], [2.25, -2.1], [-2.25, 2.1], [2.25, 2.1]], pad = (n) => [P.PORT[0] + PORT[n % 4][0], P.PORT[1] + PORT[n % 4][1], 0.42];
  function berth(f) {
    if (f.state !== 'work' || !SITES[f.site]) { const [x, y, z] = pad(f.pad ?? 0); return { x, y, z, size: 1 }; }
    const mates = fleet.filter((o) => o.site === f.site && o.state === 'work'), i = mates.indexOf(f), [x, y] = SITES[f.site];
    return { x: x + (i - (mates.length - 1) / 2) * 3, y: y + 0.6 + (i % 2) * 1.2, z: 5.6 + (i % 2) * 0.9, size: 1 };
  }
  /** One step of a flight: up first, then across, then down. */
  function fly(f, to, dt) {
    const dx = to.x - f.x, dy = to.y - f.y, d = Math.hypot(dx, dy), high = d > 1.4 ? Math.max(6.4, to.z) : to.z;
    f.v = Math.min(d > 0.02 && (f.z > high - 1.6 || d < 1.4) ? Math.min(7, 0.5 + d * 1.5) : 0, (f.v || 0) + dt * 5);
    if (d > 0.02) { const go = Math.min(d, f.v * dt); f.x += (dx / d) * go; f.y += (dy / d) * go; if (d > 1.4) f.dir = face(dx, dy); }
    f.z += Math.max(-2.2 * dt, Math.min(2.6 * dt, (high - f.z) * Math.min(1, dt * 2))); f.air = f.z > 0.6; f.size += (to.size - f.size) * Math.min(1, dt * 1.5);
    if (f.air && f.z < 2.6 && Math.random() < 0.6 && deck(f.x, f.y)) { const a = Math.random() * 6.28; bits.push({ x: f.x + Math.cos(a) * 1.2, y: f.y + Math.sin(a), z: 0.3, vx: Math.cos(a) * 3, vy: Math.sin(a) * 2, vz: 0.5, t: 1.1, max: 1.1, c: '#8fa3ae', r: 13, puff: true }); } // the steam of a landing
  }
  // more than three machines: one mothership instead of a cloud of freighters. Its ten cells light up, one for each machine, in the colour of the project it computes for
  let hive = null; const HULL = 10 / 15, CELLS = [...Array(10)].map((_, i) => { const a = ((i * 36 + 18) * Math.PI) / 180; return [3.3 * Math.cos(a) * HULL, (0.1 + 2.75 * Math.sin(a)) * HULL, 1.42 * HULL]; }), many = () => fleet.length > 3;
  function dock(dt) {
    const [x, y, z] = P.HIVE;
    if (many() && !hive) { get('mother', 'mother'); hive = { hive: true, z: clock < 2 || quiet() ? z : 17, color: '#8fe6ff' }; }
    if (!hive) return;
    hive.x = x; hive.y = y; hive.z += ((many() ? z : 19) - hive.z) * Math.min(1, dt * 0.8); if (!many() && hive.z > 16) hive = null;
  }
  function mothership() {
    if (!hive || !ready('mother')) return;
    const sway = quiet() ? 0 : 0.1 * Math.sin(clock * 0.9), z = hive.z + sway, w = 15 * HULL * S, tall = (w * 700) / 1100, [x, y] = px(hive.x, hive.y, z + 0.2);
    ctx.drawImage(img.mother, x - w / 2, y - tall / 2, w, tall);
    for (const s of [-1, 1]) for (const y of [-1.5, 1.7]) if (!quiet()) glow(hive.x + s * 5.7 * HULL, hive.y + y * HULL, z - 0.7, '#ff9a2c', 44 + 6 * Math.sin(clock * 19 + y), 0.5);
    CELLS.forEach(([a, b, c], i) => {
      const f = fleet.find((o) => o.n === i + 1); if (!f) return; const [u, v] = px(hive.x + a, hive.y + b, z + c), on = f.state === 'work', color = on ? f.color : f.state === 'boot' ? '#f0913c' : '#7f95a1';
      ctx.fillStyle = color; ctx.globalAlpha = on ? 0.95 : f.state === 'boot' && !quiet() && clock % 1 < 0.5 ? 0.2 : 0.6; ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(u + 15 * Math.cos((k * Math.PI) / 3), v + 10.5 * Math.sin((k * Math.PI) / 3)); ctx.fill(); ctx.globalAlpha = 1;
      if (on) glow(hive.x + a, hive.y + b, z + c, color, 34, quiet() ? 0.5 : 0.4 + 0.25 * Math.sin(clock * 3 + i * 1.9)); if (f.id === chosen) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(u, v, 24, 17, 0, 0, 7); ctx.stroke(); }
    });
    if (chosen === 'mother') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, w / 2, tall / 2.3, 0, 0, 7); ctx.stroke(); }
  }
  // the drones: they take a part from the mothership (or from the freighter above), put it down in front of the building, and go back empty
  let haul = [], late = [0, 0, 0]; const REEL = 4, soft = (t) => t * t * (3 - 2 * t);
  function deliver(dt) {
    if (quiet()) { haul = []; return; }
    const send = (site, part, f) => { const n = haul.length, from = many() && hive ? hive : f; if (!from || from.x == null || (from === hive && hive.z > 3) || n >= SOME.drones) return false; get('cargo', 'cargo'); const lane = [0, 1, -1].find((l) => !haul.some((c) => c.site === site && c.lane === l && c.t < 2)) ?? near(1), d = Math.hypot(SITES[site][0] - from.x, SITES[site][1] - from.y); haul.push({ site, part, lane, t: 0, go: 1 + d / 5.2, home: 1 + d / 6.4, from: from === hive ? null : f }); return true; };
    SITES.forEach((_, i) => {
      const at = fleet.filter((f) => f.site === i && f.state === 'work'), fresh = at.find((f) => f.fresh > 0); late[i] -= dt; if (!at.length || late[i] > 0) return;
      if (fresh && send(i, REEL, fresh)) { fresh.fresh--; late[i] = 1.6; } else if (!fresh && !haul.some((c) => c.site === i)) { send(i, pick([1, 2, 3, 5]), pick(at)); late[i] = 5 + Math.random() * 5; }
    });
    for (const c of haul) {
      c.t += dt; const out = c.go, down = out + 1.7, a = c.from ? [c.from.x, c.from.y - 0.4, c.from.z - 0.5] : hive ? [hive.x + c.lane * 2.2, hive.y - 1.6, hive.z + 0.2] : [P.HIVE[0], P.HIVE[1], 14], b = [SITES[c.site][0] + c.lane * 1.7, SITES[c.site][1] - 2.5, 3.1];
      const k = c.t < out ? soft(c.t / out) : c.t < down ? 1 : 1 - soft(Math.min(1, (c.t - down) / c.home)), arch = c.from ? 0 : 2.6 * Math.sin(k * Math.PI);
      [c.x, c.y, c.z] = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k); c.z += arch + 0.07 * Math.sin(clock * 5 + c.lane * 2);
      c.low = c.t < out ? 0 : Math.min(1, (c.t - out) / 1.3) * (c.z - 0.75); if (c.part && c.t > down - 0.2) { burst(c.x, c.y, c.part === REEL ? '#fff2c4' : sites[c.site]?.color || '#ffc14a', c.part === REEL ? 16 : 8, 2.4, 0.4); c.part = 0; c.low = 0; }
    }
    haul = haul.filter((c) => c.t < c.go + 1.7 + c.home && (c.from ? fleet.includes(c.from) || fleet.some((f) => f.id === c.from.id && (c.from = f)) : true));
  }
  function drones() {
    if (!haul.length || !ready('cargo')) return;
    const n = img.cargo.naturalWidth / 6, w = 2.6 * S * 0.92, piece = (i, x, y) => ctx.drawImage(img.cargo, i * n, 0, n, n, x - w / 2, y - w / 2, w, w);
    for (const c of [...haul].sort((a, b) => b.y - a.y)) {
      const [x, y] = px(c.x, c.y, c.z), [gx, gy] = px(c.x, c.y), r = Math.max(14, 34 - c.z * 3); ctx.fillStyle = '#00000052'; ctx.beginPath(); ctx.ellipse(gx + c.z * 5, gy + c.z * 2, r, r * 0.45, 0, 0, 7); ctx.fill();
      if (c.part) { const v = px(c.x, c.y, c.z - 0.75 - c.low)[1]; if (c.low > 0.1) { ctx.strokeStyle = '#1a2126'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, v); ctx.stroke(); } piece(c.part, x, v); }
      piece(0, x, y); glow(c.x, c.y - 0.3, c.z, sites[c.site]?.color || '#ffc14a', 22, 0.5 + 0.3 * Math.sin(clock * 9 + c.lane * 3));
    }
  }
  function sail(dt) {
    dock(dt); deliver(dt);
    for (const f of fleet) {
      if (many()) { f.x = null; continue; }
      if (f.x == null && hive && !quiet()) [f.x, f.y, f.z, f.v, f.dir, f.size] = [hive.x, hive.y, hive.z + 1.4, 0, 2, 0.5]; // it comes out of the mothership
      const to = berth(f);
      if (f.x == null || quiet()) { f.size = to.size; [f.x, f.y, f.z, f.v, f.dir] = f.x == null && f.state === 'boot' && !quiet() ? [W / 100 + 4, to.y, 9, 0, 4] : [to.x, to.y, to.z, 0, f.state === 'work' ? 2 : 1]; if (quiet()) continue; }
      fly(f, to, dt);
    }
  }
  const flying = () => [sortie && sortie.state !== 'away' && sortie.ship, taxi?.ship].filter(Boolean);
  function ships(high) { // the landed ones before the people, the flying ones above everything
    if (high) { drones(); mothership(); }
    for (const f of [...fleet, ...flying()]) {
      if (f.x == null || !!f.air !== high || !ready('v')) continue;
      const sway = quiet() || !f.air ? 0 : 0.12 * Math.sin(clock * 1.8 + f.n * 2), [x, y] = px(f.x, f.y, f.z + sway), [gx, gy] = px(f.x, f.y), k = Math.max(0.35, 1 - f.z / 14) * f.size;
      if (deck(f.x, f.y)) { ctx.fillStyle = '#0000004d'; ctx.beginPath(); ctx.ellipse(gx + f.z * 6, gy + f.z * 3, 96 * k, 44 * k, 0, 0, 7); ctx.fill(); }
      sprite(img.v, 'v', f.air ? 1 : 0, { x: f.x, y: f.y, z: f.z + sway, dir: f.dir ?? 1 }, 1, f.size);
      if (f.air && !quiet()) glow(f.x, f.y - 0.2, f.z + sway - 0.1, '#ff9a2c', 46 + 10 * Math.sin(clock * 23 + f.n), 0.5);
      if (f.air || f.state === 'boot') glow(f.x, f.y, f.z + sway + 1.7 * f.size, f.state === 'work' ? '#7be08a' : f.state === 'boot' ? '#f0913c' : '#56c7ea', 16, quiet() || clock % 1.2 < 0.7 ? 0.9 : 0.2);
      if (f.id === chosen) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, 104 * f.size, 60 * f.size, 0, 0, 7); ctx.stroke(); }
    }
  }
  const ruins = () => get('ruins' + P.end, 'ruins' + P.end), scene = (k) => img[k + P.end]; // the pictures that depend on the arrangement
  const ready = (k) => (/^(map|ruins|s\d)$/.test(k) ? scene(k) : img[k])?.whole; // the ground pictures of this arrangement, not of the other one
  const seed = (s) => [...String(s)].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pick = (l) => l[Math.floor(Math.random() * l.length)], near = (n) => (Math.random() - 0.5) * 2 * n;
  const face = (dx, dy) => ((Math.round(-Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // ---- the workers: where they go next
  const road = (place, u) => (place === 'door' ? [] : place === 'site' ? [[u.at[0], SITES[0][1] - 3.55], ...P.ROAD.site] : [...P.ROAD[place]]);
  function send(u, place, target) { // always by the door of the command post
    const out = u.place === place ? [] : road(u.place, u);
    if (place === 'site') u.at = target;
    const back = u.place === place ? [] : road(place, u).reverse();
    u.path = [...out, ...(out.length || back.length ? [[DOOR[0] + u.lane, DOOR[1] - 0.4]] : []), ...back].map(([x, y]) => [x + u.lane * 0.6, y + u.lane * 0.4]).concat([target]);
    u.place = place;
  }
  const same = (u) => [...units.values()].filter((v) => v !== u && v.job === u.job && v.site === u.site && !v.leaving);
  const spot = (u, n) => { const taken = same(u).map((v) => v.spot); for (let i = 1; i <= n; i++) if (!taken.includes((u.spot + i) % n)) return (u.spot + i) % n; return (u.spot + 1) % n; }; // the next free post
  const rank = (u) => same(u).filter((v) => v.id < u.id).length, wait = (n) => [DOOR[0] - 3 + (n % 6) * 1.15, DOOR[1] - 1.4 - Math.floor(n / 6) * 1.5];
  function think(u) {
    if (u.leaving) { if (u.place === 'door' && !u.load) return units.delete(u.id); u.next = () => { u.load = ''; units.delete(u.id); }; return send(u, 'door', DOOR); }
    if (u.load) { u.next = () => { burst(DOOR[0], DOOR[1] + 0.8, u.load === 'gas' ? '#9cf04a' : '#5fd0ff', 12, 2.4); u.load = ''; }; return send(u, 'door', [DOOR[0] + u.lane * 0.6, DOOR[1]]); }
    if (u.job === 'gem') { const g = GEMS[u.spot = spot(u, GEMS.length)]; u.next = () => { u.dir = 4; u.work = 2.4; u.after = () => { u.load = 'crystal'; }; }; return send(u, 'gem', [g[0] + 1.7, g[1] - 0.7]); }
    if (u.job === 'gas') { u.next = () => { u.inside = 1.5; u.after = () => { u.load = 'gas'; }; }; return send(u, 'gas', GAS); }
    if (u.job === 'site') {
      const s = SITES[u.site], list = s ? POSTS : DEPOTS, [x, y, dir] = list[u.spot = spot(u, list.length)];
      u.next = () => { u.dir = dir; u.work = 3.5 + Math.random() * 2; };
      return send(u, s ? 'site' : 'depot', s ? [s[0] + x, s[1] + y] : [x, y]);
    }
    u.next = () => { u.dir = 1 + (seed(u.id) % 3); u.rest = 1.5; };
    send(u, 'door', wait(rank(u)));
  }
  function walk(u, x, y, go) {
    const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy);
    if (d <= go) { u.x = x; u.y = y; return true; }
    u.x += (dx / d) * go; u.y += (dy / d) * go; u.walk += go; u.dir = face(dx, dy);
    return false;
  }
  function step(u, dt) {
    for (const k of ['work', 'inside', 'rest']) if (u[k] > 0) {
      u[k] -= dt;
      if (k === 'work' && Math.random() < 0.5) spark(u);
      if (u[k] > 0) return;
      const f = u.after; u.after = null; f?.();
    }
    if (!u.path.length) { const f = u.next; u.next = null; if (f) { f(); if (u.work > 0 || u.inside > 0 || u.rest > 0 || !units.has(u.id)) return; } return think(u); }
    if (walk(u, ...u.path[0], 3.6 * dt)) u.path.shift();
  }

  // ---- the fight
  const HP = { z: 9, y: 13, b: 110 }, FAST = { z: 5.2, y: 3.2, b: 2.2 };
  const foe = (type, [x, y]) => foes.push({ type, x: x + near(1), y: y + near(0.8), hp: HP[type], walk: Math.random() * 9, dir: 4, bite: 0, wait: Math.random(), a: Math.random() * 6.28 });
  const spark = (u) => { const a = (-u.dir * Math.PI) / 4; bits.push({ x: u.x + Math.cos(a) * 1.15, y: u.y + Math.sin(a) * 1.15, z: 1, vx: near(1.5), vy: near(1.5), vz: 1 + Math.random() * 3, t: 0.45, max: 0.45, c: u.place === 'gem' ? '#8fe2ff' : '#ffc14a', r: 3 }); };
  const burst = (x, y, c, n, v, z = 0.6) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = v * (0.4 + Math.random() * 0.6); bits.push({ x, y, z, vx: Math.cos(a) * f, vy: Math.sin(a) * f, vz: Math.random() * v, t: 0.6, max: 0.6, c, r: 4 }); } };
  const puff = (x, y, z, c, r = 8) => bits.push({ x, y, z, vx: 0.25, vy: 0.1, vz: 1.3, t: 2.6, max: 2.6, c, r, puff: true });
  function boom(x, y, size) {
    burst(x, y, '#ff9a2c', 26, 4 + size, 1); burst(x, y, '#ffe08a', 14, 3 + size, 1.6);
    bits.push({ x, y, z: 0.8, vx: 0, vy: 0, vz: 0, t: 0.7, max: 0.7, c: '#ffb04a', r: 40 * size, flash: true });
    for (let i = 0; i < 9; i++) puff(x + near(size * 0.7), y + near(size * 0.5), 0.6 + Math.random() * 2, '#2a221e', 20 + size * 5);
  }
  function fight(dt) {
    const siege = phase === 'siege', prey = siege && PREY[fell.length];
    for (const g of guards) {
      const f = foes.reduce((b, x) => (far(g, x) < 9 && (!b || far(g, x) < far(g, b)) ? x : b), null);
      g.fire = Math.max(0, g.fire - dt);
      if (f) {
        g.dir = face(f.x - g.x, f.y - g.y); g.busy = 0.3;
        if (!g.fire) { g.fire = g.tank ? 1.1 : 0.17; g.kick = 0.08; const hit = g.tank ? 6 : 0.4; f.hp -= hit; shots.push({ a: g, b: { x: f.x + near(0.3), y: f.y + near(0.3) }, t: 0.1, big: g.tank }); if (g.tank) burst(f.x, f.y, '#ffb04a', 14, 4); }
      } else if (g.busy > 0) g.busy -= dt;
      else if (g.way?.length) { if (walk(g, ...g.way[0], 4.2 * dt)) g.way.shift(); } // out by the road, never through a building
      else if (walk(g, g.px, g.py, 2.6 * dt)) { g.dir = g.rest ?? 2; if (Math.random() < dt * 0.08 && !g.tank) { g.px = g.home[0] + near(1.6); g.py = g.home[1] + near(0.5); g.rest = pick([1, 2, 2, 0]); } }
      g.kick = Math.max(0, g.kick - dt);
      if (siege && !foes.every((x) => far(g, x) > 1.9)) g.hp -= dt * (since > 12 ? 3 : 0.8);
    }
    if (tale && script.some((l) => l.role === 'skri') && foes.length) { const f = cast('skri', {})(); f.hp = Math.max(f.hp, 6); } // nobody shoots the one who is speaking
    for (const g of guards) if (g.hp <= 0) { burst(g.x, g.y, '#ff5a2c', 16, 3.4); stains.push({ x: g.x, y: g.y, t: 30, c: '#1a0e0a' }); }
    guards = guards.filter((g) => g.hp > 0);
    for (const f of foes) {
      f.wait -= dt; f.bite = Math.max(0, f.bite - dt);
      if (phase === 'fallen' || phase === 'rebuild') { // the winners stroll in the ruins; when the base comes back they go home
        if (phase === 'rebuild') { if (walk(f, ...NEST, 9 * dt)) f.hp = 0; continue; }
        if (f.wait > 0) continue;
        while (!f.to || !deck(...f.to)) f.to = [near(P.ROAM[0]), near(P.ROAM[1])]; if (walk(f, ...f.to, FAST[f.type] * 0.3 * dt)) { f.to = null; f.wait = 2 + Math.random() * 7; }
        continue;
      }
      const reach = f.type === 'y' ? 5 : f.type === 'b' ? 2.4 : 1.3, g = guards.reduce((b, x) => (!b || far(f, x) < far(f, b) ? x : b), null);
      const goal = g && (!prey || far(f, g) < 5) ? g : prey ? { x: prey[0] + Math.cos(f.a) * prey[2] * 0.95, y: prey[1] + Math.sin(f.a) * prey[2] * 0.8, wall: prey } : { x: f.x - 3, y: P.FRONT };
      if (far(f, goal) > (goal.wall ? 0.5 : reach)) { walk(f, goal.x, goal.y, FAST[f.type] * (siege ? 1.25 : 1) * dt); continue; }
      const aim = goal.wall ? { x: prey[0], y: prey[1] } : goal; f.dir = face(aim.x - f.x, aim.y - f.y);
      if (f.wait <= 0) { f.wait = 0.5 + Math.random() * 0.5; f.bite = 0.22; if (f.type === 'y') shots.push({ a: { x: f.x, y: f.y }, b: { x: aim.x, y: aim.y }, t: 0.45, max: 0.45, spit: true }); else burst((f.x + aim.x) / 2, (f.y + aim.y) / 2, '#ffb04a', 3, 2, 1); }
    }
    for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) { // nobody stands on anybody
      const a = foes[i], b = foes[j], want = (a.type === 'b' ? 1.7 : 0.8) + (b.type === 'b' ? 1.7 : 0.8), dx = b.x - a.x || 0.01, dy = (b.y - a.y) * 1.5 || 0.01, d = Math.hypot(dx, dy);
      if (d < want) { const k = ((want - d) / d) * Math.min(1, dt * 5) * 0.5; a.x -= dx * k; a.y -= dy * k * 0.7; b.x += dx * k; b.y += dy * k * 0.7; }
    }
    for (const f of foes) if (f.hp <= 0 && phase !== 'rebuild') { burst(f.x, f.y, '#a8e02a', f.type === 'b' ? 40 : 14, f.type === 'b' ? 5 : 3); stains.push({ x: f.x, y: f.y, t: 24, c: '#4d5a14', r: f.type === 'b' ? 2.4 : 1 }); }
    foes = foes.filter((f) => f.hp > 0);
    for (const s of shots) s.t -= dt;
    shots = shots.filter((s) => s.t > 0);
    for (const s of stains) s.t -= dt;
    stains = stains.filter((s) => s.t > 0).slice(-40);
  }
  const LOST = () => PREY.map(([x, y]) => ({ x, y, r: 60, max: 60 })), all = () => fell.length === PREY.length;
  /** A base already seen in ruins stays in ruins when the page is opened again. */
  function remember(on) { try { if (on) localStorage.setItem('fell', Date.now()); else localStorage.removeItem('fell'); } catch { /* private window */ } }
  const seenFallen = () => { try { return Date.now() - +localStorage.getItem('fell') < 864e5; } catch { return false; } };
  /** Which moment of the story we are in, from what is true right now. */
  function story(dt) {
    const go = (p) => { phase = p; since = 0; if (!tale || !['calm', 'raid'].includes(p)) silence(); mood(); }; // a wave does not cut a scene
    const idle = WORLD.idle(); // true: nobody works. false: somebody does. null: we don't know, so the story waits
    if (idle === null && phase === 'siege') return;
    since += dt;
    if (idle === false) quietFor = 0; else if (idle) quietFor += dt;
    if (phase === 'calm' || phase === 'raid') {
      if (idle && quietFor > 12) { ruins(); fell = []; return go('siege'); }
      const t = trouble, n = t.small + t.spit + (t.big ? 1 : 0);
      if (!n) { if (phase === 'raid' && !foes.length) go('calm'); return; }
      if (!foes.length && (wave -= dt) < 0) { // a wave as big as the trouble
        wave = n > 3 || t.big ? 26 : 45;
        for (let i = 0; i < Math.min(8, 2 + t.small * 2); i++) foe('z', NEST);
        for (let i = 0; i < Math.min(3, t.spit); i++) foe('y', NEST);
        if (t.big) foe('b', NEST);
        if (phase === 'calm') go('raid');
      }
    } else if (phase === 'siege') {
      if (idle === false) return go(fell.length ? 'rebuild' : 'raid'); // nothing lost yet: the guards finish the job
      if (foes.length < 26 && Math.random() < dt * 5) foe(Math.random() < 0.1 && foes.filter((f) => f.type === 'b').length < 3 ? 'b' : Math.random() < 0.25 ? 'y' : 'z', since < 5 ? NEST : pick(EDGES));
      if (fell.length < PREY.length && since > 11 + (fell.length * 27) / PREY.length) {
        const [x, y, size] = PREY[fell.length]; boom(x, y, size); fell.push({ x, y, r: 0, max: size * 1.5 });
        if (fell.length === PREY.length) guards = [];
      }
      for (const f of fell) f.r = Math.min(f.max + (fell.length === PREY.length ? 40 : 3), f.r + dt * (fell.length === PREY.length ? 9 : 5));
      if (fell.length === PREY.length && since > 42) { remember(true); foes = [...foes.filter((f) => f.type === 'b').slice(0, 2), ...foes.filter((f) => f.type !== 'b').slice(0, 11)]; go('fallen'); }
    } else if (phase === 'fallen') {
      if (idle === false) go('rebuild');
      else if (foes.length < 11) foe(foes.some((f) => f.type === 'b') ? 'z' : 'b', pick(EDGES));
    } else if (phase === 'rebuild' && since > 6) { foes = []; fell = []; stains = []; wave = 15; go('calm'); }
  }
  function post() { // two guards, and one more for each agent at work
    const t = trouble, n = phase === 'siege' || phase === 'fallen' ? 0 : phase === 'rebuild' ? 0 : Math.min(SOME.guards, 2 + [...units.values()].filter((u) => !u.leaving).length);
    while (guards.filter((g) => !g.tank).length < n) { const h = GUARD.find((p) => !guards.some((g) => g.home === p)); guards.push({ x: calmNow() ? h[0] : DOOR[0], y: calmNow() ? h[1] : DOOR[1] - 1, way: calmNow() ? [] : P.OUT.map(([x, y]) => [x, y + near(0.2)]), px: h[0], py: h[1], home: h, dir: 2, walk: 0, fire: 0, kick: 0, busy: 0, hp: 3 }); }
    if (n) while (guards.filter((g) => !g.tank).length > n) guards.splice(guards.findLastIndex((g) => !g.tank), 1);
    const tank = guards.find((g) => g.tank), want = n && t.small + t.spit > 1 || (n && t.big);
    if (want && !tank) guards.push({ tank: true, x: P.TANK[0][0], y: P.TANK[0][1], px: P.TANK[1][0], py: P.TANK[1][1], home: P.TANK[1], dir: 0, walk: 0, fire: 0, kick: 0, busy: 0, hp: 9, rest: 1 }); else if (!want && tank && !foes.length) guards = guards.filter((g) => !g.tank);
  }
  const calmNow = () => quiet() || !on;

  // ---- the expedition leaves from here: the squad comes out of the command post, a dropship takes it away, and the small screen follows it (trek.js). It comes back the same way.
  // Another dropship, the taxi, brings the guest. One ship at a time on the landing zone.
  let sortie = null, taxi = null, walker = null, missions = [], known = null, gone = [], nextOut = 2.5, news = null; const TEAM = ['fl', 'kim', 'vas', 'doc'], KIND = { fl: 'fl', kim: 'm', vas: 'm', doc: 'doc', bb: 'bb' };
  const squad = () => ({ state: !sortie ? 'ready' : { come: 'out', board: 'out', hook: 'out', leave: 'out', away: 'away' }[sortie.state] || 'back', title: sortie?.m.title || '', any: missions.length > 0 && !['fallen', 'rebuild'].includes(phase), go: () => { if (!sortie) nextOut = 0; else if (sortie.state === 'away') TREK.recall(); } });
  /** The operator tells it at once, then goes on where she was. */
  function flash(text) { if (!text || chosen) return; news = { text, line: news ? news.line : line, until: clock + 9 + text.length * 0.05 }; tell(true); }
  const craft = ([x, y]) => ({ id: 'sortie', n: 0, state: 'fly', x, y, z: 7.5, v: 5, dir: 0, size: 1.4, air: true }), hero = (who, x, y, path = []) => ({ home: true, hero: who, x, y, z: 0, path, dir: 2, walk: Math.random() * 4 }), there = (f, [x, y], z) => Math.hypot(f.x - x, f.y - y) < 0.3 && Math.abs(f.z - z) < 0.12;
  function mission(dt) {
    if (news && clock > news.until) { line = news.line; news = null; typed = 0; lineAt = performance.now(); tell(); }
    if (phase !== 'calm' && phase !== 'raid') { sortie = taxi = walker = null; nextOut = 8; if (phase !== 'rebuild' && !TREK.out()) TREK.go(null); return; } // the base is lost: the squad is safe, out there
    if (!sortie && TREK.out()) sortie = { m: { id: '', title: '', tag: '' }, state: 'away', t: 0, men: [], ship: craft(P.SEA) };
    walker ||= sortie?.state === 'away' ? null : hero('bb', ...P.WALKER);
    if (!taxi && arrivals.length && (!sortie || sortie.state === 'away')) { const key = arrivals.shift(), name = QUEST.by[key || visitors[0]?.key]; if (name) { if (key) get(key, key); taxi = { guest: key, m: { id: 'guest', title: name, tag: name, color: '#ffd24a' }, state: 'back', t: 0, ship: craft(P.AWAY) }; flash(key ? QUEST.hello[key] : QUEST.bye[visitors[0].key][0]); } }
    if (taxi) cab(taxi, dt); expedition(dt);
  }
  function cab(o, dt) {
    const f = o.ship, [lx, ly] = P.LZ, ramp = [lx + P.RAMP * 1.5, ly - 0.7], low = there(f, P.LZ, 0), v = visitors[0]; o.t += dt;
    fly(f, o.state === 'back' ? { x: lx, y: ly, z: 0, size: 1.4 } : { x: P.AWAY[0], y: P.AWAY[1], z: 7.5, size: 1.4 }, dt); if (low) f.dir = 2;
    if (o.state !== 'back') { if (Math.hypot(f.x - P.AWAY[0], f.y - P.AWAY[1]) < 1.5) taxi = null; return; }
    if (v && v.key !== o.guest && !v.bye && o.t > 1) { v.bye = true; v.path = []; for (let i = v.i; i !== P.JOIN; ) { i += Math.sign(P.JOIN - i); v.path.push(P.WALK[i]); } v.path.push(...P.CALL, ramp); if (!tale) { silence(); play([['g:' + v.key, QUEST.bye[v.key][1]]]); } } // the one who was here leaves before the next one gets out: never two of them
    if (v?.bye && low && !v.path.length) visitors = [];
    if (low && !visitors.some((g) => g.bye)) { if (o.guest && !visitors.length) { visit(o.guest, ramp, [...P.CALL].reverse()); o.t = 0; } else if (o.t > 2.6) o.state = 'empty'; }
  }
  function expedition(dt) {
    const o = sortie, [lx, ly] = P.LZ, ramp = [lx + P.RAMP * 1.5, ly - 0.7], to = (state) => { o.state = state; o.t = 0; tell(); };
    if (!o) {
      if (taxi || (nextOut -= dt) > 0 || !missions.length) return;
      const m = [...missions].sort((a, b) => gone.indexOf(a.id) - gone.indexOf(b.id))[0]; // never gone yet, or the longest ago
      gone = [...gone.filter((id) => id !== m.id), m.id].slice(-40); sortie = { m, state: 'come', t: 0, left: [...TEAM], men: [], ship: craft(P.AWAY) }; return flash(m.out);
    }
    const f = o.ship, goal = { come: [...P.LZ, 0], board: [...P.LZ, 0], hook: [...P.WALKER, 4.3], leave: [...P.SEA, 7.5], drop: [...P.WALKER, 4.3], land: [...P.LZ, 0], unload: [...P.LZ, 0], empty: [...P.AWAY, 7.5] }[o.state]; o.t += dt;
    if (goal) fly(f, { x: goal[0], y: goal[1], z: goal[2], size: 1.4 }, dt); const here = goal && there(f, goal, goal[2]); if (here && !goal[2]) f.dir = 2;
    if (o.load && walker) Object.assign(walker, { x: f.x, y: f.y, z: Math.max(0, f.z - 4.3), dir: f.dir }); // too tall for the cabin: the walker hangs under it
    for (const g of o.men) if (g.path.length && walk(g, ...g.path[0], 3.9 * dt)) g.path.shift();
    if (o.state === 'come') {
      if (o.left.length && o.t > 1 + (4 - o.left.length) * 0.75) { const i = 4 - o.left.length; o.men.push(hero(o.left.shift(), DOOR[0] + near(0.3), DOOR[1], [[DOOR[0], DOOR[1] - 0.6], ...P.CALL.map(([a, b]) => [a + near(0.25), b + near(0.2)]), [lx + P.RAMP * (3.7 + (i % 2) * 1.6), ly + 0.5 - Math.floor(i / 2) * 1.7 - (i % 2) * 0.3]])); if (i === 3 && !tale) { silence(); play(WORLD.flight?.('go') || pick([...QUEST.leave(o.m.title), ...(o.m.go || [])])); } }
      if (here && !o.left.length && o.men.every((g) => !g.path.length)) { to('board'); o.men.forEach((g, i) => { g.wait = 0.4 + i * 0.6; }); }
    } else if (o.state === 'board') { for (const g of o.men) if ((g.wait -= dt) <= 0 && !g.on) { g.on = true; g.path = [ramp]; } o.men = o.men.filter((g) => !(g.on && !g.path.length)); if (!o.men.length) to('hook');
    } else if (o.state === 'hook') { if (here) { o.load = true; burst(f.x, f.y, '#ffc14a', 8, 2, 4); to('leave'); }
    } else if (o.state === 'leave') { if (Math.hypot(f.x - P.SEA[0], f.y - P.SEA[1]) < 1.5) { walker = null; to('away'); TREK.go(o.m.id); flash(QUEST.words.follow); } // from here, the small screen
    } else if (o.state === 'away') { if (!TREK.out() && !taxi) { const now = missions.find((m) => m.id === o.m.id); o.end = now ? now.home : o.m.done; o.ship = craft(P.SEA); o.ship.dir = 4; o.load = true; walker = hero('bb', ...P.SEA); to('drop'); flash(now ? now.back : o.m.over || QUEST.words.back); }
    } else if (o.state === 'drop') { if (here) { o.load = false; walker.z = 0; walker.dir = 2; for (let i = 0; i < 6; i++) puff(f.x + near(1.4), f.y + near(0.8), 0.2, '#8fa3ae', 13); to('land'); }
    } else if (o.state === 'land') { if (here) { to('unload'); o.left = [...TEAM]; }
    } else if (o.state === 'unload') {
      if (o.left.length && o.t > 0.4 + (4 - o.left.length) * 0.6) { const i = 4 - o.left.length; o.men.push(hero(o.left.shift(), ...ramp, [...[...P.CALL].reverse().map(([a, b]) => [a + near(0.25), b + near(0.2)]), [DOOR[0] + near(0.4), DOOR[1] - 0.4], [DOOR[0], DOOR[1] + 0.3]])); if (i === 3 && !tale) { silence(); play(WORLD.flight?.('home') || pick([...QUEST.home(o.m.title), ...(o.end || [])])); } }
      o.men = o.men.filter((g) => g.path.length); if (!o.left.length && o.t > 4.2) to('empty');
    } else { o.men = o.men.filter((g) => g.path.length); if (!o.men.length && Math.hypot(f.x - P.AWAY[0], f.y - P.AWAY[1]) < 1.5) { sortie = null; nextOut = 14 + Math.random() * 10; tell(); } } // empty: it goes home, the last ones walk in
  }

  // ---- the guest: one at a time. They come for a while, stroll between a few places, and talk with whoever is there
  let visitors = [], arrivals = [], settled = false; const STAY = 27e5; // three quarters of an hour each
  function visit(key, [x, y], way = []) { get(key, key); visitors = [{ guest: true, key, id: 'guest:' + key, color: '#ffd24a', x, y, i: P.JOIN, path: [...way, P.WALK[P.JOIN]], rest: 2, dir: 2, walk: 0 }]; }
  function guests() { // who should be here: the last one met on the road, then each in turn, with those a finished film brings (WORLD.guests)
    const met = Object.entries(typeof TREK === 'undefined' ? {} : TREK.met()).filter(([, at]) => Date.now() - at < 8 * 36e5).sort((a, b) => b[1] - a[1]), all = [...met.map(([key]) => ({ key })), ...(WORLD.guests?.() || [])].filter((g, i, l) => l.findIndex((o) => o.key === g.key) === i);
    const want = met.length && Date.now() - met[0][1] < STAY ? all[0] : all[Math.floor(Date.now() / STAY) % (all.length || 1)], here = visitors[0], why = want && WORLD.guests?.().find((g) => g.key === want.key)?.why;
    arrivals = []; if (here && here.key === want?.key) here.why = why; else if (settled && !quiet()) { if ((want || here) && !taxi) arrivals = [want?.key || '']; } else if (want) { visit(want.key, P.WALK[0]); Object.assign(visitors[0], { path: [], i: 0, rest: 3, why }); } else visitors = [];
    settled = true;
  }
  function stroll(g, dt) {
    if (g.path.length) { if (walk(g, ...g.path[0], 2.4 * dt)) g.path.shift(); if (!g.path.length) g.dir = pick([1, 2, 2, 3]); return; }
    if (g.bye || (g.rest -= dt) > 0) return; g.rest = 9 + Math.random() * 14;
    const to = Math.max(0, Math.min(P.WALK.length - 1, g.i + pick([-3, -2, -1, 1, 2, 3])));
    while (g.i !== to) { g.i += Math.sign(to - g.i); g.path.push([P.WALK[g.i][0] + near(0.4), P.WALK[g.i][1] + near(0.3)]); }
  }
  // ---- the statue of the film seen the most (WORLD.statues), and a flame around it for each other one. Built once on each device, and again when it goes one step higher
  let statues = [], flames = [], built = {}; const BUILD = 26; try { built = JSON.parse(localStorage.getItem('monument') || '{}'); } catch { /* private window */ }
  function monuments() {
    const all = WORLD.statues?.() || [], old = statues[0]; flames = all.slice(1, 7);
    statues = all.slice(0, 1).map((s) => { get('hero' + s.rank, 'hero-' + s.rank); const was = old?.id === s.id && old.rank === s.rank && old; return { ...s, statue: true, x: P.STATUE[0], y: P.STATUE[1], t: was ? was.t : (built.v === 2 && built.id === s.id && built.rank >= s.rank) || quiet() ? 0 : BUILD, on: was?.on, party: was?.party || 0 }; });
    if (statues.some((s) => s.t > 0)) get('scaffold', 'scaffold');
  }
  function mason(dt) {
    const s = statues[0]; if (!s) return;
    if (s.party > 0) { if (Math.floor(s.party * 2.4) !== Math.floor((s.party - dt) * 2.4)) burst(s.x + near(3), s.y + near(1), pick(['#ff9a2c', '#5fd0ff', '#a8e02a', '#fff2c4']), 24, 5, 7); s.party -= dt; }
    if (!(s.t > 0) || clock < 5 || !['calm', 'raid'].includes(phase) || !ready('hero' + s.rank)) return;
    if (!s.on) { s.on = true; flash(QUEST.statue.start(s)); }
    s.t -= dt; if (Math.random() < 0.3) { const a = pick([-1, 1]); burst(s.x + a * 1.5, s.y - 0.6, '#ffc14a', 3, 2, 0.9 + 3 * Math.random()); }
    if (s.t <= 0) { s.t = 0; s.party = 6; built = { id: s.id, rank: s.rank, v: 2 }; try { localStorage.setItem('monument', JSON.stringify(built)); } catch { /* private window */ } if (!tale) { silence(); play(QUEST.statue.cheer(s)); } }
  }
  function monument(s) {
    const name = 'hero' + s.rank, pic = img[name], z = P.STATUE[2]; if (!ready(name) || (s.t > 0 && !s.on)) return;
    const [x, y] = px(s.x, s.y, 2.7 * z), w = 10 * S * z, h = 12.5 * S * z, p = s.t > 0 ? 1 - s.t / BUILD : 1;
    if (p < 1) { // from the ground up, inside its scaffold
      const cut = 0.3 + 0.62 * Math.min(1, p * 1.12), n = pic.naturalHeight; ctx.drawImage(pic, 0, n * (1 - cut), pic.naturalWidth, n * cut, x - w / 2, y - h / 2 + h * (1 - cut), w, h * cut); if (ready('scaffold')) { ctx.globalAlpha = Math.min(1, (1 - p) * 14); ctx.drawImage(img.scaffold, x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1; }
      for (const a of [-1, 1]) sprite(painted(s.color), 'units', 12 + (Math.floor(clock * 5 + a) % 2), { x: s.x + a * 2.5 * z, y: s.y - 1.4, dir: a < 0 ? 0 : 4 }); return;
    }
    ctx.drawImage(pic, x - w / 2, y - h / 2, w, h);
    const beat = (i) => (quiet() ? 1 : 0.85 + 0.15 * Math.sin(clock * 13 + i) + 0.1 * Math.sin(clock * 7.3 + i * 2)), at = (dx, dy, dz, c, r, a) => glow(s.x + dx * z, s.y + dy * z, dz * z, c, r * z, a), fire = (dx, dy, dz, r, i, c = '#ff6a1c') => { at(dx, dy, dz, c, r * beat(i), 0.8); at(dx, dy, dz + r * 0.004, '#ff9a2c', r * 0.62 * beat(i), 0.9); at(dx, dy, dz + r * 0.009, '#ffe9a8', r * 0.34 * beat(i), 0.95); if (!quiet() && Math.random() < 0.08) bits.push({ x: s.x + dx * z, y: s.y + dy * z, z: (dz + 0.4) * z, vx: near(0.4), vy: 0, vz: 3.4, t: 0.7, max: 0.7, c: '#ff9a2c', r: 3 }); };
    at(0, -1.3, 4.87, '#ff7a0c', 92, 0.34 + (quiet() ? 0 : 0.12 * Math.sin(clock * 1.7) + 0.05 * Math.sin(clock * 5.3))); for (const e of [-1, 1]) fire(e * 1.05, 0.39, 6.2, 40, e + 7); // the porthole of the helmet (statue.py), its two chimneys
    flames.forEach((f, i) => { const a = ([4, 5, 3, 0, 2, 1][i] * Math.PI) / 3; fire(2.62 * Math.cos(a), 2.62 * Math.sin(a), 0.75, 46, i + 1, f.color); });
    if (chosen === 'statue:' + s.id) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(...px(s.x, s.y), 158 * z, 106 * z, 0, 0, 7); ctx.stroke(); }
  }
  /** The expedition sends somebody back. */
  const welcome = () => { guests(); };

  // ---- small talk: WORLD.chats gives short exchanges, and each line is said by somebody who is really there
  let bubbles = [], script = [], hush = 4, heard = [];
  const silence = () => { bubbles = []; script = []; hush = 1.5; tale = false; };
  const beside = (o, list) => list.filter((v) => v !== o).sort((a, b) => far(a, o) - far(b, o))[0];
  /** The operator answers from her corner. */
  const voice = () => ({ voice: true, off: true, color: '#56c7ea' });
  const nameOf = (who, o) => { const n = WORLD.names; return !n || !o ? '' : o.guest ? QUEST.by[o.key] : o.hero ? QUEST.names[o.hero] : o.hive ? WORLD.words.mother : o.soul ? `${o.soul.first}, ${o.tag}` : o.home && GUARD.includes(o.home) ? n.men[GUARD.indexOf(o.home)] || '' : n[who] || (o.tag && units.has(o.id) ? o.tag : ''); };
  /** Who says a line: m0, m1... (the guards by name), "radio" (the operator), "lead" and "pilot" (the squad), "skri", "guard" and "guard2" (two neighbours), "tank", "bug", "bug2", or the id of an agent, a rented machine or a parked one. Gives a function: where they are now, or nothing. */
  function cast(who, crew) {
    const one = (o, list) => o && (() => (list().includes(o) ? o : null)), men = guards.filter((g) => !g.tank);
    if (who === 'guard') return one(crew.guard = pick(men), () => guards);
    if (who === 'guard2') return one(crew.guard && beside(crew.guard, men), () => guards);
    if (who === 'tank') return one(guards.find((g) => g.tank), () => guards);
    if (who === 'bug') return one(crew.bug = pick(foes), () => foes);
    if (who === 'bug2') return one(crew.bug && beside(crew.bug, foes), () => foes);
    if (/^m\d$/.test(who)) { const home = GUARD[+who[1]]; return () => (['calm', 'raid'].includes(phase) ? guards.find((g) => g.home === home) || { home, off: true } : null); } // a guard with a name, at the same post; the others are on patrol: they speak on the radio
    if (who === 'skri') return () => foes.find((f) => f.type === 'z') || foes[0];
    if (who === 'skri2') return () => foes.filter((f) => f.type === 'z')[1] || foes[1];
    if (who === 'radio') return voice;
    if (who === 'lead') return () => sortie?.men[0] || flying()[0];
    if (who === 'pilot') return () => flying()[0];
    if (KIND[who]) return () => (who === 'bb' ? walker : sortie?.men.find((g) => g.hero === who));
    if (who.startsWith('pad:')) return () => { const g = garage.find((t) => 'pad:' + t.key === who); return g ? { pad: true, off: true, tag: g.tag || g.name, color: g.color } : null; }; // the parked robots have no place on the picture, only a voice
    if (who.startsWith('g:')) return () => visitors.find((g) => 'g:' + g.key === who);
    if (who.startsWith('vast:')) return () => (many() ? hive : null) || fleet.find((f) => f.id === who && f.x != null);
    return () => { const u = units.get(who); return u && !u.leaving && (u.hidden || !(u.inside > 0)) ? u : null; };
  }
  let tale = false, nextTale = 9; // the story (WORLD.tale): one scene, some small talk, the next scene
  function play(exchange, story) {
    const crew = {}, l = exchange.map(([who, text, hold = 0]) => ({ role: who, who: cast(who, crew), text, hold, story, max: story ? 2.6 + text.length * 0.065 : 2.4 + text.length * 0.06 }));
    if (!l.length || l.some((x) => !x.who?.())) return false;
    l.forEach((x, i) => { x.wait = (i ? l[i - 1].max * 0.96 : 0) + x.hold; }); script = l; tale = !!story; return true; // the answer comes while the question can still be read
  }
  const chats = () => WORLD.chats?.({ phase, foes: foes.length > 0, night: dark() > 0.6, guests: visitors.filter((g) => !quiet()).map((g) => ({ key: g.key, why: g.why })), statues: statues.filter((s) => !s.t) }) || [];
  function chatter(dt) {
    if (script.length || bubbles.length) AIR.take('base'); else { AIR.free('base'); if (AIR.busy('base')) return; } // the expedition is talking: one conversation at a time
    for (const b of bubbles) b.t -= dt;
    bubbles = bubbles.filter((b) => b.t > 0 && b.who());
    if (script.length) { if ((script[0].wait -= dt) <= 0) { if (script[0].who()) { const b = script.shift(); bubbles.push({ ...b, t: b.max, name: b.story || b.who().home || b.who().guest || b.who().soul || b.who().hive ? nameOf(b.role, b.who()) : '' }); if (b.story && !script.length) { WORLD.told?.(); nextTale = clock + 24 + Math.random() * 14; tell(); } } else if (script[0].wait < -5) { script = []; tale = false; } } return; } // out of sight for a moment: the answer waits a little
    if (bubbles.length) return;
    tale = false; if ((hush -= dt) > 0) return;
    if (WORLD.tale && clock > nextTale) { nextTale = clock + 6; const l = WORLD.tale({ phase, foes: foes.length > 0, tall: !!P.end }); if (l && play(l, true)) return; }
    hush = (P.end ? 9 : 3.5) + Math.random() * 5;
    const groups = chats().filter((g) => g.length);
    for (let i = 0; i < 8 && groups.length; i++) { const e = pick(pick(groups)), key = e.map((x) => x[1]).join(); if (!heard.includes(key) && play(e)) { heard = [...heard.slice(-14), key]; return; } }
  }

  // ---- drawing
  const glows = {}, tints = {};
  function glow(x, y, z, color, r, a) {
    if (a <= 0 || r <= 0) return;
    glows[color] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(0.18, color); f.addColorStop(1, color + '00'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return c; })();
    const [u, v] = px(x, y, z);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(glows[color], u - r, v - r, 2 * r, 2 * r);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  /** The workers' yellow paint, in the colour of a project: made once per colour, in the browser. */
  function painted(color) {
    if (!color) return img.units;
    return tints[color] ||= (() => {
      const c = document.createElement('canvas'); c.width = img.units.naturalWidth; c.height = img.units.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img.units, 0, 0);
      const im = g.getImageData(0, 0, c.width, c.height), d = im.data, [R, G, B] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255), top = Math.max(R, G, B);
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const r = d[i], G0 = d[i + 1], b = d[i + 2], v = r, paint = r > b + 6 ? Math.min(1, Math.max(0, (r - b) / (r + 1) - 0.3) * 4) * Math.min(1, Math.max(0, (G0 - b) / (r - b) - 0.4) * 9) : 0;
        if (paint) { const l = v * 1.08; d[i] += ((R / top) * l - r) * paint; d[i + 1] += ((G / top) * l - G0) * paint; d[i + 2] += ((B / top) * l - b) * paint; }
      }
      g.putImageData(im, 0, 0); return c;
    })();
  }
  /** 0 by day, 1 by night, in between at dawn and dusk. window.BASE_HOUR = 23 to try. */
  const dark = () => { const d = new Date(), h = window.BASE_HOUR ?? d.getHours() + d.getMinutes() / 60; return h >= 21.5 || h < 6 ? 1 : h >= 18.5 ? (h - 18.5) / 3 : h < 8 ? (8 - h) / 2 : 0; };
  /** A place on a line given in pixels of the map, t from 0 to 1. */
  const along = (line, t) => { const k = t * (line.length - 1), i = Math.min(line.length - 2, Math.floor(k)), f = k - i, X = line[i][0] + (line[i + 1][0] - line[i][0]) * f, Y = line[i][1] + (line[i + 1][1] - line[i][1]) * f; return [(X - W / 2) / S, (H / 2 - Y) / (S * SIN)]; };
  // the pictures of the building sites: one strip 420 px high for the three, the middle of a site 213.46 px from its top
  const strip = (pic, i, x, y) => ctx.drawImage(pic, 25 + i * 350, 0, 350, 420, Math.round(x - 175), Math.round(y - 213.46), 350, 420);
  function sprite(sheet, kind, col, u, alpha = 1, zoom = 1) {
    const [cols, size, z] = ARMY[kind], n = img[kind].naturalWidth / cols, [x, y] = px(u.x, u.y, z + (u.z || 0)), w = size * S * zoom;
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.drawImage(sheet, col * n, u.dir * n, n, n, x - w / 2, y - w / 2, w, w); ctx.globalAlpha = 1;
  }
  const shadow = (u, r) => { const [x, y] = px(u.x, u.y); ctx.fillStyle = '#0007'; ctx.beginPath(); ctx.ellipse(x + r * 0.2, y + 3, r, r * 0.42, 0, 0, 7); ctx.fill(); };
  /** A name; for a building site, a second line and a bar. It moves up until it covers no other one, and stays inside the picture. */
  function label(taken, text, x, y, color, sub, more) {
    const f = Math.min(16 / view.k, Math.max(20, (P.end ? 10 : 11) / view.k)), font = (n) => { ctx.font = `${n} "Roboto Condensed","DejaVu Sans Condensed",sans-serif`; };
    ctx.textAlign = 'center'; font(`700 ${f}px`); let w = ctx.measureText(text).width;
    if (sub) { font(`600 ${f * 0.86}px`); w = Math.max(w, ctx.measureText(sub).width); }
    w += f * 0.9; const under = sub ? f * 1.12 : 0, high = f * 1.45 + under + (more != null ? f * 0.5 : 0); y -= under + f * 1.18;
    x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x)); y = Math.max(4, y);
    for (let i = 0; i < 8; i++) { const hit = taken.find((t) => Math.abs(t.x - x) < (t.w + w) / 2 + 3 && y < t.y + t.h + 3 && y + high > t.y - 3); if (!hit) break; if (hit.y - high - 4 < 4) { y = hit.y + hit.h + 4; break; } y = hit.y - high - 4; }
    taken.push({ x, y, w, h: high }); const base = y + f * 1.18;
    ctx.fillStyle = '#070b0ed9'; ctx.fillRect(x - w / 2, y, w, high); ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, f * 0.22, high);
    font(`700 ${f}px`); ctx.fillStyle = '#f2f6f8'; ctx.fillText(text, x + f * 0.1, base);
    if (sub) { font(`600 ${f * 0.86}px`); ctx.fillStyle = '#c3ced4'; ctx.fillText(sub, x + f * 0.1, base + under); }
    if (more != null) { const b = base + under + f * 0.34; ctx.fillStyle = '#26323a'; ctx.fillRect(x - w / 2 + f * 0.5, b, w - f * 0.8, f * 0.3); ctx.fillStyle = color; ctx.fillRect(x - w / 2 + f * 0.5, b, ((w - f * 0.8) * more) / 100, f * 0.3); }
  }
  /** On a computer only: who an agent or a ship is and what it does, in a few small words without a frame. No room for it: it is not written (a name never covers another one, and never jumps). */
  function whisper(taken, text, x, y, color) {
    const f = Math.min(13 / view.k, Math.max(15, 9.5 / view.k)); ctx.font = `600 ${f}px "Roboto Condensed","DejaVu Sans Condensed",sans-serif`; ctx.textAlign = 'center';
    const w = ctx.measureText(text).width + f, high = f * 1.3; x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x)); y = Math.max(4, y - high);
    if (taken.some((t) => Math.abs(t.x - x) < (t.w + w) / 2 && y < t.y + t.h && y + high > t.y)) return;
    taken.push({ x, y, w, h: high }); const base = y + f; ctx.globalAlpha = 0.88; ctx.lineJoin = 'round'; ctx.lineWidth = f * 0.32; ctx.strokeStyle = '#05090ccc'; ctx.strokeText(text, x + f * 0.3, base); ctx.fillStyle = '#dfe8ec'; ctx.fillText(text, x + f * 0.3, base);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x - w / 2 + f * 0.38, base - f * 0.34, f * 0.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  /** Who is speaking: three dots above them. The words are beside their face, in the corner of the operator (relay). */
  function mark(b) {
    const o = b.who(); if (!o || o.voice || o.off || o.hidden) return;
    const f = (P.end ? 13 : 12) / view.k, up = o.type ? (o.type === 'b' ? 4 : 1.9) : o.hive ? 3 : o.z != null ? o.z + 2.2 : o.tank ? 2.3 : 2.6, [x, y] = px(o.x, o.y, up);
    ctx.fillStyle = o.type ? '#c9f27a' : '#f2f7fa'; ctx.beginPath(); ctx.ellipse(x, y - f * 0.7, f * 0.95, f * 0.62, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - f * 0.3, y - f * 0.2); ctx.lineTo(x, y + f * 0.25); ctx.lineTo(x + f * 0.3, y - f * 0.2); ctx.fill();
    ctx.fillStyle = '#0e171c'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (i - 1) * f * 0.46, y - f * 0.7 - Math.max(0, Math.sin(clock * 9 - i)) * f * 0.18, f * 0.15, 0, 7); ctx.fill(); }
  }
  /** On a phone, no name over the picture: a small round mark, its ring is the progress. The name comes when it is touched. */
  function badge(taken, text, x, y, color, pct) {
    const r = 13 / view.k; y = Math.max(r + 4, y - r); taken.push({ x, y: y - r, w: 2 * r, h: 2 * r }); ctx.fillStyle = '#070b0ee0'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = r * 0.24; ctx.strokeStyle = '#33424c'; ctx.beginPath(); ctx.arc(x, y, r * 0.88, 0, 7); ctx.stroke();
    ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(x, y, r * 0.88, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (pct ?? 100)) / 100); ctx.stroke(); ctx.fillStyle = '#f2f6f8'; ctx.textAlign = 'center'; ctx.font = `700 ${r * (text.length > 2 ? 0.72 : 0.92)}px "Roboto Condensed","DejaVu Sans Condensed",sans-serif`; ctx.fillText(text, x, y + r * 0.32);
  }
  let hers = null, hersAt = -9, hover = 0, pokes = {};
  /** The corner taken by the operator, in pixels of the map. Read twice a second at most. */
  function corner() {
    if (Math.abs(clock - hersAt) > 0.5 && radio.offsetWidth) { const a = ground.querySelector('.portrait'), x1 = a.offsetLeft, x2 = radio.offsetLeft + radio.offsetWidth, y = Math.min(a.offsetTop, radio.offsetTop); hersAt = clock; hers = { x: ((x1 + x2) / 2 - view.dx) / view.k, y: y / view.k, w: (x2 - x1) / view.k, h: (ground.clientHeight - y) / view.k }; }
    return hers ? [hers] : [];
  }
  const land = (name, c = ctx) => c.drawImage(scene(name), 0, 0, W, H);
  const veil = document.createElement('canvas');
  function cover() { // the ruins, uncovered around each building that fell
    if (!ready('ruins')) return;
    veil.width = W / 2; veil.height = H / 2;
    const left = phase === 'rebuild' ? Math.max(0, 1 - since / 4.5) : 1; // what is rebuilt comes back little by little
    if (phase === 'fallen' || all()) { ctx.globalAlpha = phase === 'siege' ? 1 : left; if (phase !== 'siege' || fell.every((f) => f.r > 38)) { land('ruins'); ctx.globalAlpha = 1; return; } ctx.globalAlpha = 1; }
    if (!fell.length) return;
    const g = veil.getContext('2d'); g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    for (const f of fell) { const [x, y] = px(f.x, f.y, 0.8), r = Math.max(1, f.r * S), c = g.createRadialGradient(x, y, r * 0.55, x, y, r); c.addColorStop(0, '#000'); c.addColorStop(1, '#0000'); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    ctx.globalAlpha = left; ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(veil, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; // the building is gone, then what is left of it
    g.globalCompositeOperation = 'source-in'; land('ruins', g); ctx.drawImage(veil, 0, 0, W, H); ctx.globalAlpha = 1;
  }
  /** Behind the platform: the planet and the stars. They move less than the platform when the camera does. */
  function void_(wide, high, ratio, fit) {
    ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (ready('sky')) { const w = img.sky.naturalWidth, h = img.sky.naturalHeight, z = 1 + (view.k / fit - 1) * 0.22, s = Math.max(wide / w, high / h) * 1.06 * z, u = wide - w * s, v = high - h * s; ctx.drawImage(img.sky, P.end ? u * 0.24 : Math.max(u, view.dx * 0.16), Math.min(0, Math.max(v, v * 0.7 + view.dy * 0.1)), w * s, h * s); }
    ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, wide, high); ctx.restore();
  }
  /** The camera: the whole base; closer on the one who speaks or on the ship that comes and goes, when it is left alone (Auto); closer on what was touched; or where the hand puts it. */
  const CAM = (() => {
    let c = null, hand = null, auto = true, held = 0, what = null; try { auto = localStorage.getItem('cam') !== 'wide'; } catch { /* private window */ }
    const spot = (o, up = 1) => { const [x, y] = px(o.x, o.y, (o.z || 0) + up); return { x, y }; };
    function touched() { if (!chosen) return null; const g = visitors.find((v) => v.id === chosen), u = units.get(chosen), f = fleet.find((x) => x.id === chosen && x.x != null), i = /^site\d$/.test(chosen) ? +chosen[4] : -1; const o = g || (u && !u.hidden ? u : null) || f || (chosen === 'mother' && hive) || (i >= 0 && { x: SITES[i][0], y: SITES[i][1] }); return o ? { ...spot(o), z: chosen === 'mother' || i >= 0 ? 1.5 : 1.8 } : null; }
    function event() {
      if (phase === 'siege' || phase === 'fallen' || phase === 'rebuild') return null;
      const o = bubbles.at(-1)?.who(); if (o && !o.off && !o.hidden && o.x != null) return { ...spot(o), z: o.hive ? 1.2 : 1.35, on: bubbles.at(-1) };
      const s = sortie && !['away', 'come', 'empty'].includes(sortie.state) ? sortie : taxi?.state === 'back' ? taxi : null, f = s?.ship; if (f && deck(f.x, f.y)) return { ...spot(f, 0), z: 1.28, on: s };
      return null;
    }
    return {
      get auto() { return auto; }, get near() { return c && c.z > 1.04; }, get hand() { return !!hand; },
      step(dt) {
        let to = hand || touched(); if (!to && auto) { const e = event(); if (e) { what = e; held = 4; } else if ((held -= dt) < 0) what = null; to = what; }
        to ||= { x: W / 2, y: H / 2, z: 1 }; c ||= { ...to }; const e = 1 - Math.exp(-dt * (hand ? 9 : 1.2)); for (const k of ['x', 'y', 'z']) c[k] += (to[k] - c[k]) * e;
      },
      view(wide, high, fit) { if (quiet() || !c) return { k: fit, dx: (wide - W * fit) / 2, dy: (high - H * fit) / 2 }; const k = fit * Math.max(1, c.z); return { k, dx: Math.min(0, Math.max(wide - W * k, wide * 0.53 - c.x * k)), dy: Math.min(0, Math.max(high - H * k, high * 0.44 - c.y * k)) }; },
      zoom(by) { const z = Math.min(3, Math.max(1, (hand || c || { z: 1 }).z * by)); hand = z < 1.05 ? null : { x: c?.x ?? W / 2, y: c?.y ?? H / 2, z }; if (!hand) { what = null; held = 0; chosen = ''; tell(); } },
      drag(dx, dy) { if (!hand) hand = { ...c }; const m = 0.5 / hand.z; hand.x = Math.min(W * (1 - m), Math.max(W * m, hand.x - dx / view.k)); hand.y = Math.min(H * (1 - m), Math.max(H * m, hand.y - dy / view.k)); },
      go(x, y) { hand = { x, y, z: Math.max(1.6, c?.z || 1) }; }, free() { hand = null; },
      flip() { auto = !auto; hand = null; what = null; try { localStorage.setItem('cam', auto ? 'auto' : 'wide'); } catch { /* private window */ } },
      reset() { c = null; hand = null; what = null; },
    };
  })();
  /** When the camera is close: the whole platform, very small, and what is on the screen. */
  const mini = () => { const w = canvas.clientWidth, n = P.end ? 58 : Math.min(170, w * 0.15), h = (n * H) / W; return { x: w - n - 10, y: P.end ? 40 : canvas.clientHeight - h - 10, w: n, h }; };
  function chart(ratio) {
    const m = mini(), k = m.w / W; ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.fillStyle = '#04080be6'; ctx.fillRect(m.x - 3, m.y - 3, m.w + 6, m.h + 6); ctx.drawImage(scene(phase === 'fallen' && ready('ruins') ? 'ruins' : 'map'), m.x, m.y, m.w, m.h); ctx.strokeStyle = '#4b5d69'; ctx.lineWidth = 2; ctx.strokeRect(m.x - 3, m.y - 3, m.w + 6, m.h + 6);
    const dot = (o, c, r = 2) => { const [x, y] = px(o.x, o.y); ctx.fillStyle = c; ctx.fillRect(m.x + x * k - r, m.y + y * k - r, 2 * r, 2 * r); };
    if (phase !== 'fallen') { for (const u of units.values()) if (!u.hidden && !(u.inside > 0)) dot(u, u.color || '#dfe8ec'); for (const g of guards) dot(g, '#7be08a', 1.5); for (const g of visitors) dot(g, '#ffd24a'); } for (const f of foes) dot(f, '#ff4a2a', f.type === 'b' ? 3 : 1.5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(m.x - (view.dx / view.k) * k, m.y - (view.dy / view.k) * k, (canvas.clientWidth / view.k) * k, (canvas.clientHeight / view.k) * k);
  }
  /** shot: another canvas that looks at one place of the base, for the small films. */
  function draw(shot) {
    if (shot) { const mine = [ctx, view]; ctx = shot.ctx; try { paint(shot); } finally { [ctx, view] = mine; } } else paint();
  }
  function paint(shot) {
    const canvas = shot?.canvas || own, wide = canvas.clientWidth, high = canvas.clientHeight, ratio = Math.min(2, devicePixelRatio || 1, (P.end ? 1100 : 2000) / (wide || 1));
    if (!wide || !ready('map') || !ready('units')) return;
    if (canvas.width !== Math.round(wide * ratio) || canvas.height !== Math.round(high * ratio)) { canvas.width = Math.round(wide * ratio); canvas.height = Math.round(high * ratio); }
    const still = quiet(), alive = phase !== 'fallen', broken = (x, y) => phase === 'fallen' || (!(phase === 'rebuild' && since > 3) && fell.some((f) => Math.hypot(f.x - x, f.y - y) < f.r)), fit = Math.max(wide / W, high / H);
    if (shot) { const k = Math.max(fit, wide / (shot.units * S)), [x, y] = px(...shot.at, 1.4); view = { k, dx: Math.min(0, Math.max(wide - W * k, wide * 0.52 - x * k)), dy: Math.min(0, Math.max(high - H * k, high * 0.36 - y * k)) }; } else view = CAM.view(wide, high, fit);
    const k = view.k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(k * ratio, 0, 0, k * ratio, view.dx * ratio, view.dy * ratio);
    const wash = (color) => { ctx.fillStyle = color; ctx.fillRect(-view.dx / k, -view.dy / k, wide / k, high / k); };
    if (alive || !ready('ruins')) land('map');
    if (alive) {
      sites.forEach((s, i) => { const n = 's' + s.stage; if (s.stage && !(s.lift > 0) && ready(n)) { const [x, y] = px(...SITES[i]); strip(scene(n), i, x, y); } });
    }
    for (const s of stains) { const [x, y] = px(s.x, s.y), r = 34 * (s.r || 1); ctx.globalAlpha = Math.min(0.6, s.t / 12); ctx.fillStyle = s.c; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    cover();
    void_(wide, high, ratio, fit);
    const night = dark(); if (night > 0) wash(`rgba(4,10,26,${0.26 * night})`); // the hour where you are: darker by night, the lights stand out
    // lamps, beacons, steam, fires
    const slow = still ? 0.6 : 0.5 + 0.5 * Math.sin(clock * 2.4), lamp = (x, y, c, a) => !broken(x, y) && glow(x, y, 1.8, c, 40, a);
    for (const [x, y] of P.LAMPS) lamp(x, y, '#ff9a2c', 0.55 + 0.12 * slow + 0.3 * night);
    for (const [x, y] of P.BLUE) lamp(x, y, '#35b6ff', 0.6 + 0.3 * night);
    for (const [i, [x, y]] of GEMS.entries()) glow(x, y, 0.9, '#35b6ff', 62, 0.2 + (still ? 0 : 0.14 * Math.sin(clock * 1.7 + i)));
    if (!broken(...P.CMD)) { glow(P.CMD[0] - 2.4, P.CMD[1] + 1, 5.55, '#ff3a20', 26, still || clock % 1.6 < 0.25 ? 1 : 0.1); glow(DOOR[0], DOOR[1] + 1.9, 1.3, '#ff9a2c', 60, 0.35 + 0.15 * slow); }
    glow(...NEST, 0.4, '#a8e02a', 70, 0.25 + 0.2 * slow);
    sites.forEach((s, i) => { const [x, y] = SITES[i]; if (!broken(x, y)) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) glow(x + a * 2.9, y + b * 2.25, 0.7, s.color, s.stage ? 32 : 18, !s.stage || still ? 0.6 : (clock * 1.5 + a + b) % 2 < 1 ? 1 : 0.25); });
    const burning = phase === 'fallen' ? PREY : fell;
    for (const [i, f] of burning.entries()) { const [x, y] = f.x == null ? f : [f.x, f.y]; for (const [a, b] of [[-0.9, 0.3], [0.8, -0.4]]) glow(x + a, y + b, 0.7, '#ff6a1c', 46 + (still ? 0 : 16 * Math.sin(clock * 9 + i * 2 + a)), 0.5); if (!still && Math.random() < 0.05) puff(x + near(1), y, 1, '#1d1815', 16); }
    if (!still && phase === 'siege' && PREY[fell.length] && since > 8 && Math.random() < 0.3) { const [x, y, r] = PREY[fell.length]; puff(x + near(r * 0.5), y, 1.5, '#2a221e', 14); burst(x + near(r * 0.6), y + near(r * 0.4), '#ff9a2c', 2, 2, 1.4); }
    if (alive && !still && units.size && !broken(...P.PLANT)) { // energy runs from the plant to the command post, faster when more agents work
      for (let i = 0, n = Math.min(7, 2 + units.size); i < n; i++) { const t = (clock * 0.16 + i / n) % 1, [x, y] = along(P.PIPE, t); glow(x, y, 0, '#ffb52a', 20, 0.9 * Math.sin(t * Math.PI)); }
    }
    if (alive && !broken(...P.RADAR) && ready('dish')) { const [x, y] = px(...P.RADAR, 2.2), i = still ? 2 : Math.floor(clock * 2.2) % 16; ctx.drawImage(img.dish, (i % 8) * 220, Math.floor(i / 8) * 220, 220, 220, x - 110, y - 110, 220, 220); } // the radar turns while the page is alive
    if (alive) { if (!many()) for (let i = 0; i < 4; i++) { const [x, y] = pad(i); if (!broken(x, y)) for (let k = 0; k < 6; k++) glow(x + 1.86 * Math.cos((k * Math.PI) / 3), y + 1.86 * Math.sin((k * Math.PI) / 3), 0.5, k % 2 ? '#35b6ff' : '#ff9a2c', 16, still || (clock * 1.4 + k / 6) % 1 < 0.4 ? 0.85 : 0.2); } ships(false); }
    // everybody, from the back to the front
    const all = [...(alive ? [...units.values()].filter((u) => !u.hidden) : []), ...guards, ...(sortie?.men || []), ...(walker && alive ? [walker] : []), ...(alive ? visitors : []), ...statues, ...foes].sort((a, b) => b.y - a.y);
    for (const u of all) {
      if (u.inside > 0) continue;
      if (u.statue) { monument(u); continue; }
      if (u.guest) { if (ready(u.key)) { shadow(u, 38); if (u.id === chosen) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(...px(u.x, u.y), 46, 25, 0, 0, 7); ctx.stroke(); } sprite(img[u.key], u.key, u.path.length ? Math.floor(u.walk * 2.2) % 4 : 0, u); } continue; }
      if (u.type) { // the swarm
        if (!ready(u.type)) continue;
        const n = ARMY[u.type][0]; shadow(u, u.type === 'b' ? 90 : 42);
        sprite(img[u.type], u.type, u.bite > 0 && u.type !== 'z' ? n - 1 : Math.floor(u.walk * (u.type === 'b' ? 1.6 : 2.6)) % (u.type === 'z' ? 4 : n - 1), u); continue;
      }
      if (u.hero) { // the squad of the expedition; its walker is too tall for the ship, it hangs under it
        const kind = KIND[u.hero]; if (!ready(kind)) continue; shadow(u, kind === 'bb' ? 78 - u.z * 6 : 36); if (u.z > 0) { ctx.strokeStyle = '#1a2126'; ctx.lineWidth = 5; for (const a of [-0.5, 0.5]) { ctx.beginPath(); ctx.moveTo(...px(u.x + a, u.y, u.z + 3)); ctx.lineTo(...px(u.x + a * 0.6, u.y, u.z + 4.6)); ctx.stroke(); } }
        sprite(img[kind], kind, u.path.length ? Math.floor(u.walk * 2.2) % 4 : 0, u, 1, kind === 'bb' ? 0.82 : 1); continue;
      }
      if (u.home) { // the guards
        const kind = u.tank ? 'k' : 'm'; if (!ready(kind)) continue;
        shadow(u, u.tank ? 74 : 36); sprite(img[kind], kind, u.tank ? +(u.kick > 0) : u.busy > 0 ? 4 + +(u.kick > 0) : Math.floor(u.walk * 2.2) % 4, u);
        if (u.kick > 0) { const a = (-u.dir * Math.PI) / 4, r = u.tank ? 2.2 : 1.35; glow(u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, 1.05, '#ffd24a', u.tank ? 70 : 34, 0.95); } continue;
      }
      const [gx, gy] = px(u.x, u.y); shadow(u, 40);
      if (u.id === chosen || u.color) { ctx.strokeStyle = u.id === chosen ? '#ffffff' : u.color; ctx.lineWidth = u.id === chosen ? 6 : 4; ctx.beginPath(); ctx.ellipse(gx, gy, 46, 25, 0, 0, 7); ctx.stroke(); }
      sprite(painted(u.color), 'units', u.work > 0 ? 12 + (Math.floor(clock * 5) % 2) : { '': 0, crystal: 4, gas: 8 }[u.load || ''] + (u.path?.length ? Math.floor(u.walk * 2.2) % 4 : 0), u);
      if (u.work > 0) { const a = (-u.dir * Math.PI) / 4; glow(u.x + Math.cos(a) * 1.2, u.y + Math.sin(a) * 1.2, 0.95, u.place === 'gem' ? '#35b6ff' : '#ffb52a', still ? 40 : 30 + Math.random() * 22, 0.75); }
      for (let i = 0; i < Math.min(SOME.helpers, u.helpers || 0); i++) { const a = clock * 1.6 + (i * 6.28) / Math.min(SOME.helpers, u.helpers), [x, y] = px(u.x + Math.cos(a) * 1.7, u.y + Math.sin(a) * 1.7, 2.4 + 0.15 * Math.sin(clock * 3 + i)); if (ready('drone')) ctx.drawImage(img.drone, x - 48, y - 48, 96, 96); }
    }
    sites.forEach((s, i) => { // finished: its building leaves
      if (!(s.lift > 0) || !ready('fly')) return;
      const t = 6 - s.lift, up = 14 * t * t, [x, y] = SITES[i];
      for (const a of [-2, 0, 2]) glow(x + a, y - 0.4, up / (S * COS) + 0.3, '#ff9a2c', 60 + Math.random() * 30, 0.9);
      strip(img.fly, i, px(x, y)[0], px(x, y)[1] - up);
      if (Math.random() < 0.7) puff(x + near(2.5), y - 0.8, 0.2, '#c9a98a');
    });
    if (!still && alive && Math.random() < 0.12 && !broken(...P.PLANT)) puff(P.PLANT[0] - pick([1.55, 0.6]), P.PLANT[1] + 0.7, 3.7, '#9fc98a');
    if (alive) ships(true);
    for (const s of shots) {
      const [x1, y1] = px(s.a.x, s.a.y, 1), [x2, y2] = px(s.b.x, s.b.y, 0.6);
      if (s.spit) { const t = 1 - s.t / s.max; glow(s.a.x + (s.b.x - s.a.x) * t, s.a.y + (s.b.y - s.a.y) * t, 1.2 + Math.sin(t * 3.14) * 1.4, '#a8e02a', 26, 1); continue; }
      ctx.strokeStyle = s.big ? '#ffd9a0' : '#ffe06a'; ctx.lineWidth = s.big ? 6 : 3; ctx.globalAlpha = 0.85; ctx.setLineDash(s.big ? [] : [22, 26]); ctx.lineDashOffset = Math.random() * 40; ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * 0.12, y1 + (y2 - y1) * 0.12); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    bits = bits.filter((b) => b.t > 0).slice(-420);
    for (const b of bits) {
      const [x, y] = px(b.x, b.y, b.z), a = b.t / b.max;
      if (b.puff) { ctx.globalAlpha = a * 0.34; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, y, b.r + (1 - a) * 30, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } else glow(b.x, b.y, b.z, b.c, b.flash ? b.r * (1.6 - a * 0.6) : b.r * 3, a);
    }
    // names last, short: the three projects, and the one that is touched or that speaks
    const taken = shot || still ? [] : corner(), voiced = shot ? null : bubbles.at(-1)?.who();
    if (alive && phase !== 'rebuild' && !shot) {
      const put = (...what) => label(taken, ...what), named = (o) => o.id === chosen || o === voiced;
      sites.forEach((s, i) => { if (broken(...SITES[i]) || (!s.title && !s.busy && chosen !== 'site' + i && !(s.lift > 0))) return; const on = chosen === 'site' + i, [x, y] = px(SITES[i][0], SITES[i][1], ROOF[s.stage] + 0.4), pct = s.pct == null ? '' : ` ${s.pct} %`;
        if (P.end && !on && !(s.lift > 0)) return s.title && badge(taken, s.pct == null ? '…' : String(s.pct), ...px(SITES[i][0] + 2.3, SITES[i][1] - 2.4, 0.2), s.color, s.pct ?? 0); put(s.lift > 0 ? WORLD.words.done : s.tag + pct, x, y, s.color, on ? [s.team, s.more ? `+${s.more}` : ''].filter(Boolean).join(' · ') : '', s.lift > 0 || s.pct == null ? null : s.pct); });
      for (const f of fleet) if (f.x != null && named(f)) put(f.tag, ...px(f.x, f.y, f.z + 2.2 * f.size), f.color, f.sub, f.pct);
      if (hive && many() && hive.z < 3) { const [x, y] = px(hive.x, hive.y, hive.z), w = WORLD.hive(); if (chosen === 'mother') put(w.tag, x, y + 190, '#8fe6ff', w.sub); else badge(taken, String(fleet.length), x + 205, y + 74, '#8fe6ff', (100 * fleet.filter((f) => f.state === 'work').length) / fleet.length); }
      for (const g of visitors) if (named(g)) put(QUEST.by[g.key], ...px(g.x, g.y, 2.9), '#ffd24a');
      for (const u of units.values()) if (!(u.inside > 0) && !u.hidden && named(u)) put(u.soul && !P.end ? `${u.soul.first} · ${u.tag}` : u.tag, ...px(u.x, u.y, 2.75), u.color || '#9fb0ba');
      if (!P.end) { // the others, very small
        const brief = (...l) => l.filter(Boolean).join(' · ');
        for (const f of fleet) if (f.x != null && !named(f)) whisper(taken, brief(f.tag, f.pct == null ? f.sub : `${f.pct} %`), ...px(f.x, f.y, f.z + 2 * f.size), f.color);
        if (hive && many() && hive.z < 3 && chosen !== 'mother') { const w = WORLD.hive(); whisper(taken, brief(w.tag, w.sub), px(hive.x, hive.y, hive.z)[0], px(hive.x, hive.y, hive.z)[1] + 190, '#8fe6ff'); }
        for (const u of units.values()) if (!(u.inside > 0) && !u.hidden && !named(u)) whisper(taken, brief(u.tag, u.brief), ...px(u.x, u.y, 2.6), u.color || '#9fb0ba');
      }
    }
    if (!shot && !still && bubbles.length) mark(bubbles.at(-1));
    if (phase === 'siege' || (trouble.big && phase === 'raid')) wash(`rgba(255,50,20,${0.04 + 0.05 * slow})`);
    if (!shot && !still && CAM.near) chart(ratio);
  }

  // ---- time
  /** Who is shown when there are too many of them: those who build first, three to a site. */
  function crowd() {
    const n = {}, l = [...units.values()].sort((a, b) => (b.job === 'site') - (a.job === 'site') || (a.id < b.id ? -1 : 1)); let all = 0;
for (const u of l) { const key = u.job + u.site, home = Math.hypot(u.x - DOOR[0], u.y - DOOR[1]) < 1.2; n[key] = (n[key] || 0) + 1; const hide = u.id !== chosen && (n[key] > 3 || all >= SOME.crew); if (!hide) all++; if (!u.seen || home || u.id === chosen) u.hidden = hide; u.seen = true; } // they come and go by the door
  }
  function tick(dt) {
    clock += dt; crowd(); CAM.step(dt); story(dt); post(); sail(dt); mission(dt); mason(dt);
    for (const g of visitors) stroll(g, dt);
    for (const u of [...units.values()]) step(u, dt);
    fight(dt); chatter(dt);
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (!b.puff && !b.flash) b.vz -= 7 * dt; }
    for (const s of sites) if (s.lift > 0) s.lift -= dt;
  }
  /** Work mode: nothing moves. One picture that tells the truth, and that changes only when the truth does. */
  function still() {
    const idle = WORLD.idle(), t = trouble, n = t.small + t.spit + (t.big ? 1 : 0), here = [...units.values()].filter((u) => !u.leaving);
    if (idle) quietFor = Math.max(quietFor, since0 ? (Date.now() - since0) / 1000 : 0);
    const lost = idle === null ? phase === 'fallen' : idle && (phase === 'fallen' || quietFor > 12);
    const now = JSON.stringify([P.end, lost, t, here.map((u) => [u.id, u.job, u.site, u.color]), sites.length]);
    if (now !== still0) {
      still0 = now; silence(); sortie = taxi = walker = null; news = null; bits = []; shots = []; stains = []; foes = []; fell = lost ? LOST() : []; phase = lost ? 'fallen' : n ? 'raid' : 'calm';
      if (lost) { ruins(); remember(true); }
      units = new Map(here.map((u) => [u.id, u]));
      for (const u of here) { // each one at its post, by its rank among those who do the same
        const k = rank(u), s = u.job === 'site' && SITES[u.site], [x, y, dir] = u.job === 'gem' ? [GEMS[k % 6][0] + 1.7 + Math.floor(k / 6) * 1.7, GEMS[k % 6][1] - 0.7, 4] : u.job === 'gas' ? [GAS[0] - 0.4 - k * 1.7, GAS[1] - 1.5, 6]
          : s ? [s[0] + POSTS[k % 4][0], s[1] + POSTS[k % 4][1] - Math.floor(k / 4) * 1.5, POSTS[k % 4][2]] : u.job === 'site' ? [DEPOTS[k % 2][0] - Math.floor(k / 2) * 1.7, DEPOTS[k % 2][1], 6] : [...wait(k), 2];
        Object.assign(u, { x, y, dir, path: [], next: null, after: null, load: u.job === 'gas' ? 'gas' : '', inside: 0, rest: 0, work: u.job === 'gem' || u.job === 'site' ? 1 : 0, spot: k % 4, place: u.job === 'site' ? (s ? 'site' : 'depot') : u.job, at: [x, y] });
      }
      guards = []; post(); for (const g of guards) { [g.x, g.y] = g.home; g.dir = g.tank ? 0 : 1; g.way = []; }
      const put = (type, x, y, dir) => { foe(type, [x, y]); Object.assign(foes.at(-1), { x, y, dir }); };
      if (lost) for (let i = 0; i < 11; i++) put(i ? 'z' : 'b', (((i * 7) % 36) / 18 - 1) * P.ROAM[0], (((i * 5) % 15) / 7.5 - 1) * P.ROAM[1], i % 8); else for (let i = 0; i < Math.min(5, n * 2); i++) put(i < t.spit ? 'y' : 'z', NEST[0] + 0.4 - (i % 3) * 2.4 - (i > 2 ? 1.2 : 0), NEST[1] + (i > 2 ? 2.5 : -1.4), 5);
      mood();
    }
    sail(1); draw(); speak(performance.now());
  }
  function loop(now) {
    if (!canvas.isConnected) { if (++away > 60) { on = false; last = 0; return; } } else away = 0; // the page may put it back a moment later
    if (quiet()) { on = false; last = 0; return; } // work mode
    requestAnimationFrame(loop);
    if (document.hidden || !visible || !canvas.isConnected) { last = now; return; }
    if (last && now - last > 60e3) WORLD.felt?.('gap', Math.round((now - last) / 60e3)); // the page was hidden: for them, nothing happened
    if (now - filming < 300) { last = now; return; } // a film shows the base: it makes the time go by
    if (now - drawn < 38) return; // about 25 pictures a second: enough, and light
    const dt = Math.min(0.12, (now - (last || now)) / 1000); last = drawn = now;
    tick(dt); draw(); speak(now);
  }
  const wake = () => { if (typeof TREK !== 'undefined') TREK.wake(); if (quiet()) return still(); if (still0) WORLD.felt?.('statue'); still0 = ''; if (!on) { on = true; away = 0; requestAnimationFrame(loop); } };

  // ---- the operator: one true sentence at a time, and the whole report beside her
  function mood() { if (el) { el.dataset.phase = phase; tell(true); } }
  /** Fresh sentences. She goes on where she was, unless the moment changed (restart). */
  function tell(restart) {
    const l = news && !chosen ? [[news.text, null, 'mission'], ...WORLD.lines(phase, chosen)] : WORLD.lines(phase, chosen), key = (x) => x && (x[2] || x[0]), cur = lines[line % (lines.length || 1)], at = l.findIndex((x) => key(x) === key(cur)), whole = cur && typed >= cur[0].length;
    lines = l;
    if (restart || at < 0) { if (restart || line >= l.length) line = 0; if (l[line][0] !== cur?.[0]) { typed = 0; lineAt = performance.now(); } }
    else { line = at; if (whole) typed = l[at][0].length; else l[at] = cur; } // she finishes her sentence first
    el.querySelector('.status').textContent = WORLD.idle() === null ? WORLD.words.wait : WORLD.words[phase];
    el.querySelector('.report').replaceChildren(...WORLD.report(phase, chosen, choose, squad()));
  }
  let onAir = null, loan = '', shown = ''; // loan: what somebody makes the operator say, before her own sentences
  /** The face of who speaks (FACE, trek.js). */
  const mug = (role, o) => (o.hero || o.guest ? o.hero || o.key : o.type ? 'bug' : o.tank ? 'tank' : o.hive ? 'mother' : o.pad ? 'robot' : o.home ? (GUARD.includes(o.home) ? `m${GUARD.indexOf(o.home)}` : 'm7') : role === 'pilot' || o.id === 'sortie' ? 'ship' : o.z != null && !o.soul ? 'robot' : o.soul?.face || 'a0');
  /** The words of the base: the operator says hers from her corner; everybody else is on the radio panel, never in her place. */
  function relay() {
    const b = quiet() ? null : bubbles.at(-1), o = b?.who(); if (!b || !o) { if (onAir) { onAir = null; loan = ''; COMMS.end('base'); } return; }
    if (onAir === b) return; onAir = b; if (o.voice) { loan = b.text; COMMS.end('base'); return; } loan = '';
    COMMS.say('base', { face: mug(b.role, o), name: nameOf(b.role, o) || (o.type ? QUEST.names.bug : o.tag || WORLD.words.agent), color: o.type ? '#a8e02a' : o.color || '#6fb3dc', text: b.text });
  }
  COMMS.her = (text) => { if (text || loan) { loan = text; if (el && !on) speak(performance.now()); } }; // the expedition calls her
  function speak(now) {
    relay(); if (!loan && !lines.length) return;
    const text = loan || lines[line % lines.length][0];
    if (loan) lineAt = now; else if (!quiet() && !chosen && now - lineAt > 8000 + text.length * 25) { if (COMMS.busy()) return; line++; lineAt = now; return; } // one voice at a time: she waits for the others to finish
    const [said, todo] = talk.children; if (text !== shown) { if (shown && !(text.startsWith(said.textContent) && typed >= text.length)) typed = 0; shown = text; talk.scrollTop = 0; }
    if (typed < text.length || said.textContent !== text) { // the box has its final size at once; a long sentence scrolls by itself
      typed = quiet() ? text.length : Math.min(text.length, typed + 2); said.textContent = text.slice(0, typed); todo.textContent = text.slice(typed);
      if (talk.scrollHeight > talk.clientHeight + 2) talk.scrollTop = quiet() ? 0 : Math.max(0, todo.offsetTop - talk.clientHeight + 26);
    }
    el.querySelector('.bot').classList.toggle('talks', typed < text.length);
  }
  const answer = () => (chosen ? choose(chosen) : lines[line % lines.length]?.[1]?.()); // a click on her, or on what she says
  function choose(id) { // the one that is touched speaks too
    chosen = chosen === id ? '' : id; CAM.free(); knobs(); tell(true);
    if (quiet()) { speak(0); draw(); return; }
    const u = units.get(chosen), g = visitors.find((v) => v.id === chosen), own = !chosen ? [] : g ? [[['g:' + g.key, pick(QUEST.greet[g.key])]]] : u?.soul && Math.random() < 0.6 ? [[[u.id, QUEST.touch(u)]]] : chats().flat().filter((e) => e[0][0] === chosen); if (own.length) { silence(); play(pick(own)); }
  }

  /** Somebody without a job card was touched: they answer, and they keep count. */
  function poke(o) {
    const who = o.hero || (o.type ? 'skri' : o.id === 'sortie' ? 'pilot' : `m${GUARD.indexOf(o.home)}`), text = o.hero ? pick(QUEST.greet[o.hero]) : WORLD.poke(who, pokes[who] = (pokes[who] ?? -1) + 1), max = 2.6 + text.length * 0.06;
    if (quiet()) return;
    silence(); bubbles = [{ role: who, who: () => (guards.includes(o) || foes.includes(o) || o === walker || flying().includes(o) ? o : null), text, max, t: max, name: nameOf(who, o) }]; hush = 3;
  }

  // ---- the panel around it
  /** The buttons of the camera say what it does. */
  function knobs() { if (!cams) return; cams.lastChild.setAttribute('aria-pressed', CAM.auto && !CAM.hand); canvas.style.touchAction = CAM.hand ? 'none' : ''; }
  function build() {
    own = canvas = h('canvas', { role: 'img', 'aria-label': WORLD.words.alt });
    ctx = canvas.getContext('2d');
    talk = h('p', { class: 'talk' }, h('span', {}), h('span', { class: 'todo' }));
    radio = h('button', { class: 'radio', title: WORLD.words.go, onclick: answer }, h('span', { class: 'who' }, h('b', {}, WORLD.words.operator), h('i', { class: 'status' })), talk);
    const tool = (text, title, onclick, more) => h('button', { title, 'aria-label': title, onclick: () => { onclick(); knobs(); }, ...more }, text);
    cams = h('div', { class: 'cams' }, tool('+', WORLD.words.closer || '+', () => CAM.zoom(1.5)), tool('−', WORLD.words.wider || '−', () => CAM.zoom(1 / 1.5)), tool('Auto', WORLD.words.follow || 'Auto', () => CAM.flip(), { class: 'auto' }));
    ground = h('div', { class: 'ground', style: `aspect-ratio:${W}/${H}` }, canvas, h('div', { class: 'res' }), cams, h('button', { class: 'portrait', title: WORLD.words.operator, 'aria-label': WORLD.words.operator, onclick: answer }, art(BOT)), radio);
    el = h('section', { class: 'card base', 'aria-label': WORLD.words.title }, h('div', { class: 'stage' }, ground, h('div', { class: 'wing' }, TREK.view(), COMMS.view())), h('div', { class: 'hud' }, h('div', { class: 'report' })));
    let from = null, moved = 0; // the hand moves the picture once it is close
    canvas.addEventListener('pointerdown', (e) => { moved = 0; from = CAM.near && !quiet() ? [e.clientX, e.clientY] : null; });
    canvas.addEventListener('pointermove', (e) => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (!moved && Math.hypot(dx, dy) < 7) return; if (!moved) { try { canvas.setPointerCapture(e.pointerId); } catch { /* gone already */ } } moved = 1; from = [e.clientX, e.clientY]; CAM.drag(dx, dy); knobs(); });
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { from = null; });
    knobs();
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (hover += 1) === 90) WORLD.felt?.('arrow'); });
    canvas.addEventListener('click', (e) => {
      if (moved) { moved = 0; return; } const r = canvas.getBoundingClientRect(), m = mini(), u = e.clientX - r.left - m.x, v = e.clientY - r.top - m.y; if (CAM.near && u >= 0 && v >= 0 && u <= m.w && v <= m.h) { CAM.go((u / m.w) * W, (v / m.h) * H); knobs(); return; }
      const b = canvas.getBoundingClientRect(), all = [...[...units.values()].filter((u) => !u.hidden), ...fleet.filter((f) => f.x != null).map((f) => ({ id: f.id, x: f.x, y: f.y, z: f.z })), ...(hive && many() ? [{ id: 'mother', x: hive.x, y: hive.y, z: hive.z, wide: 3 }] : []), ...statues.filter((s) => !s.t).map((s) => ({ id: 'statue:' + s.id, x: s.x, y: s.y, z: 2.6, wide: 1.6 })), ...visitors.map((g) => ({ id: g.id, x: g.x, y: g.y, z: 1 })), ...sites.map((s, i) => ({ id: 'site' + i, x: SITES[i][0], y: SITES[i][1], wide: 2 })), ...(WORLD.poke ? [...guards.filter((g) => !g.tank).map((g) => ({ id: 'poke', o: g, x: g.x, y: g.y })), ...foes.map((g) => ({ id: 'poke', o: g, x: g.x, y: g.y, wide: 0.5 })), ...flying().map((o) => ({ id: 'poke', o, x: o.x, y: o.y, z: o.z })), ...(walker ? [{ id: 'poke', o: walker, x: walker.x, y: walker.y, z: walker.z + 2 }] : [])] : [])];
      const hit = all.map((u) => { const [x, y] = px(u.x, u.y, u.z ?? 0.9); return [Math.hypot(b.x + view.dx + x * view.k - e.clientX, b.y + view.dy + y * view.k - e.clientY) / (u.wide || 1), u.id, u.o]; }).sort((a, c) => a[0] - c[0])[0];
      if (hit && hit[0] < 44 && hit[2]) return poke(hit[2]);
      choose(hit && hit[0] < 44 ? hit[1] : chosen);
    });
    new IntersectionObserver((r) => { visible = r.at(-1).isIntersecting; }).observe(canvas);
    new ResizeObserver(fit).observe(canvas);
  }
  /** The whole base always fits: turned upright on a narrow screen, laid out wide elsewhere, even when a Fold opens or closes. */
  function fit() {
    const name = canvas.clientWidth < 560 ? 'tall' : 'wide';
    if (!canvas.clientWidth) return;
    if (P === PLACES[name]) return;
    if (told) WORLD.felt?.('shape');
    arrange(name); ground.style.aspectRatio = `${W}/${H}`; CAM.reset(); load(); still0 = ''; silence(); sortie = taxi = walker = null; nextOut = 3; bits = []; shots = []; stains = []; foes = []; guards = []; hive = null; haul = []; visitors = []; arrivals = []; settled = false; guests(); monuments();
    if (phase !== 'calm') ruins();
    if (phase === 'raid') { phase = 'calm'; wave = 1; }
    fell = phase === 'fallen' || phase === 'rebuild' ? LOST() : fell.map((_, i) => ({ x: PREY[i][0], y: PREY[i][1], r: PREY[i][2] * 1.5, max: PREY[i][2] * 1.5 }));
    for (const u of units.values()) Object.assign(u, { x: DOOR[0], y: DOOR[1] - 0.5, path: [], next: null, after: null, load: '', place: 'door', work: 0, inside: 0, rest: 0, at: SITES[0] }); // everybody starts again from the door
    mood(); if (quiet()) still(); else draw();
  }
  /** New data: who came, who left, what is being built. */
  function update() {
    if (!el || !WORLD.ready()) return;
    trouble = WORLD.threats(); garage = WORLD.parked(); missions = WORLD.missions?.() || [];
    if (known && missions.some((m) => !known.includes(m.id))) nextOut = Math.min(nextOut, 1); // something has just started: they leave now
    known = missions.map((m) => m.id);
    fleet = (WORLD.fleet?.() || []).map((f) => { const old = fleet.find((o) => o.id === f.id) || {}; return { ...f, x: old.x, y: old.y, z: old.z, v: old.v, dir: old.dir, air: old.air, wait: old.wait, size: old.size ?? 1, pad: old.pad, fresh: f.done > old.done ? Math.min(4, f.done - old.done) : old.fresh || 0 }; });
    for (const f of fleet) if (f.state === 'work') f.pad = null; else if (f.pad == null) { f.pad = 0; while (fleet.some((o) => o !== f && o.pad === f.pad)) f.pad++; } // the first free place, kept until it leaves
    if (chosen.startsWith('vast:') && !fleet.some((f) => f.id === chosen)) chosen = '';
    if (chosen.startsWith('pad:') && !garage.some((t) => 'pad:' + t.key === chosen)) chosen = '';
    guests(); monuments(); if (/^(guest|statue):/.test(chosen) && ![...visitors.map((g) => g.id), ...statues.map((s) => 'statue:' + s.id)].includes(chosen)) chosen = ''; if (chosen === 'mother' && !many()) chosen = '';
    el.querySelector('.res').replaceChildren(...WORLD.resources());
    const idle = WORLD.idle();
    since0 = idle ? since0 || Date.now() : 0; if (idle === false) quietFor = 0;
    if (idle === null) { if (!told) sites = WORLD.sites().map((s) => ({ ...s, stage: 0, lift: 0 })); return tell(); } // no news: everything stays as it was
    if (!told && idle && seenFallen()) { ruins(); phase = 'fallen'; fell = LOST(); mood(); } // already seen: straight to the ruins
    if (!idle) remember(false);
    told = true;
    const here = new Set();
    for (const a of WORLD.agents()) {
      here.add(a.id);
      const u = units.get(a.id) || { id: a.id, x: DOOR[0], y: DOOR[1] + 0.9, dir: 2, load: '', place: 'door', path: [], walk: 0, spot: seed(a.id) % 4, lane: ((seed(a.id) % 7) - 3) * 0.22, at: SITES[0] };
      if (u.leaving || (u.job && (u.job !== a.job || u.site !== a.site) && !u.load && u.place === 'door')) { u.path = []; u.next = null; u.rest = 0; } // back already, or something else to do
      Object.assign(u, a, { leaving: false }); units.set(a.id, u);
    }
    for (const u of units.values()) if (!here.has(u.id)) u.leaving = true;
    const was = sites;
    sites = WORLD.sites().map((s, i) => {
      const old = was[i] || {}, stage = s.pct != null ? (s.pct < 25 ? 1 : s.pct < 60 ? 2 : s.pct < 95 ? 3 : 4) : s.title ? 2 : s.busy ? 1 : 0;
      return { ...s, stage, lift: old.title && old.pct >= 90 && old.title !== s.title && !s.titles.includes(old.title) && !quiet() ? 6 : old.lift || 0 }; // done: gone from the list, not just overtaken by another one
    });
    if (chosen && !here.has(chosen) && !/^(pad:|site|vast:|mother|guest:|statue:)/.test(chosen)) chosen = '';
    tell();
  }
  return {
    view() { if (!el) arrange(innerWidth < 600 ? 'tall' : 'wide'); load(); setTimeout(ruins, 8000); if (!el) { build(); mood(); } update(); queueMicrotask(() => { if (el.isConnected) fit(); wake(); }); return el; },
    update() { if (el?.isConnected) { update(); wake(); } },
    wake() { if (el?.isConnected) wake(); }, welcome,
    /** For the small films: the base as it is now, seen closer. site: 0 to 2, anything else is the command post. */
    film(c, site, units, dt) { filming = performance.now(); if (WORLD.ready()) tick(dt); draw({ canvas: c, ctx: c.getContext('2d'), at: SITES[site] || P.CMD, units }); },
    tale() { silence(); hush = 0; nextTale = 0; }, // the next chapter, now
    run(seconds, step = 0.05) { for (let t = 0; t < seconds - 1e-6; t += step) tick(step); draw(); return this.now(); }, // for the tests: lets time go by at once
    now: () => ({ phase, since, units: units.size, guards: guards.length, foes: foes.length, fell: fell.length, mission: sortie ? sortie.state : '', taxi: taxi?.state, tale, said: bubbles.map((b) => b.text), hive: hive && +hive.z.toFixed(1), haul: haul.map((c) => [c.site, c.part, +c.t.toFixed(1)]), flames: flames.length, guests: visitors.map((g) => g.key), statues: statues.map((s) => [s.rank, +s.t.toFixed(1)]), sites: sites.map((s) => [s.tag, s.stage]), on }),
  };
})();
