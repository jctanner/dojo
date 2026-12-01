# Fullsend Internals: From Event to Forge Mutation

Course: `#/courses/fullsend-internals`. Agent Engineering elective, with Go Basics
as recommended preparation. It does not change any existing program's required
coursework or completion denominator.

The course has 25 lessons: nine source-linked readings, fourteen executable
Python contract models, and two saved design reviews. The focus is explaining
implementation boundaries and finding a regression's correct home, rather than
memorizing vocabulary. Both source repositories were confirmed public through
GitHub's unauthenticated metadata API before authoring.

## Source provenance

- `fullsend-ai/fullsend`: `641476a47eee39320443a14dcc982ef543a5e862`
- `fullsend-ai/agents`: `2ffecbe510ccd51f4767018bb897b02a92b0ae77`

These are separate main snapshots, not an asserted production release pair.
Every reading links to exact source revisions. The downloadable source manifest
records file paths. No upstream services, branches, or production checkouts were
modified. Isolated study checkouts are ignored under `.state/fullsend-course/`.

Original teaching sources are `tools/fullsend/platform.py` and `contracts.py`;
regenerate assets with `python3 tools/author_fullsend.py`, then package the lab
with `python3 tools/build-fullsend-lab.py`. Commit source and generated files.

## Content and deliberate reductions

The walkthrough follows normalized events, separate authorization/trigger gates,
GitHub built-in routing, execution projection, effective harness composition,
runner/sandbox/runtime boundaries, stage privilege selection, pre-script skip
protocols, output validation, publication gates, and entity/eval outcomes.

Browser exercises run in the existing synchronous Python sandbox. They do not
execute CEL, Fullsend, OpenShell, mint, a model runtime, or forge operations.
Each exercise states its reduced input domain and omitted checks. Particularly:

- Scalar composition excludes other field-type merge rules and CEL evaluation.
- Environment projection is not the production expander or credential validator.
- Parser modeling excludes file size/I/O and is restricted to ASCII fixture text.
- JSON shape checks do not establish safe Git branch or publication policy.
- The small validation-budget loop excludes actual timeout and final-sweep paths.
- The post-script gate can allow reporting after agent failure without turning
  the whole run into success.
- Entity-source decisions are a separate path from event-only trigger matching;
  normative target/migration language is not treated as proof of deployment.
- Final-attempt selection is not a policy for deciding which runs may retry.

The native lab invokes the real agents `prescript_output` shell helper and imports
Fullsend's real `prescript.ParseFile`. It checks empty/valid/malformed/missing
output, repeated assignments, and compatibility with an absent output variable.
The starter intentionally fails until its result assertions are implemented.
The runner verifies pinned clean checkouts, uses a temporary package, disables Go
dependency lookup, and gives the shell helper a minimal noncredential environment.
No model credentials or external services are needed. It does not test CLI exit
arbitration, relay, sandbox launch, or publication.

## Validation

Required checks include full `npm test`, all new references/starters in the
browser, course navigation and mobile rendering, source-reference existence at
the pinned revisions, native starter failure/reference success, broader upstream
prescript/envfile unit tests, and bundle checksum/extraction checks. The program
catalog permits elective-only courses; global discoverability remains tested.
