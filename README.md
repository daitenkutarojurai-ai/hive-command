# Hive Command

**Your AI agents, as a living base.** A dashboard inspired by StarCraft: every Claude Code session on your computer becomes a worker, every project gets its own building site, and when nobody works any more, the swarm takes the base.

![The base with six agents at work](docs/base.jpg)

```bash
git clone https://github.com/daitenkutarojurai-ai/hive-command
cd hive-command
python3 hive.py --demo     # a made-up studio, to look around
python3 hive.py            # your own Claude Code sessions
```

Python 3.9 or newer. Nothing to install, no account, no API key, and nothing leaves your computer.

## Everything on the map is something real

| On the base | In real life |
|---|---|
| A worker, in the colour of its project | An agent at work, right now |
| It mines crystals | It reads files or searches the web |
| It comes back from the refinery with gas | It runs commands |
| It welds at a building site | It writes code. One site per project |
| Little drones around it | The helpers (subagents) it started |
| A building that goes up, then takes off | A build you follow, from 0 to 100 % |
| Machines parked in the garage | Your scheduled jobs (`crontab`) |
| Night falls | It is evening where you are |
| A convoy leaves, a tower lights up | A build starts, a build is finished |
| Raiders from the south | A card marked `alert` waits for you |
| A giant | Your computer is above 90 % |
| The base in ruins | No agent is working. The first one back rebuilds it |
| A squad boards a dropship, and the second screen follows it | It goes to a build, or to an agent at work |
| It comes home with a crate or a cogwheel over its head | A build reached 100 %, or an agent finished its work |
| The objects on the ground, in the colour of their project | Everything that was finished in the last eight hours |
| A nest, and its life bar | A build, and what is left to do |
| Golden wardens at a gate | Orders that wait for your answer |
| The camp fire | Nobody works, so nobody walks |
| Somebody on the road with a load | One of your agents, and its real work |
| A drone with a crate, a beam or a cogwheel | The mothership sends parts to the building sites |
| A statue with a burning torch, and the flames around it | What you are proud of, past 50,000 |

When a build starts or ends, a short film plays once beside your own base, live: a convoy at the start, the goals ticked one by one at the end. "No more films" turns them off.

![Mission accomplished: a build is finished and its goals are ticked](docs/film.jpg)

**What is finished stays in sight.** The squad stays out until a task ends. Then it finds an object on the road, brings it home and puts it down at the base, where it stays for eight hours. The list "Brought back", beside the base, says what each one is and when it was finished. Finished while the page was closed? The squad lands with it when you come back.

The operator, at the bottom left of the base, says one thing: how the base is doing right now. Click a worker, a site or an object and she talks about that one.

The others say little: one short sentence above their head, with their name, then a long silence. More than half of the time it is what they are really working on, the rest is a joke. Every agent has a character, always the same one: a poet, a pessimist, somebody who knows the rule book by heart. Touch one: they answer at once.

The view comes a little closer to the ship that brings something back, by itself; **Auto** turns that off. **+** and **−** zoom, drag to move, and a small map shows where you are. At most a few guards and workers are drawn at the same time: enough to follow, and the lists under the base name them all.

## The expedition

![The base in orbit, and beside it the squad on its expedition, on the road](docs/expedition.jpg)

Five soldiers walk out of the command post, board a dropship and leave the base. From there the second screen follows them: the landing, the winding road, the bridge, the nests, the way back. Each project has its own land: a temple under the ash with a river of fire, a town the swarm is eating, a station over the void, the living world of the swarm. Where they go, what they fight and when they rest all come from your real work. From time to time they ask you for an order, never more than once every eight minutes, and you have twenty seconds to choose. Without an answer, they decide.

Thirteen questions can come up on the road: two paths, a door without a wall, a lost little creature. Your answer changes what happens next, a fight, a storm, a camp, or a piece of an old lamp. Twelve pieces make it whole.

Click the screen to open the journal: what they did today, thirty-five short episodes of their adventures, and the story of the base, to read one at a time, when you feel like it. One at a time too, the people of these stories come and stay at the base for a while, tired and not very polite.

Under the base, one small column per project lists every agent and every build.

| The swarm attacks | Nobody works: the base falls |
|---|---|
| ![A raid](docs/raid.jpg) | ![The ruins](docs/ruins.jpg) |

On a computer the two screens stand side by side. In a narrow window the base turns upright and the expedition goes under it, so nothing scrolls sideways:

<img src="docs/narrow.jpg" width="280" alt="The base in a narrow window">

**Work mode**, top right, hides every animated scene behind a black band and keeps the words and the numbers. Your choice is remembered. With the system setting "reduce motion", the base stays on screen as one still picture that is drawn again when something changes.

