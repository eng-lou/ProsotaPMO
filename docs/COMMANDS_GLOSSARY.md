# ProsotaPMO — Commands Glossary (Plain English)

A running list of every terminal command used to build and run this project, with a plain-English explanation of what it does and why we use it. Written for learning purposes — so you could rebuild or operate this project yourself without needing to already know these tools.

Companion to `docs/LEARNING_LOG.md` (the story of what happened) and `PROJECT_STATE.md`/`ARCHITECTURE.md` (the technical reference). Updated at the end of every session whenever a new command type gets used.

Commands are grouped by tool. Within each group, the most commonly used ones are listed first.

---

## Git (version control — tracks every change to the code over time)

| Command | What it does |
|---|---|
| `git status` | Shows what's changed since the last save point (which files are new, edited, or deleted). The safest "what's going on?" command — never changes anything. |
| `git log --oneline` | Shows the history of past saves ("commits"), one line each, newest first. |
| `git diff` | Shows the exact line-by-line changes that haven't been saved yet. |
| `git add <file>` | Stages a file — marks it as "ready to be included in the next save." Doesn't save it yet. |
| `git commit -m "message"` | Actually saves the staged changes, with a short note explaining why. This is the core "save my work" action in Git. |
| `git push` | Uploads your saved commits to GitHub (the online copy), so they're backed up and shareable. |
| `git branch` | Lists the different parallel lines of work ("branches"). We currently do all work on `main`. |
| `git checkout -- <file>` | Throws away any un-saved edits to one specific file and puts it back exactly as it was at the last commit. Used to cleanly undo a whole run of failed experimental changes to a file, without touching any other files that had separate, wanted changes mixed into the same working copy. |
| `git show HEAD:<path>` | Prints out an old (last-committed) version of a file without actually restoring it — used to pull just a snapshot for reference/copying, while leaving the current working file untouched. |
| `git remote set-url origin <url>` | Changes which GitHub address `git push`/`git pull` actually talk to for this folder — used after a repo got renamed on GitHub's side, so this computer's copy points at the new name instead of relying on GitHub's redirect indefinitely. |
| `git clone --depth 1 <url>` | Downloads a copy of someone else's public GitHub project to read its code, but only the latest snapshot (not its whole history) — much faster, used purely for research (reading how another Gantt-chart tool solved a layout problem) rather than to actually work on that project. |
| `git fetch origin` | Downloads GitHub's latest history *without* merging it into your own work yet — used to check "has anything changed on GitHub that I don't have locally?" before pushing. |
| `git rebase origin/main` | Replays your own not-yet-pushed commits on top of whatever's newly on GitHub (here, two small README edits made directly on GitHub's website), so the history stays a single straight line instead of a tangled merge. Used when `git push` is rejected because the remote has commits you don't have yet. |

---

## Backend — Python / FastAPI (the server that stores and manages data)

| Command | What it does |
|---|---|
| `python -m venv .venv` | Creates an isolated, private set of Python software just for this project (a "virtual environment"), so it doesn't clash with anything else installed on the computer. |
| `.venv\Scripts\activate` (Windows) | Switches the terminal into using that private set of Python software. You do this once per terminal session before running backend commands. |
| `pip install -r requirements.txt` | Reads the list of required software packages from `requirements.txt` and installs them all — this is how FastAPI, SQLAlchemy, etc. get onto the machine. |
| `pip install -r requirements-dev.txt` | Same as above, but also installs extra tools only needed for development/testing (like `pytest`), not for running the real app. |
| `uvicorn app.main:app --reload` | Starts the actual backend server running on your computer (usually at `http://localhost:8000`), and automatically restarts it whenever you edit the code. `uvicorn` is the engine that runs FastAPI apps. |
| `python -m pytest -q` (or `pytest -v`) | Runs all the automated tests — little scripts that check the code behaves correctly. `-q` = quiet/short output, `-v` = verbose/detailed output. This is how we catch bugs before they reach real users. |
| `alembic revision --autogenerate -m "message"` | Looks at the database table definitions in the code and automatically writes a "migration" — a script describing how to update the real database to match. |
| `alembic upgrade head` | Actually runs the migration scripts against the database, bringing it up to date with the latest table structure. |
| `alembic downgrade <revision>` | Rolls the database *back* to an earlier point in the migration history, undoing everything after it. Used here to cleanly remove a table added minutes earlier (before it was ever committed to git) so the migration file itself could be rewritten and regenerated, rather than layering a second "fix the first one" migration on top. |
| `python -c "from alembic.config import Config; from alembic import command; command.upgrade(Config('alembic.ini'), 'head')"` | Same effect as `alembic upgrade head`, but called through Alembic's own Python API instead of its command-line tool — used when the `alembic` command itself isn't on this machine's PATH (the package is installed, but its console-script entry point wasn't), so the CLI can't be run directly. |

