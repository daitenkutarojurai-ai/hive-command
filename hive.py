#!/usr/bin/env python3
"""Hive Command: a base-building dashboard for your AI agents.

    python3 hive.py --demo     a made-up studio, to look around
    python3 hive.py            your own Claude Code sessions, read from this computer

No dependency, no account, nothing leaves your machine. It only reads the start and the end of Claude Code's local
session files (~/.claude/projects), and it listens on 127.0.0.1 only.
"""
import argparse, json, os, re, subprocess, sys, threading, time, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
SESSIONS = Path.home() / ".claude/projects"
COLORS = ["#f0913c", "#56c7ea", "#a9cf2f"]
JOBS = [(r"^(Edit|Write|NotebookEdit)$", "write"), (r"^(Read|Grep|Glob|ToolSearch|WebSearch|WebFetch|Skill)$", "read"),
        (r"[Bb]rowser|chrome|computer", "web"), (r"^(Agent|Task|Workflow|SendMessage)$", "lead"), (r"^Bash$", "run")]


def load(path, default):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return default


# ---------------------------------------------------------------- your Claude Code sessions

started, names, homes, BOOT = {}, {}, {}, time.time()


def tail(f, size=60_000):
    with f.open("rb") as h:
        h.seek(max(0, f.stat().st_size - size))
        return h.read().decode(errors="replace").splitlines()


def doing(lines):
    """The last thing done, or None when the session has given its answer and rests."""
    for line in reversed(lines):
        if '"stop_reason":"end_turn"' in line or '"subtype":"turn_duration"' in line or '"subtype":"stop_hook_summary"' in line:
            return None
        if '"stop_reason":"stop_sequence"' in line or '"text":"[Request interrupted by user' in line or '"content":"[Request interrupted by user' in line:
            return None  # stopped by you, or by a limit
        if '"type":"tool_use"' in line and (m := re.search(r'"name":"([\w-]+)","input"', line)):
            return next((job for rx, job in JOBS if re.search(rx, m[1])), "run")
        if '"type":"user"' in line and '"tool_result"' not in line:
            return "think"
    return "think"


def detail(lines):
    """What the last action was about: a file name, or the sentence that goes with a command."""
    for line in reversed(lines):
        if '"type":"tool_use"' in line:
            if m := re.search(r'"(?:file_path|notebook_path)":"([^"]+)"', line):
                return re.split(r"[/\\]", m[1])[-1][:60]
            if m := re.search(r'"(?:description|query|pattern)":"((?:[^"\\]|\\.)*)"', line):
                return re.sub(r"\\.", " ", m[1])[:90]
            return ""
    return ""


def title(f, lines):
    for line in lines:
        if m := re.search(r'"(?:custom|ai)Title":"((?:[^"\\]|\\.)*)"', line[:600]):
            try:
                names[f.name] = json.loads(f'"{m[1]}"', strict=False)[:90]
            except ValueError:
                names[f.name] = m[1][:90]
    return names.get(f.name, "New session")


def folder(f, lines):
    """The project folder of a session: the git repository it works in, else the folder it was started in."""
    here = next((m[1].replace("\\\\", "\\") for line in reversed(lines) if (m := re.search(r'"cwd":"((?:[^"\\]|\\.)*)"', line))), "")
    if f.name not in homes:
        with f.open("rb") as h:
            m = re.search(r'"cwd":"((?:[^"\\]|\\.)*)"', h.read(60_000).decode(errors="replace"))
        homes[f.name] = m[1].replace("\\\\", "\\") if m else here
    if not here:
        return homes[f.name]
    for p in (Path(here), *Path(here).parents):
        if p != Path.home() and (p / ".git").exists():
            if (p / ".git").is_file():  # a worktree belongs to the project it was made from
                m = re.match(r"gitdir: (.+)[/\\]\.git[/\\]worktrees[/\\]", (p / ".git").read_text(errors="replace"))
                return m[1] if m else str(p)
            return str(p)
    return homes[f.name]


def touched(lines):
    """What its last actions were about, to recognise the project of a session started somewhere else."""
    return " ".join(line[m.start():m.start() + 700] for line in lines[-60:] if '"type":"tool_use"' in line and (m := re.search(r'"input":', line)))


