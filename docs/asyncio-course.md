# Python asyncio for Agent Builders

Route: `#/courses/python-asyncio-agents`. Prerequisite: basic Python functions,
collections, and exceptions. No prior workflow course is required.

Six modules combine six readings with twelve runnable exercises:

1. Await a model response; schedule and own a background task.
2. Gather independent tool results; bound concurrency with a semaphore.
3. Consume streamed events; acknowledge queue work and shutdown.
4. Apply deadlines; preserve cancellation; supervise tasks with TaskGroup.
5. Protect shared state; bound retries and distinguish permanent failures.
6. Build a tool-allowlisted agent loop with observations and a turn budget.

Model and tool callbacks are deterministic fixtures, so exercises require no
API credentials or model charges. The capstone teaches orchestration, not a
production agent framework. Readings explain rate/spending limits, permissions,
side effects, durable state, and transport work still needed for real agents.
No video lectures have been selected; the existing curriculum supports them.

## Execution and isolation

`static/js/python-runner.js` loads pinned Pyodide 0.27.7 (CPython 3.12) from
`https://cdn.jsdelivr.net/pyodide/v0.27.7/full/`. The first run downloads the
runtime to the learner's browser. No npm dependency or server execution endpoint
is added. A network connection to this CDN is required; browser caching helps
subsequent submissions. Reference: https://pyodide.org/en/0.27.7/.

Every submission creates a worker inside an opaque-origin iframe sandboxed with
`allow-scripts` only. Its CSP allows the pinned runtime CDN and blob worker;
connections to Dojo APIs and other network destinations are blocked. Only the
exercise source, fixtures, and grading harness are passed into the sandbox.
Account cookies, relay tokens, and application state are not supplied. Saved
code/progress still use the existing authenticated account APIs in the parent.
This is a learning checker, not an anti-cheating system.

The parent enforces a 90-second runtime-loading deadline and a 12-second
execution deadline, then removes the iframe and its worker. This stops Python
that blocks its own event loop. Each normal fixture has a 1.5-second deadline;
leftover tasks are cancelled and fail otherwise successful submissions. Output
and displayed errors are bounded. Fresh workers discard Python state between
submissions. There is no process-level memory quota in the browser; excessively
large allocations can still exhaust a browser tab's resources.

Browser asyncio uses Pyodide's browser-backed event loop. These exercises cover
cooperative async I/O fixtures, not threads, subprocesses, sockets, or actual SDK
transport. Dojo awaits `solve` within its existing loop; learners should not use
`asyncio.run` in submissions. Readings link to versioned Python 3.12 docs.

## Authoring and validation

`format: 'python-asyncio'` and `sourceExtension: 'py'` select the Python editor
and runtime. Each directory contains `problem.js`, `starter.py`, `solution.py`.
Shared fixture definitions are in `static/problems/_asyncio.js`; curriculum is
in `static/curriculum/asyncio.js`. A fixture provides an async
`check(solve, case)` which asserts observable behavior and returns a display value.
Tests use barriers, counts, and task lifecycle checks rather than speed scoring.

`static/js/python-harness.py` is shared by browser execution and the native
fixture tests. `npm test` uses Python 3.11+ to execute only repository-owned
starters and references via `tests/python-local.py`; it never runs user
submissions on the application server. Every reference must pass and every
starter must fail. Browser QA additionally exercises Pyodide itself, network
isolation, hard termination, and recovery after a blocked event loop.