## Name your projects

Without any setting, a project is simply the folder an agent works in. To choose names and colours, write `~/.hive-command/config.json`:

```json
{
  "projects": [
    { "name": "Orbit Shop", "tag": "Orbit", "color": "#f0913c", "match": "orbit-shop|checkout" },
    { "name": "Tidal Notes", "tag": "Tidal", "color": "#56c7ea" }
  ]
}
```

`match` is looked for in the session's name and folder first, then in the files it touches. Without it, the name itself is looked for, written with spaces, dashes or underscores. The base has three plots: the first projects of the list get them, and a busy project takes the place of an idle one.

A statue for what went really well: `"trophies": [{ "title": "Launch video", "project": "Orbit Shop", "count": 612000, "unit": "views" }]`. Bronze from 50,000, gold from 500,000, white gold from a million. The best one gets the statue, the next six a flame around it.

The garage shows your `crontab`. To show something else: `"garage": [{ "name": "nightly tests", "when": "02:00" }]`.

## Let your agents ask you things

Any script or agent can drop a small file, and it shows up on the page.

**A question for you**: `~/.hive-command/cards/<any-name>.json`

```json
{ "kind": "alert", "project": "orbit-shop", "title": "Checkout tests are failing", "text": "Roll the change back first?", "yes": "Roll back", "no": "Keep it" }
```

`kind` is `alert`, `review` or `idea`. Swipe right for yes, left for no. Your answer is added to `~/.hive-command/answers.jsonl`:

```json
{"id": "any-name", "answer": "yes", "note": "", "at": 1798620038}
```

**A build to follow**: `~/.hive-command/builds/<any-name>.json`. Write it again when the number changes. At 100, the squad brings it back to the base; delete the file whenever you like after that.

```json
{ "project": "orbit-shop", "title": "Orbit Shop 3.0", "pct": 56, "goals": ["Checkout in two steps", "All tests pass", "Online"] }
```

`goals` is optional: they are the lines ticked in the film at the end.

Lines like these in your `CLAUDE.md` are enough for your agents to use it:

```markdown
When you need a yes or a no from me and can go on with something else, write ~/.hive-command/cards/<any-name>.json like this:
{"kind": "review", "project": "<folder name>", "title": "<the question>", "text": "<one sentence>", "yes": "Yes", "no": "No"}
Use "kind": "alert" if it is urgent. Then look for my answer in ~/.hive-command/answers.jsonl.
During a long build, keep ~/.hive-command/builds/<any-name>.json up to date, and delete it at the end:
{"project": "<folder name>", "title": "<what is being built>", "pct": 40}
```

A file without a `title` is left out.

## Works on

| | Agents, cards, builds | Processor | Memory | Scheduled jobs |
|---|---|---|---|---|
| Linux | yes | yes | yes | yes |
| macOS | yes | yes (load average) | no | yes |
| Windows (`py hive.py`) | yes | no | no | with `garage` in `config.json` |

It was tested on Linux. If something is wrong elsewhere, open an issue.

## What it does not do

It watches and it asks. It does not start, stop or change your agents, and it never sends them anything: they read your answers if you told them to. It sees Claude Code sessions of this computer only (`~/.claude/projects`); other tools can still use cards and builds.

## Privacy

`hive.py` reads the start and the end of Claude Code's local session files to know what each agent is doing. It listens on `127.0.0.1` only, refuses requests that come from another website, and makes no network call at all.

## How it is made

Two small Python files and five small JavaScript files, no framework, no build step.

| File | Role |
|---|---|
| `hive.py` | The local server: sessions, computer, cards, builds |
| `demo.py` | The made-up studio of `--demo` |
| `public/base.js` | The base: movement, fights, fall and rebuilding, drawn on a canvas |
| `public/story.js` | The story of Vega, Milo and the operator, in chapters, and what they answer when they are touched |
| `public/world.js` | What the base shows, what the operator says (`line`), and what the others say (`quip`) |
| `public/cinema.js` | The two films, at the start and at the end of a build |
| `public/app.js` | The page around it: the cards and work mode |
| `public/kit.js` | Small helpers they share |

Every picture is original: 3D models rendered in Blender, and a generated portrait animated by hand-written code.

## Licence

[MIT](LICENSE), pictures included. Hive Command is a fan-made tribute to a genre. It is not affiliated with, or endorsed by, Blizzard Entertainment or Anthropic, and contains none of their assets. StarCraft is a trademark of Blizzard Entertainment, Inc. Claude is a trademark of Anthropic, PBC.
