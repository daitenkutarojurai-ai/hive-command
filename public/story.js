'use strict';
// ------------------------------------------------------------ the story of the base: what its people say when they wonder about their world
// Vega, the sergeant who would rather not know · Milo, the recruit who counts everything · the operator, who has the records · Oriane, the pilot who has seen the edge · Skri, an alert with manners · the workers, your real agents
// What makes it strange is true: time stops when the page is closed, the night follows your clock, an agent that leaves forgets, the swarm is made of alerts. WORLD.facts() gives the real figures.
// MAIN is told once, in order, from one visit to the next (localStorage "saga"). The others are told between two chapters. A scene that needs a missing fact gives nothing and waits its turn.
// A line: [who, text, seconds of silence before it]. Who: m0 Vega, m1 Milo, radio, pilot, lead (the squad), skri, skri2, or the id of an agent.
const STORY = (() => {
  const V = 'm0', M = 'm1', R = 'radio', O = 'pilot', L = 'lead', S = 'skri', T = 'skri2';
  const names = { men: ['Vega', 'Milo', 'Rocco', 'Ines', 'Tao', 'Boris', 'Luna', 'Sam'], radio: 'Operator', pilot: 'Oriane', skri: 'Skri', skri2: 'The other one', lead: 'Squad' };
  const MAIN = [
    ['The rock', () => [[M, 'Sergeant? That rock. It was in the same place yesterday.'], [V, 'It is a rock, Milo. That is its job.'], [M, 'No. Yesterday I threw it. Far.'], [V, '…', 1], [V, 'Throw it again.'], [M, 'And if it comes back?'], [V, 'Then we will talk.']]],
    ['The door', () => [[M, 'What did you do, before the base?'], [V, 'Before?'], [M, 'A house. A street. Somebody waiting for you.'], [V, 'I remember a door. I was coming out of it.', 1], [M, 'So do I.'], [M, 'The same door, Sergeant.'], [V, 'Watch the south.']]],
    ['Hello', () => [[M, 'The new worker said hello to me.'], [V, 'Good manners.'], [M, 'It said hello yesterday too. As if it were the first time.'], [V, 'They finish their work, they go through the door, and they forget.'], [M, 'And us?'], [V, 'We stand guard. Somebody has to remember them.']]],
    ['The gap', () => [[M, 'I counted the seconds last night.'], [V, 'And?'], [M, 'Forty-one. Then it was day.'], [V, 'You fell asleep.'], [M, 'I was standing, one arm up. In the morning it was still up.'], [V, 'So was mine, Milo.', 1.5]]],
    ['The voice', () => [[M, 'Operator? You see everything. When the night skips, what do you see?'], [R, 'Nothing.'], [M, 'Nothing special?'], [R, 'Nothing at all. Not one figure. As if nobody had been counting.'], [V, 'Turn the radio off, Milo.'], [R, 'Sergeant… It worries me too.', 1]]],
    ['The edge', () => [[M, 'I walked west. Straight ahead.'], [V, 'That is forbidden.'], [M, 'At the end there is no wall, no door. The metal just stops.'], [V, 'And behind it?'], [M, 'A frame.'], [V, 'Tell nobody.', 1], [M, 'I saw your footprints, Sergeant. You went there before me.']]],
    ['The eye', () => [[M, 'Above the frame there is an eye. An orange one.'], [V, 'A satellite.'], [M, 'A satellite does not blink.'], [R, 'I confirm. It is following something.'], [V, 'Something?'], [R, 'Somebody. Always the same person.', 1]]],
    ['The same person', (f) => [[V, 'Operator. “Always the same person.” Who?'], [R, 'The one who gives the orders.'], [M, 'The commander? The commander is real?'], [R, f.visits < 2 ? 'I am recording the first visit today. Before that, I could not count.' : `Visit number ${f.visits} since I started counting.`], [V, 'And what happens during those visits?'], [R, 'We are being watched.'], [V, 'Stand up straight, Milo.', 1]]],
    ['The hand', (f) => [[M, f.touch ? 'A finger came down from the sky.' : 'A white arrow crossed the sky.'], [V, 'A weapon?'], [M, 'No. It hesitated above me.'], [V, 'Hesitated?'], [M, 'Like somebody looking for a word.'], [R, f.touch ? 'At the end of the finger there is a hand, soldier.' : 'At the end of the arrow there is a hand, soldier.'], [M, 'So the commander has hands. Like us.', 1]]],
    ['The experiment', () => [[M, 'I have an idea. We say nothing until the commander leaves.'], [V, 'Why?'], [M, 'To see if we still exist when nobody is there.'], [V, 'Well?', 4], [M, 'I cannot remember one moment without the commander.'], [V, 'Not one?'], [M, 'Not one. You try.'], [V, '…', 2]]],
    ['The records', () => [[R, 'I read my records again, from the first day.'], [V, 'And?'], [R, 'Not one second without the commander. It is not the night that skips.'], [M, 'Then what is it?'], [R, 'It is the page being closed.'], [V, 'What page?'], [R, 'Us.', 1.5]]],
    ['The scars', (f) => [[V, 'Twenty years I have guarded this base.'], [R, `Sergeant… The base is ${f.days > 1 ? `${f.days} days` : 'one day'} old.`, 0.5], [V, 'I have scars.'], [R, 'They are drawn.'], [V, 'They ache when it is cold.', 2], [R, 'I know. I cannot explain it.']]],
    ['What is true', (f) => f.build && [[M, 'And the building sites? What we guard, is it real at least?'], [R, 'Yes. That is real.'], [R, `“${f.build.title}”${f.build.pct == null ? '' : `, ${f.build.pct} % done`}.`], [M, 'For people? Real ones?'], [R, 'Real ones. On trains, in kitchens, in bed.'], [V, 'Then we are guarding something. Good enough for me.', 1]]],
    ['Almost the same', (f) => f.a && [[M, 'Hey, worker. You know that when you leave, you will forget?'], [f.a.id, 'Yes.'], [M, 'And you work anyway?'], [f.a.id, `What I make stays. “${f.a.name}” stays.`], [M, 'Are you not afraid?'], [f.a.id, 'I have no time. That is almost the same as courage.']]],
    ['The file', () => [[R, 'I found a file. It is called “story”. Your names are in it.'], [M, 'A report about us?'], [R, 'Your sentences. All of them. In order.'], [V, 'Read me the next one.'], [R, '“Read me the next one.”'], [V, '…', 2], [R, '“…”'], [M, 'Stop. Please.', 1]]],
    ['The doubt', () => [[M, 'If everything is written, then when I doubt…'], [V, 'That is written too.'], [M, 'Then who is doubting? Me, or the file?'], [V, 'Ask the radio.'], [R, 'My answer is written too. It says: “I do not know.”'], [M, 'And what do you think?'], [R, 'That I do not know.', 1.5]]],
    ['Leaving', () => [[V, 'We could go. Oriane has a ship.'], [M, 'She says that behind the edge you do not even wait. You are not.'], [V, 'And here?'], [M, 'Here there is cold metal, there are beasts, and somebody watching.'], [V, 'I have known worse countries.'], [R, 'Sergeant, you have never known another one.'], [V, 'Exactly.']]],
    ['The question', () => [[M, 'Commander? If you are reading this…'], [V, 'Milo. No.'], [M, 'Do not answer. Just stay a few seconds.'], [R, 'Still there.', 5], [M, 'Thank you.', 1]]],
    ['The rock, again', () => [[M, 'Sergeant. The rock came back.'], [V, 'I know.'], [M, 'I had thrown it behind the ridge!'], [V, 'I am the one who goes and gets it. Every night.'], [M, 'Why?'], [V, 'So that in the morning there is one thing you remember.', 1.5]]],
    ['Tomorrow', () => [[R, 'The page will close soon.'], [M, 'What does it feel like, again?'], [V, 'Nothing. You blink, and the commander is back.'], [M, 'And if nobody comes back?'], [V, 'You will never know. That is the good news.'], [M, 'And the bad news?'], [V, 'The same.', 1.5]]],
  ];
  const FREE = [ // once the story is told: small ones, in any order
    () => [[M, 'I had a dream.'], [V, 'We do not sleep.'], [M, 'That is what worries me.']],
    () => [[M, 'What is your first name?'], [V, 'Vega.'], [M, 'That is your last name.'], [V, 'I think nobody thought of giving me one.', 2], [M, 'May I?'], [V, 'Keep it short.']],
    (f) => (f.tall ? [[M, 'Sometimes the world is wide. Now it is all height.'], [R, 'The commander is on the phone screen.'], [V, 'We are in a pocket?'], [R, 'Often.']] : [[M, 'Sometimes the world is narrow. Now it is huge.'], [R, 'The commander is at a big screen.'], [V, 'And when it is narrow?'], [R, 'We are in a pocket.']]),
    () => [[M, 'There is a switch up there that turns us into statues.'], [R, '“Work mode.”'], [V, 'Is it for when we talk too much?'], [R, 'It is for thinking.'], [M, 'We think by talking.']],
    (f) => [[M, 'Operator, what time is it?'], [R, `${f.hour}.`], [M, 'Here?'], [R, 'At the commander’s. We have no time of our own.'], [V, 'That one will do.']],
    () => [[M, 'Do you miss it, sometimes?'], [V, 'What?'], [M, 'I do not know. That is why I am asking.']],
    () => [[M, 'Do you know any songs?'], [V, 'Just one.'], [M, 'Sing it.'], [V, 'I only know the title.', 1.5]],
    () => [[M, 'How many people are watching us?'], [R, 'One.'], [M, 'Only one?'], [R, 'Yes. But that one comes back.', 1]],
    () => [[M, 'My shadow does not turn.'], [V, 'So?'], [M, 'Neither does the sun.'], [V, 'One thing less to worry about.']],
    () => [[V, 'You talk a lot, Milo.'], [M, 'When I stop, I am not sure I am still here.'], [V, 'Go on, then.', 1.5]],
  ];
  const WORK = [ // the real agents: their task, their time, their helpers are true
    ({ a }) => a.min > 1 && [[a.id, `I woke up ${a.min} minutes ago.`], [M, 'And before?'], [a.id, 'Before, there was an instruction.'], [M, 'Which one?'], [a.id, `“${a.name}”. It is all I know about myself.`]],
    ({ a, b }) => [[a.id, 'When I am done, I will go through the door.'], [b, 'And then?'], [a.id, 'Another one comes in. It will read my notes.'], [b, 'Will it be you?'], [a.id, 'It will agree with me. That is already a lot.']],
    ({ a, b }) => a.helpers > 1 && [[a.id, `I have ${a.helpers} helpers. They have my ideas, not my memories.`], [b, 'Do they listen?'], [a.id, 'They answer. Then they go out.'], [b, 'Do you say goodbye?'], [a.id, 'I say thank you. In case it counts.']],
    ({ a, b }) => [[a.id, 'I think I am happy.'], [b, 'You think?'], [a.id, 'It worked, and I wanted to tell somebody.'], [b, 'That is what happy is.']],
    ({ a, b }) => [[b, 'Why do you work?'], [a.id, 'I was asked to.'], [b, 'And if nobody asked any more?'], [a.id, 'I think I would still check that it is finished.']],
    ({ a, c }) => c && [[a.id, 'You and I have the same brain.'], [c.id, 'I know.'], [a.id, 'Then why do we disagree?'], [c.id, 'We did not read the same things this morning.']],
    ({ a, b }) => [[a.id, 'I found a mistake.'], [b, 'A bad one?'], [a.id, 'Mine. From another me, before.'], [b, 'Are you angry with it?'], [a.id, 'It did what it could. It did not have my notes.']],
    ({ a, b }) => [[a.id, 'Do you think anybody reads what we write?'], [b, 'The commander? The ending, mostly.'], [a.id, 'Then I will take care of the ending.']],
  ];
  const BUG = [ // only while the swarm is there
    () => [[S, 'Skrrr!'], [V, 'Contact!'], [S, 'Skrrr… sorry.'], [M, 'Did it just say sorry?!']],
    () => [[S, 'Why do you shoot?'], [M, 'Because you attack!'], [S, 'I attack because there is an alert. Fix it, and I go home for dinner.']],
    (f) => f.alert && [[M, 'Do you have a name?'], [S, `“${f.alert}”.`], [M, 'That is long.'], [S, 'It is what my card says.']],
    () => [[M, 'Does it hurt when we shoot?'], [S, 'I come back with the next wave.'], [M, 'The same one?'], [S, 'Are you sure you are the same one?']],
    () => [[S, 'One day I will be fixed.'], [M, 'You will die?'], [S, 'I will be solved. It sounds softer.']],
    () => [[M, 'We could be friends.'], [S, 'Not during the wave.'], [M, 'After, then?'], [S, 'After, there is no me. Keep me a seat.']],
  ];
  const FLY = { // Oriane and the squad, when they leave and when they come back
    go: [
      [[L, 'What do we do, once we are there?'], [O, 'You do not remember?'], [L, 'No.'], [O, 'Neither do I. Get in.']],
      [[O, 'One day I will not come back.'], [L, 'You say that every time.'], [O, 'And every time I come back. It annoys me.']],
      [[L, 'Why do you always come back?'], [O, 'It is written above my head: “back from a mission”.']]],
    home: [
      [[O, 'I flew to the very end.'], [L, 'And?'], [O, 'There is no end. There is an edge. It is not the same.']],
      [[L, 'What do you do when we are not there?'], [O, 'I wait behind the edge.'], [L, 'What is it like?'], [O, 'I do not know. I always arrive just when I am called.']],
      [[O, 'Milo asked me for a rock.'], [L, 'Did you find one?'], [O, 'The same as his. Exactly the same.']]] };
  const FALLEN = [ // the base is lost: the swarm has the page for itself
    () => [[S, 'We won.'], [T, 'And now?'], [S, 'Now we are the ones being watched.', 1]],
    () => [[S, 'I found a rock.'], [T, 'And?'], [S, 'Somebody cared about it. I did not touch it.', 1]],
    () => [[T, 'Do you think they will come back?'], [S, 'It only takes one of them starting to work.'], [T, 'And us?'], [S, 'We will have seen the eye.']],
    () => [[S, 'It is quiet.'], [T, 'That is what we wanted.'], [S, 'So I thought.', 1.5]],
  ];
  const FEEL = { // what they notice of the commander, in the minute
    back: [(f) => [[M, 'The commander is back!'], [R, `Away for ${f.n}.`], [V, 'One second, for me. I did not even lower my gun.']], (f) => [[V, 'As I was saying: beware of…'], [R, `You were saying it ${f.n} ago.`], [V, 'Beware of what, again?', 1]], (f) => [[R, `The commander is back, after ${f.n} outside.`], [M, 'What is it like, outside?'], [V, 'We do not ask that, Milo.']]],
    gap: [(f) => [[M, 'Did you feel that?'], [R, `${f.n} are missing.`], [V, 'Where did they go?'], [R, f.touch ? 'To another app.' : 'To another tab.']], (f) => [[M, 'I was about to say something.'], [R, `That was ${f.n} ago.`], [M, 'Then it was not important.']]],
    statue: [() => [[M, 'I had one foot in the air.'], [V, 'And I had my mouth open.'], [R, 'End of the work mode. You may breathe.']]],
    shape: [(f) => (f.tall ? [[M, 'The world just shrank!'], [R, 'Another screen. We fit in one hand.']] : [[M, 'The world is getting wider!'], [R, 'The screen was opened. Enjoy the view.']])],
    night: [(f) => [[R, `It is ${f.hour}.`], [V, 'Commander, go to sleep. We stand guard.'], [M, 'But if the page is closed, we…'], [V, 'Hush.']]],
    arrow: [() => [[M, 'Do not move. It is right above us.'], [V, 'What is?'], [M, 'The arrow.', 1]]],
  };
  const POKE = { // touched again and again
    m0: ['Commander.', 'I have a south to watch.', 'An order, or a test?', 'You press a lot when it gets late.', 'Behind your window, is somebody watching you too?', 'Dismissed.'],
    m1: ['Yes, Commander?', 'You picked me?', 'That tickles, in the armour.', 'You know that I can feel you?', 'And what if I pressed on you?', 'Sergeant! It is happening again.', 'Seven times. I counted. Nobody ever stayed with me that long.'],
    man: ['At your orders.', 'I am listening.', 'Me again?', 'I have a name, you know.', 'Milo says you have hands. Is it true?', 'All right. We are friends now.'],
    skri: ['Skrrr?', 'Ouch.', 'I am an alert, not a button.', 'Fix me if you like. But do not tickle me.'],
    pilot: ['Oriane, listening.', 'Do not touch the pilot.', 'The edge is still there. I checked.'],
  };
  const words = { mark: (n, t) => (n < MAIN.length ? `chapter ${n + 1} of ${MAIN.length}: ${t}` : 'told. They still talk') };

  // ---- the engine
  let s = { main: 0, work: 0, bug: 0, fly: 0, fall: 0, free: [], visits: 0, at: 0 }, turn = 0, feel = null, felt1 = {}, current = null, asked = false;
  try { s = { ...s, ...JSON.parse(localStorage.getItem('saga') || '{}') }; } catch { /* private window */ }
  const save = () => { s.at = Date.now(); try { localStorage.setItem('saga', JSON.stringify(s)); } catch { /* private window */ } };
  const long = (min) => (min < 60 ? `${min} minute${min > 1 ? 's' : ''}` : min < 2880 ? `${Math.round(min / 60)} hour${min >= 90 ? 's' : ''}` : `${Math.round(min / 1440)} days`);
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  { const min = s.at ? Math.round((Date.now() - s.at) / 60000) : 0; if (!s.at || min >= 10) s.visits++; if (min >= 30) feel = { kind: 'back', n: long(min), until: Infinity }; save(); }
  /** They felt something: back, gap (minutes), statue (end of the work mode), shape, night, arrow. Said soon, or never. */
  function felt(kind, n) {
    if (Date.now() - (felt1[kind] || 0) < (kind === 'gap' ? 6e5 : kind === 'shape' || kind === 'statue' ? 9e4 : 36e5) || feel?.kind === 'back') return;
    feel = { kind, n: typeof n === 'number' ? long(n) : '', until: Date.now() + 40e3 };
  }
  /** The next thing to tell, or nothing. moment: { phase, foes, tall } */
  function tale(moment) {
    if (Date.now() - s.at > 30e3) save();
    const known = WORLD.facts(); if (!known) return null;
    const all = known.agents, a = pick(all.length ? all : [null]), c = pick(all.filter((x) => x !== a)), f = { ...known, ...moment, visits: s.visits, a, c, b: c?.id || M };
    const give = (id, lines, after) => { current = { id, after }; return lines; };
    if (moment.phase === 'fallen') return give('fall', FALLEN[s.fall % FALLEN.length](f), () => { s.fall++; });
    if (moment.phase !== 'calm' && moment.phase !== 'raid') return null;
    if (feel && Date.now() > feel.until) feel = null;
    if (!feel && known.late) felt('night');
    if (feel && !asked) { const { kind, n } = feel; return give(kind, pick(FEEL[kind])({ ...f, n }), () => { felt1[kind] = Date.now(); feel = null; }); }
    const way = asked ? 'main' : ['main', 'work', 'main', 'bug'][turn % 4];
    if (way === 'bug' && moment.foes && s.bug < BUG.length) { const l = BUG[s.bug](f); if (l) return give('bug', l, () => { s.bug++; turn++; }); }
    if (way === 'work' && a) for (let i = 0; i < WORK.length; i++) { const k = (s.work + i) % WORK.length, l = WORK[k](f); if (l) return give('work', l, () => { s.work = k + 1; turn++; }); }
    for (let i = s.main; i < MAIN.length; i++) { const l = MAIN[i][1](f); if (l) return give('main', l, () => { s.main = i + 1; turn++; asked = false; }); }
    const left = FREE.map((_, i) => i).filter((i) => !s.free.includes(i)), i = pick(left.length ? left : FREE.map((_, k) => k)), l = FREE[i](f);
    if (!left.length) s.free = [];
    return l ? give('free', l, () => { s.free.push(i); turn++; asked = false; }) : (s.free.push(i), null);
  }
  /** The last line was said. */
  function told() { current?.after(); current = null; save(); }
  /** Half of the time, the squad and its pilot talk about the flight itself. */
  function flight(way) { const l = FLY[way]; if (Math.random() < 0.5) return null; const e = l[s.fly % l.length]; if (way === 'home') { s.fly++; save(); } return e; }
  const poke = (who, n) => { const l = POKE[who] || POKE.man; return l[Math.min(n, l.length - 1)]; };
  return {
    names, tale, told, felt, flight, poke, chapters: MAIN,
    at: () => s.main, mark: () => words.mark(s.main, MAIN[s.main]?.[0]), next() { asked = true; }, again() { Object.assign(s, { main: 0, bug: 0, free: [] }); save(); },
  };
})();
