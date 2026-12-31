'use strict';
// ------------------------------------------------------------ the story of the base: what its people say when they wonder about their world
// Vega, the sergeant who would rather not know · Milo, the recruit who counts everything · the operator, who has the records · Oriane, the pilot who has seen the edge · Skri, an alert with manners · the workers, your real agents
// What makes it strange is true: time stops when the page is closed, the night follows your clock, an agent that leaves forgets, the swarm is made of alerts. WORLD.facts() gives the real figures.
// MAIN is only read, one chapter at a time, in the window of the story (localStorage "saga"): nothing is played on the base any more. A chapter that needs a missing fact says so. POKE: what they answer when they are touched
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
  const POKE = { // touched again and again
    m0: ['Commander.', 'I have a south to watch.', 'An order, or a test?', 'You press a lot when it gets late.', 'Behind your window, is somebody watching you too?', 'Dismissed.'],
    m1: ['Yes, Commander?', 'You picked me?', 'That tickles, in the armour.', 'You know that I can feel you?', 'And what if I pressed on you?', 'Sergeant! It is happening again.', 'Seven times. I counted. Nobody ever stayed with me that long.'],
    man: ['At your orders.', 'I am listening.', 'Me again?', 'I have a name, you know.', 'Milo says you have hands. Is it true?', 'All right. We are friends now.'],
    skri: ['Skrrr?', 'Ouch.', 'I am an alert, not a button.', 'Fix me if you like. But do not tickle me.'],
    pilot: ['Oriane, listening.', 'Do not touch the pilot.', 'The edge is still there. I checked.'],
  };
  const words = { mark: (n, t) => (n < MAIN.length ? `chapter ${n + 1} of ${MAIN.length}: ${t}` : 'read to the end') };

  // ---- where the reader is
  let main = 0; try { main = JSON.parse(localStorage.getItem('saga') || '{}').main || 0; } catch { /* private window */ }
  const to = (n) => { main = Math.max(0, Math.min(MAIN.length, n)); try { localStorage.setItem('saga', JSON.stringify({ main })); } catch { /* private window */ } };
  const poke = (who, n) => { const l = POKE[who] || POKE.man; return l[Math.min(n, l.length - 1)]; };
  return { names, poke, chapters: MAIN, at: () => main, mark: () => words.mark(main, MAIN[main]?.[0]), next: () => to(main + 1), again: () => to(1) };
})();
