"""A made-up studio: three invented projects and their agents. The day goes round in five minutes:
calm, a raid, an overloaded computer, then everybody stops, the base falls, and the first agent back rebuilds it."""
import time

START = time.time()
ROUND = 300
PROJECTS = [{"id": "orbit", "name": "Orbit Shop", "tag": "Orbit", "color": "#f0913c"},
            {"id": "tidal", "name": "Tidal Notes", "tag": "Tidal", "color": "#56c7ea"},
            {"id": "fern", "name": "Fern Weather", "tag": "Fern", "color": "#a9cf2f"}]
TURNS = {"write": ["checkout.tsx", "editor.css", "forecast.py", "README.md"], "read": ["schema.sql", "routes.ts", "how to cache a tile server"],
         "run": ["Run the unit tests", "Build the site", "Check the types"], "web": ["The payment page on a phone", "The release notes"], "lead": ["Split the review in three"], "think": [""]}
CREW = [("a1", "Rework the checkout page", "orbit", ["write", "run", "write", "read"], 0), ("a2", "Fix the coupon bug", "orbit", ["read", "run", "write"], 0),
        ("a3", "Offline mode for notes", "tidal", ["write", "write", "run"], 2), ("a4", "Review the sync code", "tidal", ["lead", "read", "think"], 3),
        ("a5", "Rain radar on the map", "fern", ["run", "write", "read"], 0), ("a6", "Nightly data import", "fern", ["run", "read"], 0)]
CARDS = [{"id": "coupon", "kind": "alert", "project": "orbit", "title": "Checkout tests are failing", "text": "2 of 48 tests fail since the coupon change. The agent wants to roll the change back first, then fix it.", "yes": "Roll back", "no": "Keep it"},
         {"id": "radar", "kind": "idea", "project": "fern", "title": "Show the radar on the home page?", "text": "It takes 40 KB more. The agent has both versions ready.", "yes": "Show it", "no": "Not now"},
         {"id": "notes", "kind": "review", "project": "tidal", "title": "Release notes 2.4 are ready", "text": "Six lines, no screenshot. Publishing waits for your yes.", "yes": "Publish", "no": "Change them"},
         {"id": "price", "kind": "review", "project": "orbit", "title": "New price table", "text": "Three plans instead of five. Same prices.", "yes": "Approve", "no": "Refuse"}]
GARAGE = [{"name": "Weekly report", "when": "Mondays, 08:00"}, {"name": "Backup check", "when": "every night, 02:00"}, {"name": "Broken links", "when": "Sundays, 10:00"},
          {"name": "Dependency updates", "when": "Fridays, 14:00"}, {"name": "Uptime digest", "when": "every day, 07:00"}]

TROPHIES = [{"title": "Rain radar launch video", "project": "fern", "count": 612000, "unit": "views"}, {"title": "Orbit Shop 2.0", "project": "orbit", "count": 74000, "unit": "downloads"}]

# what was finished: some of it before you came, the rest during the round (second of the round, kind, title, project)
BEFORE = [(41, "agent", "Shrink the product pictures", "orbit"), (96, "build", "Tidal Notes 2.3", "tidal"), (163, "agent", "Translate the settings page", "tidal"), (240, "build", "Storm warnings", "fern")]
DURING = [(48, "agent", "Update the price table", "orbit"), (118, "build", "Orbit Shop 3.0", "orbit"), (150, "agent", "Rain radar on the map", "fern")]


def state():
    t, lap = (time.time() - START) % ROUND, int((time.time() - START) // ROUND)
    finished = [{"id": f"{lap}-{at}", "kind": kind, "title": title, "project": project, "at": int(time.time() - t + at)} for at, kind, title, project in reversed(DURING) if t >= at] + [
        {"id": f"before-{ago}", "kind": kind, "title": title, "project": project, "at": int(START - ago * 60)} for ago, kind, title, project in BEFORE]
    working = t < 170 or t > 245  # everybody rests between 170 and 245 seconds: the base falls
    here = CREW if t < 150 else CREW[:4] if t < 170 else CREW[:max(1, int((t - 235) / 10))] if working else []
    crew = []
    for i, (key, name, project, jobs, helpers) in enumerate(here):
        turn = int((t + i * 7) / 18)
        job = jobs[turn % len(jobs)]
        crew.append({"id": key, "name": name, "project": project, "job": job, "what": TURNS[job][(turn + i) % len(TURNS[job])], "helpers": helpers if job in ("lead", "write") else 0, "min": 4 + i * 6 + int(t / 60)})
    up = lambda a, b, s: min(100, int(a + (b - a) * t / s))
    builds = [{"project": "orbit", "title": "Orbit Shop 3.0", "goals": ["Three plans instead of five", "Checkout in two steps", "48 tests pass", "Online"], "pct": up(56, 100, 120)}, {"project": "tidal", "title": "Offline notes", "goals": ["Works without a network", "Nothing lost when two people write", "Online"], "pct": up(28, 74, ROUND)}, {"project": "fern", "title": "Radar map tiles", "pct": up(4, 48, ROUND)}]
    cpu = 94 if 95 < t < 130 else 12 if not working else 58 + int(t / 4) % 9
    return {"demo": True, "projects": PROJECTS, "agents": crew, "builds": [b for b in builds if b["pct"] < 100], "cards": CARDS if t > 35 else CARDS[1:], "machine": {"cpu": cpu, "ram": 61}, "garage": GARAGE, "finished": finished, "trophies": TROPHIES}