def agents(minutes=15):
    out, now = [], time.time()
    for f in SESSIONS.glob("*/*.jsonl"):
        try:
            quiet, extra = now - f.stat().st_mtime, f.with_suffix("") / "subagents"
            helpers = sum(1 for s in extra.rglob("*.jsonl") if s.stat().st_mtime > now - 180) if quiet < 6 * 3600 and extra.is_dir() else 0
            if quiet > minutes * 60 and not helpers:
                continue
            lines = tail(f)
            where = folder(f, lines)
        except OSError:
            continue
        job = doing(lines) or ("lead" if helpers else None)  # it has answered, but its helpers are still at work
        if not job:
            started.pop(f.name, None)
            continue
        since = started.setdefault(f.name, now)
        out.append({"id": f.stem[:16], "name": title(f, lines), "job": job, "folder": where, "touched": touched(lines), "helpers": helpers,
                    "what": "" if job == "think" else detail(lines), "min": int(now - since) // 60 if since - BOOT > 30 else None})
    return sorted(out, key=lambda a: a["id"])[:12]


def slug(text):
    return re.sub(r"\W+", "-", text.lower()).strip("-") or "project"


def settings(path):
    """config.json is written by hand: keep what is right in it, and say what is not."""
    if not path.exists():
        return {}, ""
    conf, wrong, projects = load(path, None), "", []
    if not isinstance(conf, dict):
        return {}, "config.json can't be read: check its commas and quotes."
    listed = conf.get("projects") or []
    for p in listed if isinstance(listed, list) else []:
        if not isinstance(p, dict) or not isinstance(p.get("name"), str) or not p["name"].strip():
            wrong = "config.json: a project without a name was left out."
            continue
        name, color = p["name"].strip(), str(p.get("color") or "")
        if re.fullmatch(r"#[0-9a-fA-F]{3}", color):
            color = "#" + "".join(c * 2 for c in color[1:])
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
            wrong = f"config.json: the color of {name} must look like #f0913c." if color else wrong
            color = ""
        match = "[-_ ]?".join(map(re.escape, re.split(r"[-_\s]+", name)))  # Tidal Notes, tidal-notes, tidal_notes, TidalNotes
        try:
            re.compile(p.get("match") or match)
            match = p.get("match") or match
        except (re.error, TypeError):
            wrong = f"config.json: the match of {name} is not a valid pattern."
        projects.append({"id": slug(name), "name": name, "tag": str(p.get("tag") or name[:9]), "color": color, "match": match})
    garage = [{"name": str(g["name"]), "when": str(g.get("when") or "")} for g in conf.get("garage") or [] if isinstance(g, dict) and g.get("name")] if isinstance(conf.get("garage") or [], list) else []
    trophies = [{"title": str(t["title"]), "project": slug(str(t["project"])) if t.get("project") else "", "count": t["count"], "unit": str(t.get("unit") or "views")} for t in conf.get("trophies") or [] if isinstance(t, dict) and t.get("title") and type(t.get("count")) in (int, float)] if isinstance(conf.get("trophies") or [], list) else []
    return {"projects": projects, "garage": garage[:6], "trophies": trophies[:20]}, wrong


def sort_by_project(crew, conf, builds):
    """Gives each agent its project: the ones of config.json, or else simply the folder it works in."""
    listed, found = conf.get("projects"), {}
    for a in crew:
        path, recent = a.pop("folder"), a.pop("touched")
        a["project"] = ""
        if listed:  # the name and the folder first, then the files it touches
            for text in (f"{a['name']} {path}", recent):
                hits = [(len(re.findall(p["match"], text, re.I)), p["id"]) for p in listed]
                if max(hits)[0]:
                    a["project"] = max(hits)[1]
                    break
        elif path and Path(path) != Path.home():
            a["project"] = slug(Path(path).name)
            found.setdefault(a["project"], {"id": a["project"], "name": Path(path).name})
    for b in () if listed else builds:  # a build has its site too, even with nobody on it
        if b["project"]:
            found.setdefault(b["project"], {"id": b["project"], "name": b["project"].replace("-", " ").capitalize()})
    return [{"id": p["id"], "name": p["name"], "tag": p.get("tag") or p["name"][:9], "color": p.get("color") or COLORS[i % 3]} for i, p in enumerate(listed or found.values())]


# ---------------------------------------------------------------- this computer

last_cpu, last_share, jobs = None, None, (0, [])


def machine():
    global last_cpu, last_share
    cpu = ram = None
    try:  # Linux: the share of time the processors were busy since the last look
        t = [int(x) for x in Path("/proc/stat").read_text().split("\n", 1)[0].split()[1:9]]
        now, last_cpu, was = (sum(t), t[3] + t[4]), (sum(t), t[3] + t[4]), last_cpu
        if was and now[0] > was[0]:
            cpu = last_share = round(100 - 100 * (now[1] - was[1]) / (now[0] - was[0]))
        m = {k: int(v.split()[0]) for k, v in (x.split(":") for x in Path("/proc/meminfo").read_text().splitlines() if ":" in x)}
        ram = round(100 - 100 * m["MemAvailable"] / m["MemTotal"])
    except (OSError, ValueError, KeyError):
        pass
    cpu = last_share if cpu is None else cpu
    if cpu is None and hasattr(os, "getloadavg"):  # macOS, or the first look
        cpu = min(100, round(100 * os.getloadavg()[0] / (os.cpu_count() or 1)))
    return {"cpu": cpu, "ram": ram}


def crontab():
    """Your scheduled jobs wait in the garage. Read again every 10 minutes."""
    global jobs
    if time.time() - jobs[0] > 600:
        jobs = (time.time(), scheduled())
    return jobs[1]


def scheduled():
    try:
        text = subprocess.run(["crontab", "-l"], capture_output=True, text=True, timeout=3).stdout
    except (OSError, subprocess.SubprocessError):
        return []
    out = []
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or re.match(r"^\w+\s*=", line):
            continue
        parts = line.split(None, 1 if line.startswith("@") else 5)
        if len(parts) in (2, 6):
            command = re.sub(r"\s*(>|2>|\|).*", "", parts[-1])
            words = [w for w in command.split() if not w.startswith("-") and "=" not in w]
            name = next((Path(w).stem for w in reversed(words) if re.search(r"\.(py|sh|js|mjs|rb)$", w)), Path(words[0]).name if words else "job")
            out.append({"name": name.replace("-", " ").replace("_", " "), "when": " ".join(parts[:-1])})
    return out[:6]


# ---------------------------------------------------------------- what was finished lately

HOURS, SHORT, GRACE = 8, 3, 60  # an object stays 8 hours at the base; an agent must have worked 3 minutes, and be gone for 60 seconds
working, rested = {}, None


def full(build):
    return type(build.get("pct")) in (int, float) and build["pct"] >= 100


def finished(crew, builds, data, now=None):
    """An agent that stops after some minutes of work, or a build file that reaches 100: the squad brings back one object for each."""
    global rested
    now, new = now or time.time(), []
    if rested is None:
        kept = load(data / "finished.json", [])
        rested = [x for x in kept if isinstance(x, dict) and {"id", "title", "project", "at"} <= x.keys()] if isinstance(kept, list) else []
    for a in crew:
        working.setdefault(a["id"], {"since": now}).update(seen=now, title=a["name"], project=a["project"])
    for key, w in list(working.items()):
        if now - w["seen"] > GRACE:
            del working[key]
            if w["seen"] - w["since"] >= SHORT * 60:
                new.append({"id": f"a-{key}-{int(w['seen'])}", "kind": "agent", "title": w["title"], "project": w["project"], "at": int(w["seen"])})
    if new:
        rested = [x for x in rested if now - x["at"] < HOURS * 3600] + new
        (data / "finished.json").write_text(json.dumps(rested), encoding="utf-8")
    built = [{"id": f"b-{b['project']}-{slug(str(b['title']))}", "kind": "build", "title": str(b["title"]), "project": b["project"], "at": int(b["at"])} for b in builds if full(b)]
    return sorted((x for x in rested + built if now - x["at"] < HOURS * 3600), key=lambda x: -x["at"])[:12]


# ---------------------------------------------------------------- what the page shows

last, one = (0, None), threading.Lock()


def real(data):
    """Looked up at most every 1.5 s, however many pages are open."""
    global last
    with one:
        if time.time() - last[0] > 1.5:
            last = (time.time(), look(data))
        return last[1]


def look(data):
    crew, (conf, wrong) = agents(), settings(data / "config.json")
    cards = [{**c, "id": f.stem, "project": slug(str(c["project"])) if c.get("project") else ""} for f in sorted((data / "cards").glob("*.json")) if isinstance(c := load(f, None), dict) and c.get("title")]
    builds = [{**b, "at": f.stat().st_mtime, "project": slug(str(b["project"])) if b.get("project") else ""} for f in sorted((data / "builds").glob("*.json")) if isinstance(b := load(f, None), dict) and b.get("title")]
    projects = sort_by_project(crew, conf, builds)  # gives each agent its project: before the rest
    return {"projects": projects, "warning": wrong, "agents": crew, "finished": finished(crew, builds, data), "builds": [{k: v for k, v in b.items() if k != "at"} for b in builds if not full(b)][:6], "cards": cards, "machine": machine(), "garage": conf.get("garage") or crontab(), "trophies": conf.get("trophies") or []}


class Page(SimpleHTTPRequestHandler):
    def __init__(self, *a, source, data, host, **k):
        self.source, self.data, self.hosts = source, data, host
        super().__init__(*a, directory=str(HERE / "public"), **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("cache-control", "no-cache")
        self.send_header("x-content-type-options", "nosniff")
        self.send_header("content-security-policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        super().end_headers()

    def answer(self, value, code=200):
        body = json.dumps(value).encode()
        self.send_response(code)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def ours(self):
        """Only this computer's own page may ask: another website open in the browser may not."""
        origin = self.headers.get("origin")
        return self.headers.get("host") in self.hosts and (not origin or urlparse(origin).netloc in self.hosts)

    def do_GET(self):
        if urlparse(self.path).path != "/api/state":
            return super().do_GET()
        if not self.ours():
            return self.answer({"error": "not allowed"}, 403)
        try:
            state = self.source()
        except Exception as e:  # the page keeps its last picture and asks again
            print(f"{type(e).__name__}: {e}", file=sys.stderr)
            return self.answer({"error": "see the terminal"}, 500)
        return self.answer(state)

    def do_POST(self):
        """Your answer to a card: written to answers.jsonl, for the script or the agent that asked."""
        try:
            size = int(self.headers.get("content-length") or 0)
        except ValueError:
            size = -1
        if urlparse(self.path).path != "/api/answer" or not self.ours() or not 0 <= size <= 10_000 or "json" not in (self.headers.get("content-type") or ""):
            return self.answer({"error": "not allowed"}, 403)
        try:
            body = json.loads(self.rfile.read(size))
        except ValueError:
            body = None
        if not isinstance(body, dict):
            return self.answer({"error": "not understood"}, 400)
        card = next((f for f in (self.data / "cards").glob("*.json") if f.stem == body.get("id")), None) if self.data else None  # one of the files that are there, never a path
        if not card:
            return self.answer({"error": "no such card"}, 404)
        with (self.data / "answers.jsonl").open("a") as h:
            h.write(json.dumps({"id": body["id"], "answer": str(body.get("answer"))[:20], "note": str(body.get("note") or "")[:2000], "at": int(time.time())}) + "\n")
        (self.data / "answered").mkdir(exist_ok=True)
        card.replace(self.data / "answered" / card.name)
        return self.answer({"ok": True})


def main():
    a = argparse.ArgumentParser(description="A base-building dashboard for your AI agents.")
    a.add_argument("--demo", action="store_true", help="show a made-up studio")
    a.add_argument("--port", type=int, default=4455)
    a.add_argument("--data", type=Path, default=Path.home() / ".hive-command", help="folder of config.json, cards/ and builds/ (default: ~/.hive-command)")
    a.add_argument("--no-open", action="store_true", help="do not open the browser")
    o = a.parse_args()
    if o.demo:
        import demo
        source, data = demo.state, None
    else:
        for x in ("cards", "builds"):
            (o.data / x).mkdir(parents=True, exist_ok=True)
        source, data = partial(real, o.data), o.data
        if wrong := settings(o.data / "config.json")[1]:
            print(wrong)
        if not SESSIONS.is_dir():
            print("No Claude Code session found on this computer yet. To look around: python3 hive.py --demo")
    hosts = {f"127.0.0.1:{o.port}", f"localhost:{o.port}"}
    ThreadingHTTPServer.allow_reuse_address = os.name != "nt"  # on Windows two programs could take the same port
    try:
        server = ThreadingHTTPServer(("127.0.0.1", o.port), partial(Page, source=source, data=data, host=hosts))
    except OSError as e:
        sys.exit(f"Port {o.port} is not free ({e.strerror}). Try: python3 hive.py --port {o.port + 1}")
    url = f"http://127.0.0.1:{o.port}/"
    print(f"Hive Command is on {url}{' (demo)' if o.demo else ''}. Ctrl+C to stop.", flush=True)
    if not o.no_open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()


if __name__ == "__main__":
    main()