---

## Frontend — npm / Node.js (the visual part users click on)

| Command | What it does |
|---|---|
| `npm install` | Reads `package.json` and downloads every software package the frontend needs (React, Tailwind, etc.) into a `node_modules` folder. |
| `npm install <package>` | Adds one specific new package (e.g. `npm install cesium vite-plugin-cesium`) — downloads it and records it in `package.json` so everyone's `npm install` picks it up too. |
| `npm uninstall <package>` | The reverse — removes a package from `node_modules` and `package.json` (e.g. `npm uninstall cesium vite-plugin-cesium`, once a feature built with it got redesigned to not need it any more). |
| `npm run dev` | Starts the frontend in "development mode" using Vite — opens a local website (usually `http://localhost:5173`) that automatically refreshes in the browser whenever you save a code change. |
| `npm run build` | Compiles the frontend into optimised, production-ready files, ready to be hosted for real users. |
| `npm run preview` | Lets you view the built production version locally, to sanity-check it before deploying. |
| `npx tsc --noEmit` | Runs TypeScript's checker over the whole frontend without actually building anything — just reports type mistakes (e.g. passing the wrong kind of data to a function) so they can be fixed before running the app. |

---

## Direct database inspection (a one-off Python script, not a saved tool)

| Command | What it does |
|---|---|
| `python -c "import psycopg; conn = psycopg.connect(...); cur = conn.cursor(); cur.execute('select ...'); print(cur.fetchall())"` | Talks directly to the real Postgres database from the command line, bypassing the app entirely — useful when a bug might be in the *data itself* rather than the code. This is exactly how a real bug was found in session 20: querying the `periods` table directly revealed two "Period 1" rows created 1.5 milliseconds apart for the same project, something no amount of reading the code alone would have shown. |
| `SELECT pid, state, query_start, query FROM pg_stat_activity WHERE datname = '<db_name>'` (run the same way, via a quick `python -c` + psycopg) | Lists every live connection currently open to a given database — who's connected, what they last ran, and whether they're idle or mid-query. Used to confirm a genuinely reproducible-looking test failure (`DeadlockDetected`) was actually caused by two `pytest` runs hitting the same test database at the same time, not a real code bug — the failures vanished entirely once this query showed zero lingering connections and the suite was run alone. |

## curl (a simple way to check a website or server from the command line)

| Command | What it does |
|---|---|
| `curl <url>` | Fetches whatever is at that web address, the same way a browser would, but prints the raw result as text instead of drawing it visually. Handy for a quick "is the server actually running and responding?" check without opening a browser. |
| `curl -s -o /dev/null -w "%{http_code}" <url>` | Same idea, but throws away the actual content and just prints the status code (e.g. `200` = OK, `404` = not found) — a fast way to check "did that work?" in scripts. |

## PowerShell process management (finding and stopping a stuck/wrong server process on Windows)

