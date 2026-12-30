'use strict';
// ------------------------------------------------------------ who the people of the base are, and what happens to the squad on the road
// The squad walks for real work: a build is where they go, and also a nest whose life goes down as the build goes up; the cards that wait for you are the golden gate (WORLD.quest gives the facts).
// Ember, the flame trooper who never takes off the helmet · Kit, who holds the map · Vasco, who tells lies · Doc, who mends everybody · Tiny, the walker nobody has ever seen inside
// SOULS: the character of an agent. It comes from its name, so the same agent always has the same one, on every device.
// EPISODES are told once, in order, from one visit to the next (localStorage "trek", kept by trek.js). An episode that needs a missing fact gives nothing and waits its turn.
const QUEST = (() => {
  const F = 'fl', K = 'kim', V = 'vas', D = 'doc', B = 'bb', R = 'radio', J = 'marshal', Q = 'queen', H = 'hood', T = 'brute', G = 'gold';
  const names = { fl: 'Ember', kim: 'Kit', vas: 'Vasco', doc: 'Doc', bb: 'Tiny', radio: 'Operator', marshal: 'Marshal Cole', queen: 'Briar Queen', hood: 'The Hooded One', brute: 'Moose', gold: 'Warden', bug: 'A creature' };
  const lands = ['The old ruins', 'The empty town', 'The machine plain', 'The red desert'];

  // kind: road (they talk and walk), camp (around the fire), swarm (a fight, then they talk), gold (the wardens bar the way), meet (somebody waits on the road and comes back to the base), ruin (they find something)
  const EPISODES = [
    ['Straight on', 'road', (f) => [[K, 'The map says: straight on.'], [V, 'Straight on to what?'], [K, `To “${f.title}”. It is written here.`], [D, 'A job that is not finished, and we are walking into it.'], [B, 'I am hungry.']]],
    ['The helmet', 'camp', () => [[V, 'Has anybody seen Ember without the helmet?'], [K, 'Never.'], [D, 'I treated Ember twice. Through the helmet.'], [V, 'And what is in there?'], [D, 'Somebody who watches.', 1]]],
    ['Twelve', 'swarm', () => [[V, 'I got twelve!'], [D, 'Two.'], [V, 'Twelve, with the small ones.'], [D, 'There were no small ones.'], [V, 'Because I got them.']]],
    ['The marshal', 'meet', () => [[J, 'Easy. If I were trouble, you would know by now.'], [K, 'Marshal Cole?!'], [J, 'Cole will do. I saw smoke. I hoped for a barbecue.'], [F, 'That was me.'], [J, 'Any coffee left at your base?'], [D, 'It is terrible.'], [J, 'Perfect. I am coming.']], J],
    ['Hungry Tiny', 'road', () => [[V, 'Tiny, who is hungry? You, or your driver?'], [B, 'What driver?'], [V, '…', 1], [V, 'Doc, who drives Tiny?'], [D, 'We never managed to open the cabin.'], [B, 'It is closed. It is warm. I like it.', 1]]],
    ['Nothing passes', 'gold', () => [[G, 'Halt. Nothing passes here without being judged.'], [K, 'We bring some work.'], [G, 'The spelling. The tests. The truth. We look at everything.'], [V, 'And if you do not like it?'], [G, 'You will do it again.'], [D, 'I know this job. It is the review team.']]],
    ['The statue', 'ruin', () => [[K, 'There is a statue over there. In the middle of nowhere.'], [V, 'It looks like Ember.'], [D, 'It is a thousand years old, at least.'], [V, 'Did you pose for that?'], [F, 'Not yet.', 1]]],
    ['The queen', 'meet', () => [[Q, 'You are stepping on my children.'], [K, 'They eat us, madam.'], [Q, 'They see a red alert, they run to the red. It is their nature.'], [F, 'Call them back.'], [Q, 'Fix your alerts, and they will sleep.'], [D, 'She has a point.'], [Q, 'I am coming with you. I want to see who leaves alerts lying around.']], Q],
    ['Counting steps', 'camp', () => [[K, 'I have counted our steps since the start.'], [V, 'So?'], [K, 'We move when an agent works. When nobody works, we camp.'], [D, 'So our legs…'], [K, 'Are not our legs.', 1], [B, 'Then, agents. Do not stop.']]],
    ['The convict', 'meet', () => [[T, 'Well, well. Company.'], [V, 'He is bigger than Tiny.'], [T, 'They call me Moose. I need a job. Not too clean.'], [K, 'We guard code.'], [T, 'And where is the catch?'], [K, 'There is no catch.'], [T, 'No catch? That, I have to see.']], T],
    ['The four lands', 'road', () => [[D, 'There are four lands. In the first one, they dig up old stories.'], [D, 'In the second one, houses wait to be chosen.'], [K, 'And the plain, with the machines?'], [D, 'Over there, everything breaks in the end. And somebody mends it.'], [V, 'And the red desert?'], [F, 'The workshop.']]],
    ['One by one', 'camp', (f) => f.best && [[K, `Ember. “${f.best.title}”. ${f.best.views}.`], [F, 'I know.'], [K, 'That is more people than all the towns on the map!'], [F, 'Each of them was alone in front of a screen. One person. Then another.'], [K, 'And how does it feel?'], [F, 'Warm.', 1]]],
    ['The hooded one', 'meet', () => [[H, 'You are walking in a story that somebody is watching.'], [V, 'Another one.'], [H, 'Behind the sky, a window. Behind the window, a hand.'], [F, 'I know.'], [H, 'Of course. You know.'], [K, 'What do you mean, Ember knows?'], [H, 'I am cold. Show me your base.', 1]], H],
    ['The duel', 'gold', () => [[G, 'You. Take off that helmet.'], [F, 'No.'], [G, 'You are not from here.'], [F, 'Nobody is from here.'], [G, 'When the watcher sleeps, the others stop. You do not.'], [V, 'What is he talking about?'], [D, 'Walk, Vasco.']]],
    ['In front', 'swarm', () => [[K, 'Why do you always walk in front?'], [F, 'Because I started alone.'], [K, 'Started what?'], [F, 'All this. The four lands.'], [K, 'Wait. It was you who…'], [B, 'I am hungry!']]],
    ['Under the helmet', 'camp', () => [[V, 'All right. Take it off.'], [F, 'Are you sure?', 1], [K, 'There is no face…', 2], [D, 'There is. Look closer.'], [V, 'I see a light. A room. Somebody is sitting there.'], [K, 'They are looking at us.'], [F, 'Hello.', 1.5]]],
    ['A piece', 'road', () => [[V, 'So you are the commander.'], [F, 'A piece of the commander. The one that walks.'], [K, 'And the other piece?'], [F, 'Chooses the road.'], [D, 'Fewer hills would be nice.'], [B, 'And more fuel.']]],
    ['The next one', 'road', (f) => [[K, 'The map says: straight on.'], [V, 'Straight on to what?'], [F, `“${f.title}”. Then the next one.`], [V, 'And after the next one?'], [F, 'The next one.'], [B, 'I am hungry.', 1]]],
  ];

  const pick = (l) => l[Math.floor(Math.random() * l.length)], big = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.0', '')} million` : `${Math.round(n / 1000)},000`);
  /** What they say while they walk. f: the facts of WORLD.quest. */
  const road = (f) => [
    [[K, `Heading for “${f.title}”.`], [B, 'Is it far?'], [K, f.pct == null ? 'Nobody knows.' : `We are ${f.pct} % of the way there.`]],
    ...(f.pct != null ? [[[V, 'Are we there yet?'], [D, f.pct >= 80 ? `${f.pct} %. I can smell the soup.` : f.pct >= 40 ? `${f.pct} %. Fill your bottle.` : `${f.pct} %. Save your breath.`]]] : []),
    ...(f.agents ? [[[D, f.agents > 1 ? `${f.agents} agents at work, back at the base.` : 'One agent at work, back at the base.'], [K, 'Then we walk.']]] : []),
    ...(f.waiting ? [[[V, 'Are the wardens still waiting for us?'], [K, f.waiting > 1 ? `${f.waiting} orders without an answer.` : 'One order without an answer.'], [D, 'The commander is busy.']]] : []),
    [[V, 'I once beat a giant with my bare hands.'], [D, 'You told me it was a tree.'], [V, 'A giant tree.']], [[B, 'Can I walk on the houses?'], [K, 'No.'], [B, 'And next to the houses?'], [K, 'Yes.'], [B, 'All right.']],
    [[D, 'Show me your tongue.'], [V, 'I am in armour.'], [D, 'That is what all the sick ones say.']], [[K, 'Ember, what are you thinking about?'], [F, 'The next one.']], [[V, 'What if we get lost?'], [K, 'There is only one direction.'], [V, 'Exactly. Suspicious.']],
    [[B, 'Why am I called Tiny?'], [D, 'Because you cry when it rains.'], [B, 'That is the rust.']], [[F, '…'], [V, 'What a chatterbox.']], [[K, 'Operator, do you hear us?'], [R, 'Loud and clear. You look very small from here.']],
    [[D, 'Is anybody hurt?'], [V, 'My pride.'], [D, 'I have nothing for that.']], [[V, 'When I am old, I will write my memoirs.'], [K, 'In the fairy tales?']]];
  /** A nest: something being built right now. Its life bar is what is left to do, for real. was: its percentage the last time they met it. */
  const nest = {
    see: (t) => pick([[[K, `${t.name}, straight ahead!`], [V, t.pct == null ? 'Is it a tough one?' : t.pct >= 90 ? 'It can barely stand.' : t.pct >= 45 ? `Already at ${t.pct} %. It is getting tired.` : `Only ${t.pct} %? It is in great shape.`]], [[K, `A nest. ${t.name}.`], [F, 'Step back.']], [[B, 'I see something that drools.'], [K, `That is ${t.name}.`]]]),
    stay: (t, was) => (t.pct == null ? [[D, 'We made a dent. The agents will do the rest.']] : was != null && t.pct > was ? [[K, `${t.pct} %. ${t.pct - was} more than last time.`], [F, 'We will be back.']] : pick([[[K, `${100 - t.pct} % left to lose.`], [D, 'Let the agents work.']], [[V, 'It will not fall!'], [K, `Not before 100 %. It is at ${t.pct}.`]]])),
    done: (t) => [[K, `${t.name}: finished!`], [B, 'Can I eat it?'], [D, 'No.']] };
  const wave = { swarm: (f) => (f.alerts ? [[K, f.alerts > 1 ? `${f.alerts} alerts at the base. Here comes the family.` : 'An alert at the base. Here comes the family.'], [F, 'Leave it to me.']] : pick([[[K, 'Contact!'], [V, 'I take the big ones.'], [D, 'There are no big ones.']], [[B, 'Bugs!'], [F, 'Step back.']], [[K, 'They come out of the sand!'], [V, 'Stay behind me!'], [D, 'You are behind me.']]])),
    gold: () => pick([[[G, 'Prove your worth.'], [V, 'Again?']], [[G, 'One try. Only one.'], [F, 'Enough.']], [[K, 'Golden warriors!'], [G, 'Show us.']]]), after: () => pick([[[G, 'Acceptable.'], [V, '“Acceptable”!']], [[G, 'You may pass.'], [D, 'Thank you. Nobody died, for once.']]]) };
  const gate = (f) => [[G, f.waiting > 1 ? `${f.waiting} orders are waiting. Only one person can let them pass.` : 'An order is waiting. Only one person can let it pass.'], [K, 'Who?'], [G, 'The one who watches.'], [V, 'Can we walk around?'], [G, 'There is no around.']];
  const camp = (f) => (f.idle ? pick([[[K, 'Nobody works at the base any more.'], [D, 'Then we camp. Sit down.']], [[V, 'When do we leave?'], [K, 'When an agent does.']]]) : pick([[[D, 'Five minutes. Drink.'], [B, 'Is there any petrol?']], [[V, 'Who ate my ration?'], [B, 'It was small.']], [[K, 'Do you think they watch us eat?'], [F, 'Yes.']]]));
  const arrived = (t) => [[K, `“${t}” is finished!`], [V, 'Thanks to me.'], [D, 'Thanks to the agents.'], [F, 'Next.']];
  const pickup = (who) => ({ marshal: [[J, 'Save me a seat at the base.'], [K, 'Oriane will drop you there.']], queen: [[Q, 'This ship smells of fear.'], [D, 'That is Vasco.']], hood: [[H, 'We already said goodbye.'], [V, 'When?'], [H, 'Tomorrow.']], brute: [[T, 'Is there a bar in this ship?'], [K, 'There is a seat belt.']] })[who];

  // ---- the guests, at the base. c: { agent (somebody at work), here (keys of the guests), best }
  const by = { marshal: 'Marshal Cole', queen: 'Briar Queen', hood: 'The Hooded One', brute: 'Moose' }, m0 = 'm0', m1 = 'm1', me = (k) => 'g:' + k;
  const GUESTS = {
    marshal: (c) => [[[me(J), 'This coffee is awful.'], [m0, 'More?'], [me(J), 'Of course.']], [[m1, 'You are a legend, sir.'], [me(J), 'Mostly, my back hurts.']], [[me(J), 'Nice base. Mine used to roll away.'], [m0, 'Ours stays where we put it.']], ...(c.agent ? [[[me(J), 'What are you doing, you?'], [c.agent.id, `“${c.agent.name}”.`], [me(J), 'Then carry on. I never saw you.']]] : []), ...(c.here.includes(Q) ? [[[me(J), 'Tell her I went out.'], [me(Q), 'I am right behind you, Marshal.']]] : [])],
    queen: (c) => [[[me(Q), 'Your alerts smell good.'], [m1, 'She is looking at me, sergeant.'], [m0, 'Do not run.']], [[me(Q), 'You sleep in metal boxes.'], [m0, 'We do not sleep, madam.']], [[m1, 'Do the creatures really obey you?'], [me(Q), 'Ask them.'], [m1, 'No, thank you.']], ...(c.agent ? [[[me(Q), 'That one works without ever looking up.'], [c.agent.id, 'Let me finish this.'], [me(Q), 'I would have liked an army of you.']]] : []), ...(c.foes ? [[[me(Q), 'Sit.'], ['bug', 'Skri?'], [me(Q), 'I said: sit.']]] : [])],
    hood: (c) => [[[me(H), 'I have seen how it ends.'], [m1, 'And?'], [me(H), 'I will say nothing.']], [[me(H), 'The page will close.'], [m0, 'We know.'], [me(H), 'And it will open again.'], [m0, 'That, we did not know.', 1]], [[m1, 'Has he been here long?'], [m0, 'Who?'], [m1, 'The… He was right there.']], ...(c.agent ? [[[me(H), 'You will forget all this.'], [c.agent.id, 'Probably. Can you hold the ladder?']]] : []), ...(c.best ? [[[me(H), `“${c.best.title}”: ${c.best.views}.`], [m1, 'Did you count them?'], [me(H), 'I felt them.']]] : [])],
    brute: (c) => [[[me(T), 'So, which one is the safe?'], [m0, 'We do not have one.'], [me(T), 'That is what somebody with a safe would say.']], [[me(T), 'A whole army, and nobody can cook.'], [m1, 'We have rations.'], [me(T), 'That is what I said.']], ...(c.agent ? [[[me(T), 'How much do they pay you?'], [c.agent.id, 'In crystals.'], [me(T), 'And where do they keep these crystals?']]] : []), ...(c.here.includes(J) ? [[[me(T), 'Marshal! Just like old times.'], [me(J), 'In the old times, you were in jail.'], [me(T), 'And you had the key.']]] : [])],
  };
  const hello = { marshal: 'Marshal Cole is landing at the base. He asks for coffee.', queen: 'The Briar Queen is landing at the base. Guards, stay calm.', hood: 'The Hooded One is at the base. Nobody saw him come in.', brute: 'Moose is landing at the base. Put the crystals away.' };
  const guest = (k, c) => GUESTS[k](c);
  const about = (g) => `${by[g.key]}, visiting the base${g.why ? `. Here to celebrate “${g.why}”, just finished` : ', brought back by the expedition'}.`;
  const greet = { marshal: ['A problem, commander?', 'I am resting. It is a job.'], queen: ['What.', 'You are very brave, or your screen is very small.'], hood: ['I was expecting you.', 'You were going to press on me. I had seen it.'], brute: ['I did not do it.', 'Easy with that finger.'] };

  // ---- the character of each agent
  const FIRST = ['Nora', 'Leo', 'Sasha', 'Mina', 'Hugo', 'Zoe', 'Yanis', 'Alix', 'Ravi', 'Jade', 'Oskar', 'Lina', 'Theo', 'Maya', 'Gus', 'Iris', 'Noah', 'Elsa', 'Marco', 'Anouk', 'Felix', 'Salome', 'Ugo', 'Wanda', 'Basil', 'Clio', 'Elliot', 'Paz', 'Remy', 'Susie', 'Ilan', 'Vera'];
  const SOULS = {
    exact: { is: 'does everything to the millimetre', gem: ['This crystal has a scratch. I will find another one.'], gas: ['The can leans. There. Now it does not lean any more.'], site: ['To the millimetre. Or we start again.'], door: ['I am reading it again. For the fourth time.'], any: ['Who put these crates here? They are not in line.', 'I am done. No. Almost.'], reply: ['Do it again. Better.', 'A comma is missing.', 'Did you check?'], foe: ['They attack in a mess. It annoys me.'], touch: ['Careful, you will leave a mark.', 'I can do better. Come back later.'] },
    sunny: { is: 'always sees the bright side', gem: ['Look how this one shines!'], gas: ['It smells bad, but it keeps you warm.'], site: ['It will be wonderful, you will see.'], door: ['I feel an idea coming. A lovely one.'], any: ['What a good day!', 'Yesterday was good. Today is better.'], reply: ['And tomorrow will be even better!', 'Now, that is the spirit!', 'We will get there.'], foe: ['At least we have visitors!'], touch: ['Oh! Hello, commander!', 'All is well here. Really well.'] },
    gloomy: { is: 'always expects the worst', gem: ['One more crystal. We will run out anyway.'], gas: ['One day, all this will blow up.'], site: ['I build. They will break it.'], door: ['I am thinking of everything that can go wrong. It takes a while.'], any: ['It is going to rain.', 'It works. That is a bad sign.'], reply: ['It will end badly.', 'That is what they say, at first.', 'Do not say I did not warn you.'], foe: ['I said so. I said so!'], touch: ['You bring bad news.', 'I knew it would be me.'] },
    poet: { is: 'speaks in verse', gem: ['The blue of a crystal is silence that froze.'], gas: ['The steam rises like a memory.'], site: ['One line. Then another. That is how you build the sky.'], door: ['Hush. A word is coming.'], any: ['The sand writes too, but it erases.', 'I have a rhyme for “crystal”. It is “crystal”.'], reply: ['It sounds beautiful, said like that.', 'You should write it down.', 'There is a poem in there.'], foe: ['They howl in free verse.'], touch: ['A hand comes down. The day hesitates.', 'You interrupt me in the middle of a line.'] },
    thinker: { is: 'asks the big questions', gem: ['If I put this crystal down, do I still exist?'], gas: ['The can is full. And me?'], site: ['I build, therefore I am. I believe.'], door: ['I am thinking. Or something is thinking me.'], any: ['Do you remember yesterday?', 'Why does this door always open when I arrive?'], reply: ['Do you say that, or is it written?', 'And what if it were the other way round?', 'Define “good”.'], foe: ['Somebody drew them too.'], touch: ['You can see me? Then I am here.', 'And you, who presses on you?'] },
    scared: { is: 'jumps at the slightest noise', gem: ['It moved. The crystal moved!'], gas: ['Is that noise normal? Is it normal?'], site: ['It is high. It is very high.'], door: ['I am staying near the door. Just in case.'], any: ['Did you hear that?', 'Who is there? Ah. My shadow.'], reply: ['Not so loud, they will hear us!', 'Do not say that!', 'Can we go inside?'], foe: ['They are here! I knew it, they are here!'], touch: ['Aaah! Ah. It is you.', 'Say something before you do that.'] },
    racer: { is: 'must always come first', gem: ['Two trips ahead! Who can beat that?'], gas: ['Stopwatch! Go!'], site: ['I put up three walls. And you?'], door: ['I think faster than all of you.'], any: ['Last one to the ship is a rock!', 'Is anybody keeping score?'], reply: ['I do it twice as fast.', 'You are on.', 'A record to beat, then.'], foe: ['Leave one for me!'], touch: ['No time! I am in the lead!', 'Are we counting points now?'] },
    hungry: { is: 'thinks about the next meal', gem: ['It looks like sugar. I tasted it. It is not sugar.'], gas: ['Green like pea soup.'], site: ['This wall looks like a pie.'], door: ['I am thinking about dinner. And a little about work.'], any: ['Is it time to eat? And now?', 'Half a ration left. Well, there was.'], reply: ['That makes me hungry.', 'Shall we talk about it over lunch?', 'Do you have a snack?'], foe: ['Can you eat those?'], touch: ['Would you have a biscuit?', 'I am chewing. One second.'] },
    dreamy: { is: 'has their head in the clouds', gem: ['I came for… oh yes. A crystal.'], gas: ['I have the can. Where is the door again?'], site: ['I built the window before the wall.'], door: ['Hmm? No, no. I am thinking.'], any: ['Has anybody seen my helmet? It is on my head. Thanks.', 'What day is it?'], reply: ['Hm? You were saying?', 'Yes. No. What was the question?', 'I was thinking about a cloud.'], foe: ['Oh, there are people.'], touch: ['Oh, a hand. How pretty.', 'Sorry, I was far away.'] },
    rules: { is: 'knows the rule book by heart', gem: ['One crystal per trip. Rule four.'], gas: ['Helmets are mandatory. Yes, you too.'], site: ['This wall has a permit. I signed it.'], door: ['I am looking it up. There is a rule for this.'], any: ['Who was running in the base? That is rule nine.', 'I write it down. I write everything down.'], reply: ['Rule twelve: no chatting.', 'You need a form for that.', 'Is that allowed?'], foe: ['They have no badge!'], touch: ['Do you have an appointment?', 'The commander must keep fingers out of the area.'] },
  };
  const KINDS = Object.keys(SOULS), hash = (s) => [...String(s)].reduce((t, c) => Math.imul(t ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  let seen = {}; try { seen = JSON.parse(localStorage.getItem('souls') || '{}'); } catch { /* private window */ }
  /** The same key always gives the same person. n: how many times this device has met them (counted again after an hour). */
  function soul(key) {
    const h = hash(key), s = seen[key] ||= { n: 0, at: 0 };
    if (Date.now() - s.at > 36e5) s.n++;
    if (Date.now() - s.at > 6e4) { s.at = Date.now(); const l = Object.entries(seen).sort((a, b) => b[1].at - a[1].at).slice(0, 60); seen = Object.fromEntries(l); try { localStorage.setItem('souls', JSON.stringify(seen)); } catch { /* private window */ } }
    return { first: FIRST[h % FIRST.length], kind: KINDS[(h >>> 9) % KINDS.length], is: SOULS[KINDS[(h >>> 9) % KINDS.length]].is, met: s.n };
  }
  /** What they say to each other, each one in character. a: agents with a soul; foes: is the base attacked. */
  function talk(a, foes) {
    const out = [];
    a.forEach((x, i) => {
      const y = a[(i + 1) % a.length], me = SOULS[x.soul.kind], back = y !== x ? [y.id, pick(SOULS[y.soul.kind].reply)] : ['guard', pick(['Copy that.', 'If you say so.', 'Back to work.'])], say = (t) => [[x.id, t], back];
      out.push([...(me[x.job] || me.any).map(say), ...me.any.map(say)]);
      if (foes) out.push(me.foe.map((t) => [[x.id, t], ['guard', 'Stay behind us.']]));
      if (x.soul.met > 1) out.push([[['m1', `${x.soul.first}! We have met ${x.soul.met - 1} times already.`], [x.id, 'Have we?'], ['m1', 'You say that every time.']], [['m1', `Still the same, ${x.soul.first}.`], [x.id, 'The same as what?'], ['m0', 'Let it go, Milo.']]]);
    });
    return out;
  }
  const touch = (x) => pick(SOULS[x.soul.kind].touch);

  // ---- the statues. s: { title, views, unit, rank 1 (50,000), 2 (500,000), 3 (a million), project (its name) }
  const step = (s) => `${big([0, 5e4, 5e5, 1e6][s.rank])} ${s.unit}`, metal = (s) => ['', 'bronze', 'gold', 'white gold'][s.rank];
  const statue = {
    start: (s) => `Building order: a ${metal(s)} statue of Ember. “${s.title}” went past ${step(s)}.`,
    cheer: (s) => pick([[['m1', 'Is that Ember?'], ['m0', `For “${s.title}”. Stand straight, Milo.`]], [['m0', `${big(s.views)} ${s.unit}. Present arms!`], ['m1', 'Is the flame real?'], ['m0', 'Touch it and see.']]]),
    about: (s) => `A ${metal(s)} statue of Ember, for “${s.title}”${s.project ? ` (${s.project})` : ''}: ${big(s.views)} ${s.unit}. The flame never goes out.`,
    chat: (s) => [[['guard', 'Why a statue of Ember?'], ['guard2', `Because “${s.title}” went past ${step(s)}.`]], [['m1', 'One day I will have mine.'], ['m0', 'With your rock.']]] };
  const words = { trek: 'Expedition', to: (f) => (f.idle ? 'At the camp, waiting for work' : `To “${f.title}”`), km: (n) => `${(n / 1000).toFixed(1)} km`, mark: (n) => (n < EPISODES.length ? `episode ${n + 1} of ${EPISODES.length}: ${EPISODES[n][0]}` : 'told. They are still walking'), wait: (f) => `${f.waiting} order${f.waiting > 1 ? 's' : ''} waiting`,
    log: { nest: (t) => `Nest attacked: ${t.name}${t.pct == null ? '' : `, ${t.pct} %`}`, fell: (t) => `Nest destroyed: ${t.name}, finished`, done: (t) => `Arrived: “${t}”, finished`, met: (k) => `Met: ${names[k]}`, land: (i) => `Entered: ${lands[i]}`, gate: (f) => `Stopped at the wardens’ gate: ${words.wait(f)}` } };
  return { names, by, lands, episodes: EPISODES, road, nest, wave, gate, camp, arrived, pickup, guest, about, greet, hello, soul, talk, touch, statue, words, hash };
})();