| Command | What it does |
|---|---|
| `Get-NetTCPConnection -LocalPort 8000 -State Listen` | Finds which running process currently has port 8000 (the backend's address) open and listening. Useful when a server needs restarting but you don't know its process ID. |
| `Stop-Process -Id <id> -Force` | Forcibly shuts down a specific running program by its process ID — used here to kill an old backend server process before starting a fixed version in its place. |
| `Get-CimInstance Win32_Process \| Where-Object { $_.CommandLine -match 'run.py' }` | Lists every running process whose full startup command contains "run.py" — including ones a plain process list hides. Use this when a normal restart "didn't take": it's how a genuine second, leftover backend process (silently answering requests with old code, alongside the new one) got found and identified by what it was actually running, not by a process ID that turned out to be unkillable/untraceable through the usual tools. |
| `tasklist /FI "IMAGENAME eq python.exe"` (run from PowerShell, not Git Bash — Git Bash mangles the `/FI` flag) | The most trustworthy plain inventory of "what's actually running" on Windows — useful as a sanity check when other tools disagree about whether a stuck process still exists. |

## pdftotext (pulling plain text out of a PDF file)

| Command | What it does |
|---|---|
| `pdftotext -layout <file.pdf> <output.txt>` | Converts a PDF into a plain text file, trying to preserve the original page layout/columns. Used to properly read the PMBOK/PMP reference books directly (page-by-page image rendering wasn't available on this machine, so this was the practical way to search and read the actual chapter text). |

## Reading text out of a binary file (Windows has no `strings` command)

| Command | What it does |
|---|---|
| `[System.Text.Encoding]::ASCII.GetString([System.IO.File]::ReadAllBytes("file.fbx"))` piped through `[regex]::Matches($text, "[\x20-\x7e]{5,}")` (PowerShell) | Linux/Mac have a built-in `strings` command that pulls out every readable chunk of text buried in a binary file; Windows doesn't. This is the PowerShell equivalent — read the whole file as raw bytes, decode it as plain ASCII text (garbled everywhere except the readable parts), then use a regex to pull out every run of 5+ normal keyboard characters in a row. Used to confirm a `.fbx` character model's own embedded material settings (its "ShadingModel" was literally the text `Phong`) without needing to actually load the file in a 3D program — the fastest way to check what a binary file *actually* contains instead of guessing from its file extension. |

## sed (Git Bash's own bulk find-and-replace tool)

| Command | What it does |
|---|---|
| `sed -i 's/old text/new text/g' <file>` (run through Git Bash, not PowerShell) | Rewrites a file in place, replacing every occurrence of one exact bit of text with another. Used to mechanically apply the same small code change (wiring a new filter feature into a widget) across nine near-identical widget functions in one file, rather than editing each by hand and risking one being typo'd differently from the rest. |

## Testing a backend service script directly against a real external API

| Command | What it does |
|---|---|
| `python -c "import asyncio; asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)"` | Runs an async Python script with a specific kind of event loop instead of Windows' default one. Needed here because `psycopg` (the library the backend uses to talk to Postgres) refuses to run on Windows' default "ProactorEventLoop" — asking for `SelectorEventLoop` instead is the fix. Used to test the Gemini AI image API directly, outside the full running app, to get the real underlying error message (a `429 RESOURCE_EXHAUSTED, limit: 0` billing issue) instead of the generic `502` the app itself was showing. |

## Docker (not currently in active use on this machine)

| Command | What it does |
|---|---|
| `docker-compose up` | Was intended to start Postgres (and other services) in isolated "containers" with one command, so you don't have to install them directly on your machine. Currently doesn't work on this dev machine because Docker Hub (where the container images are downloaded from) isn't reachable — so we run PostgreSQL natively installed on Windows instead. |

---

## GitHub Actions (automatic checks that run in the cloud, not on your machine)

These aren't commands you type — they run automatically on GitHub's servers every time code is pushed, defined in `.github/workflows/ci.yml`:

- Spins up a temporary PostgreSQL database
- Installs backend dependencies (`pip install -r requirements-dev.txt`)
- Runs the full test suite (`pytest -v`)

This is a safety net: if a change breaks something, it shows up as a red ✗ on GitHub before it can cause real problems.

---

## Notes

- "Terminal" / "command line" / "shell" all mean the same thing: a text-based way of giving the computer instructions, instead of clicking buttons.
- Commands in this file are the ones actually used on this project so far — not a generic tutorial. If a new tool or command gets introduced in a future session, it gets added here.

### `npx knip` (2026-09-25)
Scans the frontend for files, exports and packages that nothing uses, plus packages the code uses but `package.json` doesn't list. Used to find dead code during the bloat pass. Its "unused exports" list includes functions that are still used inside their own file, so it's a lead to check, not a delete list.

### `node --experimental-strip-types` / `npx esbuild --bundle` (2026-09-28)
Ways to run a TypeScript file directly without the whole app. Used to check the Realistic Materials name-matching rules against real material names from an IFC model. `esbuild --bundle` packs the file and its imports into one plain JavaScript file that `node` can run.

### `pytest --lf` (2026-09-29)
Re-runs only the tests that failed last time ("last failed"). Used to get the full list of the 60 failing backend tests in a couple of minutes instead of re-running the whole hour-long suite.

### `git fetch` + `git log origin/main` (2026-09-29)
Checks what GitHub actually has, not just the local copy. `git log --oneline -1 origin/main` shows the latest commit on GitHub, which is how "pushed?" gets answered with evidence rather than memory.

### `PerformanceObserver` with `type: 'event'` (2026-09-30)
Browser code pasted into the page's console that records how long each click takes, split into waiting to start, running the click's code, and waiting for the screen to update. This is the same measurement behind Vercel's INP score, which is how the 4D slowness was traced to the screen update rather than the click's code.

### `PerformanceObserver` with `type: 'long-animation-frame'` (2026-09-30)
Records every browser frame that took over 50 ms and names the functions that ran in it, with file and position. This is how the 255 ms freeze after selecting an element was traced to one specific callback in `FourD.tsx`.

### Stall timeout vs total timeout (2026-09-30)
A total timeout gives up after N seconds no matter what. A stall timeout gives up only if nothing has arrived for N seconds, and each chunk of data restarts its clock. Large downloads use the stall kind (via axios's `onDownloadProgress` plus an `AbortController`), so a big model can take as long as it needs while a dead connection still fails.

### Cache Storage (`caches.open`) (2026-09-30)
A browser store on disk for whole files, keyed by URL, which scripts can read and write directly. It is separate from the browser's automatic HTTP cache, which never matched the models because their download link is re-signed each time. To inspect it: DevTools → Application → Cache Storage → `prosota-model-files-v1`.

### `CompressionStream` / `DecompressionStream` (2026-09-30)
Built-in browser tools that gzip or un-gzip data as it streams through, with no library needed. `file.stream().pipeThrough(new CompressionStream('gzip'))` compresses a file before upload. A "magic number" is the fixed first few bytes that identify a file format; gzip's is `1f 8b`, which is how a download knows whether to unpack.

### `esbuild file.ts --bundle --platform=node` (2026-09-30)
Turns a TypeScript test script, plus the real app files it imports, into one plain JavaScript file that Node can run. This let the actual `fileBundle.ts`/`fileCache.ts` code (not a copy) be tested against the real MatterPak files without a browser.

### Reading a minified production error with source maps (2026-10-01)
`npx vite build --sourcemap` rebuilds the app with ".map" files that link each position in the minified code back to the original file and line. Comparing the rebuilt file with the live one (`curl` it down, then `cmp`) confirms it's the same code. Then `source-map-js`'s `originalPositionFor({line, column})` turns the error's `file.js:1:4707` into a real `GanttChart.tsx` line number.

### Measuring freezes with a "heartbeat" (2026-10-02)
A tiny loop (using `MessageChannel`) runs over and over on the page's main thread and notes any gap longer than 50 ms. Each gap is a moment the page was frozen and couldn't respond to a click. Used to measure navigation lag on the live site from a background browser tab, where the browser's normal timing tools report nothing.

### Profiling with the browser's built-in profiler (2026-10-02)
Starting the local dev server with an extra `Document-Policy: js-profiling` header lets the page run `new Profiler(...)`, which records which functions use the most time. That showed the Scheduling page spending most of its opening time building a hidden print view.

### Throwaway test pages (2026-10-02)
A small `harness-*.html` page plus a `src/__harness*.ts(x)` file, served by the local Vite dev server, runs the app's real code (for example the IFC loader, the schedule generator or the lighting components) without logging in. Used today to tune lighting, check ground heights, measure shader recompiles and test the schedule generator on the real Medical Clinic files. Always deleted afterwards and never committed.

### Attaching a file to the page from code (2026-10-02)
`DataTransfer` builds a file list in the page itself, which can be assigned to an `<input type="file">` followed by a `change` event. This imports a model exactly as the Import button would, without a file dialog, and gets around the browser tool's 10 MB upload limit.

### Counting what the graphics card draws (2026-10-02)
three.js's `renderer.info.render.triangles` and `.calls` count the triangles and draw calls in a frame. Counting these is reliable even in a background tab, where frame timings are not. It showed the Medical Clinic drawing 6 million triangles a frame (4.6 million from the MEP file) and confirmed each speed-up.

### `git diff --stat` as a safety check (2026-10-02)
Shows how many lines changed in each file. A file that suddenly showed ~1,800 changed lines when only ~100 were edited revealed that a PowerShell command had garbled the file's special characters. It was caught and restored before committing. Edit files with the editor or Python, not PowerShell's `Get-Content`/`Set-Content`.


### Resource phasing regression tests (2026-10-06)
From `frontend`, run `node --test tests/resourceUsageProfile.test.mjs`.
The tests bundle the real calculation with esbuild and stub the API import, so
no production requests occur. They check historical AC/EV phasing, totals across
units and zoom ranges, duplicate assignments, and agreement between Tracking
assignment figures and Profile totals. They do not verify print appearance.

### Row-move regression tests (2026-10-06)
From `backend`, run `.venv/Scripts/python.exe -m pytest tests/test_activities.py -k move -q`.
This exercises direct before/after moves and existing up/down moves, including
parent validation and preservation of dates and subtrees. Backend test sessions
must not run concurrently against the shared test database.


## Equipment Controls (2026-10-09)

In **Rigging**, Equipment Controls binds named 0–1 sliders to internal rigid parts.
**Create equipment rig**, **+ Control**, **Backhoe control names**, **Joint setup**,
**Hydraulic cylinders**, **◆ Key**, **Rest pose**, **Save rig & keys**, **Export
reusable preset** and **Import preset** cover authoring and animation. The Timeline's
Equipment control tracks support seek, drag-to-retime and selected-key deletion.
See [Equipment Controls](EQUIPMENT_CONTROLS.md) for calibration and model requirements.


### Visual equipment setup (2026-10-10)
**Setup**: click/Ctrl-click parts, **Create moving group**, **Place pivot in
viewport**, choose an axis, **Pose with gizmo**, **Set 0 position**, **Set 1 position**,
then **Apply travel limits**. **Parent group** / **Pick parent in viewport** builds
the hierarchy. **Animate** contains the completed control sliders and keys.
**Advanced joints, controls & cylinders** retains precise numeric configuration.

## Planner 4D session checks (2026-12-20)

Use these controls in the intended working copy. The [Learning Log](LEARNING_LOG.md) records the outcome and where to resume.

| Control | What it tells you |
|---|---|
| **BIM, Simulations & Reality Capture → Activity Table → Search activities by name or code → Browse** | Enter the activity code and open the count in its row. Check the individual links before placing equipment. On T-0005, the third link was the excavator already on site. |
| **3D Site tools → Asset library** and **Site objects** | Check the catalogue and the placements separately. A Ready asset can be available for reuse without being placed, scheduled or visible in the current view. |
| **3D graphics unavailable → Technical details → Retry 3D view** | Read the graphics error and retry the viewer. A disabled renderer can leave the schedule readable while the model cannot draw. Preserve saved materials and project data. |
| **Save issues → details** | Inspect the file messages before taking recovery action. A saved file that failed to download on reload is different from an edit that failed to save. |
| **Export Video** | Render from the verified Planner sequence. Keep the native export distinct from later cuts, titles and overlays. This was used for the December Level 11 sequence. |

### Check a tipper load and route pause (2026-12-22)

- **Read-only GLB check.** Use Python `zipfile` to read each GLB. Read the JSON chunk length with `struct.unpack_from('<I', data, 12)[0]`, then decode that many bytes starting at offset 20 with `json.loads`. Compare node names, transforms and mesh positions. Check the animation sampler input time range for the dig cycle.
- **Select an independent load.** Use the standalone Earth asset with the empty HT-01. The attachment panel excludes parts made by **Inspect construction parts**. For an unscaled, zero-yaw truck, begin 1.3235 m behind the truck's base centre and 1.361 m above it in the truck frame. Check the up axis, orientation and bed fit in the viewport.
- **Construction actions & attachments → Timed action at playhead / after last.** On EX-01, set Motion to the dig clip, Action speed to 1 and the window to 10 playback seconds. Disable Repeat and the default free-running **Play animation** for the test. Scrub on either side of the action. Recheck the action and load after changing timeline speed.
- **Journey timing → Manual start and travel speed → Add timed stops.** Set a key at the loading point and use **Pause here**. Link the truck to the activity and select **Fit to**. Check the pause again after fitting.
- **Construction actions & attachments → Attach this object to a worker or machine.** Select the load, set **Follow object** to the travelling truck and **Attach to** to its bed or origin. Set **Attach at** and **Release at**, enable **Show only while attached** and check **See attachment**. Scrub across both boundaries after any timing change. This is a visual load cue.

Controls checked in source on main at `21fcf49`. See the [Learning Log](LEARNING_LOG.md) for live verification status.

### Distinguish access from model loading (2026-12-22)

Confirm **Sign out** is visible and read the current project title before opening the 4D workspace. Under **Technical details**, check the renderer status. In **Save issues**, group the named files by model or equipment prefix and read the failure stage. Close the list with the same button to preserve the warnings. Use **Activity Table → Browse** to check saved links separately. A visible link does not prove the geometry loaded.

**Microsoft Edge handover (2026-12-22).** On the Planner tab, open **Extensions → ChatGPT** and choose the existing conversation from recent chats. In the desktop app, use the **@** menu to select **Edge** in a chat with computer access. Confirm the selected browser and tab title before acting. See [browser extension instructions](https://learn.chatgpt.com/docs/chrome-extension). This is a recovery procedure, pending a live connection.

### Native earthworks and camera exports (2026-12-22)

- **Layout tools → Scatter in zone → Use an existing scene object → Use object as source.** Select a separated part and create a reusable asset. Cancel the scatter if only the source is needed. Place an independent copy for the attachment controls.
- **IFC Data → Bulk Activity Link.** Check the selected objects, add the arrival and departure links separately and compare each confirmed count with the selection. Scrub before, during and after the shift.
- **Camera Presets → Load saved camera motion → Follow construction time.** Choose the multi-shot sequence. Check the order, duration and first frame before using **Export Video**. Deselect objects to clear handles. **Show All** also restores deliberately hidden items.
- **Render / Capture Settings → 4K UHD.** For a full-frame view clear **Project Title** and **Narrative**, disable **Gantt Chart (top)** and **Activity Table (left)**, and use **Left (main)** for a short caption. Enable **Render every frame** and leave **Draft quality** off.
- **Reporting & Controls → Add Widget → 4D Video.** Select the newest recording. Check its decoded dimensions and duration, then review ground contact, discharge and departure. Return to the 4D workspace without saving a temporary dashboard layout.

### Synchronise excavator actions with a truck stop (2026-12-22)

- **Asset animation → Play animation.** Turn off continuous playback before timing individual scoops. Check for a stationary bucket before arrival and after departure.
- **Paths → Journey timing.** Fit the truck journey to the activity and identify its stop interval. Keep the truck loading actions inside that interval. Time bucket and truck load attachments against each tip.
- **Camera Presets → Edit → Actor animation → Play with preview time → Replace.** Apply the timing to each saved shot at the same preview speed. Review the saved video as well as the render to check that a camera change does not restart the loop.

### Check the public homepage (2026-12-28)

- **Buildings / Infrastructure / Energy / Engineering.** Switch sectors and check that the image and example change while the main introduction stays in place. Test the mobile menu and the direct **Consultancy** and **Prosota Planner** links.
- **Consultancy → View examples.** Confirm three demonstration labels. Compare **Submitted / Corrected** for the lift date, **April / May** for the cumulative pile count and **West first / East first** for the leading wing. Tab to a button and press Enter to verify keyboard operation.
- **Prosota Planner → Web and Windows.** Check the release channel before testing the web action and Windows link. The homepage assertions in `frontend/tests/retirement.smoke.mjs` cover the introduction, section order and portfolio interactions.

- **GitHub → commit checks → Vercel → Details.** Check the branch and the commit first. The deployment status and the preview comments check are separate. Open the build log to find the first failing step. A passing comments check does not confirm a successful build.

### Review the standalone homepage (2026-12-28)

- In the private review page, use **View examples** for the three portfolio demonstrations. Use **Prosota Planner → +2 weeks** for the separate delay example.
- **Back to preview** closes the explanation shown for Planner account and installer actions. **Open prosota.com** goes to the live website in a separate tab. Keep account and installation checks separate from a visual review.

### Verify a TBM drive setup (2026-12-31)

- **3D Site tools → TBM & piling sequence → Set up TBM drive.** Use a complete imported machine and an open alignment. Check that the cutting-face offset is correct and replace the 10 m placeholders with adjoining chainage ranges. Link separate bore volumes where needed. **Save sequence** commits the draft. Scrub across a gap between drive activities to check that the machine holds. See [work sequences](WORK_SEQUENCES.md).

### Explore the twin drive concept (2026-12-31)

- In the standalone concept, select **Site logistics** for the lift, **Twin drives** for chainage and **Segment installation** for the ring. Toggle **Delay delivery by 1 hour** to compare the shifted Gantt bars with the grey baseline. Use **Next activity** from the hold to inspect the new start, then **Play** to follow segment counts. The camera illustrations remain static.

### Check twin drive assumptions (2026-12-31)

- Use `git grep -n -E 'Rail transfer|Ring 1812 reaches|fictional' -- dist/planner.js dist/index.html` in the standalone concept to identify example logistics and timings. Compare the published logistics description and dated progress notices before adapting a scene. Record each observation, forecast and assumption separately.

### Resume the twin drive study (2026-12-31)

- In GitHub, compare the last two commits on `docs/prosota-session-logs` and read both log entries. The public source review changed documentation only. Check for a saved native project before creating one.

### Check drive playback independently (2026-12-31)

- From the frontend run `node --test tests/workSequence.test.mjs tests/simulator.test.mjs` for movement, holds and handling. From the backend run `python -m unittest discover -s tests -p 'operation_engine_cases.py'` and repeat with `test_work_sequence.py`. Separately compare `sampleWork` on one start-to-finish window and on the advance intervals from `calculate`. Check both edges of a hold.

### Check quantities alongside time and cost (2027-01-01)

- From the backend, run `python -m unittest discover -s tests -p 'operation_engine_cases.py'` to check production cycles, partial loads and queues. Inspect `grep -nE 'quantity|completed_quantity|rate_per_hour|element_id' app/schemas/simulation.py` for the simulation inputs. For a separate synthetic comparison, pass accepted progress into `compute_schedule_linked_evm`, sum BAC, AC, PV and EV for `rollup_evm_from_totals` and check remaining units at the chosen rate with `operation_simulation.calculate`. Compare individual finishes with the combined result.

### Trace a segment in the illustrative mockup (2027-01-01)

- Select a drive, ring and segment. Switch between **Quantities**, **Schedule** and **Costs** at any level. **Inspect S04** opens the held item. Use **Test clearance** and compare programme quantities, value and finish, then **Restore hold**. These controls belong to the mockup only.

### Resume with model evidence (2027-01-01)

- The earlier **Test clearance** control is illustrative only. After resumption, check a sample object's ID and properties in **IFC Data** and inspect the linked activity and available quantity and cost records. Record which links and units are verified. Leave unavailable dates and actuals unassigned.

### Check evidence before a tunnel import (2027-01-01)

- Record the source issue and the observation window separately. Compare each bore using the same distance origin and direction. Check the reported piece total against the ring composition and supplier revision before assigning IDs.
- On main 21fcf49 compare ModelElementLink.element_ref with the IFC GlobalId. Review workWindows for increasing, continuous path distance and buildBoqDraft for the schedule_quantity fallback. Check CostElement.period_id against the schedule cut-off before joining records. These were source checks only.

### Identify a reusable lining source (2027-01-01)

- Search model filenames by subject and extension, then check the repository tree and the ModelElementLink definition. An IFC element uses its GlobalId. A mesh filename alone does not identify each piece in a combined ring. Record any uninspected project storage separately from the file search.

### Generate and check a lining model (2027-01-01)

- In the standalone tool use **Open** for a setup or register, **Save setup** for parameters, **Export IFC** for the assembled geometry and **Export this segment** for one selected slot. Explode is preview-only. Preserve the project key and slot IDs for revisions.
- In the supplied source directory run `npm ci`, `npm test`, `npm run verify` and `npm run build`. Run `node cli.mjs examples/one-ring.json out` for a test export. Check the IFC against the matching register. The optional local patch adds a **Send to Planner** action in the embedded dialog only.
- **Model notes → IDs and quantities** explains the stable slot key, volume exclusions and density assumption. **Open** reads setup or register JSON. Use **Import IFC** in Planner for the geometry. An activity code in a property set is a reference until the activity link is verified.

### Linked pilot checks (2027-01-01)

- Run `ifc_planning_snapshot.extract(path)` on an IFC with an embedded planning snapshot. Match the activity code, GlobalId and label in the resolved links to the register and `IfcRelAssignsToProcess`. After a local restore, reopen the test database and repeat the comparison.
- In **IFC Data**, expand the imported file, choose a segment and check **Object Information → Property Sets** and **Activity Link**. Use `Prosota_Quantities` if the quantity summary is blank.
- For a local event test, build `SimulationConfig` with the restored activity IDs, derive calendar windows with `simulation.context` and run `operation_simulation.calculate`. Convert daily output to units per available working hour and compare elapsed finish days for the same start and horizon.

### Planner pilot regression checks (2027-01-01)

- From frontend, run `npm ci`, `npm test`, `npm run test:browser` and `npm run build -- --manifest`. Set `CHROME_PATH` to the available Chromium executable. The workspace suite covers account changes, restricted tab storage and recovery of a failed view.
- From backend, use an empty disposable PostgreSQL database for `TEST_DATABASE_URL`. Tests clear tables. Run `python -m pytest -q` with matching PostgreSQL utilities on PATH or in `TEST_PG_BIN`. For parallel groups give each its own database. From the repository root run `node --test desktop/tests/*.test.cjs`.
- Check a candidate with `git bundle verify` and `git apply --check` against its specified base. Fetch the bundle into a separate checkout and compare its tree with the tested tree from `git write-tree` before release.

### Verify a Planner production push (2027-01-01)

- Compare the tested tree with `git rev-parse "origin/main^{tree}"` after fetching main. For a CI-only follow-up, use `git diff --exit-code af94100 176a00f -- frontend backend` to verify the application stayed identical.
- Check Vercel status and the GitHub Actions push run on the same commit separately. Confirm the live homepage renders, check the script it references for a change specific to the release and verify that an unauthenticated GET to `/api/v1/projects/` returns 401 JSON. The root health path is routed to the web page.
- For a legacy backup failure, inspect the PostgreSQL service log at the failure time. Compare `pg_dump --version` and `pg_restore --version` to the server. Point TEST_PG_BIN at matching tools and run `python -m pytest -q tests/test_project_transfer.py` from backend against a disposable test database.

### Verify the Fort Tower homepage film (2027-01-01)

- Use `ffprobe -v error -show_streams -show_format` on the input and web copy. For the silent web export use FFmpeg with `-map 0:v:0 -map_metadata -1 -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -g 48 -maxrate 1650k -bufsize 2800k -movflags +faststart`. The WebP poster uses the frame at 3.25 seconds.
- Run `npm run build` from frontend. In **Software**, check the player starts in view, pauses offscreen, preserves manual pause and waits for Play with reduced motion. Check the whole timeline is visible on narrow screens.
- Request `/company/fort-tower-level-11.mp4` from production with `Range: bytes=0-2047`. Expect 206, video/mp4 and the first 2,048 bytes of the tested file. Check the complete MP4 and WebP against the build as well.
