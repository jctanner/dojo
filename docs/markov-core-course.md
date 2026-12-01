# Markov Core Development

Course: `#/courses/markov-core-development`; topic: `#/topics/markov-core`.
Recommended preparation: Go Basics for Markov Core Development and the Markov
language course. Eight Go exercises accompany eight readings, including a
three-stage native repository lab. No video lectures have been selected.

## Scope and source grounding

Upstream HEAD was checked at authoring time and remained
`718f611c2cba1b112d62382de6f2a63e1b7e94ba`. All source links and native patches
pin that revision. The course follows CLI -> parser -> engine -> executor ->
state/callback boundaries, then adds a course-only `text_join` primitive.
It is not an upstream feature, release, or deployment of Markov.

The native starter adds a compilable TODO executor, actual package tests,
CLI registration test, and a YAML example. Learners implement the contract,
register the primitive in the parser and CLI, update schema metadata and the
code/schema file map, and update reference plus overview documentation. The
reference patch is a complete alternative against the same clean base, not a
patch to apply over a learner's work.

The native engine tests use Markov's parser and temporary SQLite store. They
check output assertions, a completed checkpoint, register replay without
re-execution, and public Engine.Resume after a later fake executor fails once.
A real CLI run validates the example, executes its assertions, and exposes the
new primitive via `markov schema`. No live model, cluster, or external tool is
needed. The CLI factory test and acceptance instructions use an absent kubeconfig.

## Browser exercises and their limits

The existing isolated Go interpreter runs these eight exercises:

1. Strict `text_join` parameter decoding.
2. The actual Executor signature and Result shape.
3. A regression probe checked against correct and mutated implementations.
4. Ordinary parameter-layer precedence, excluding special header merging.
5. Output-limit selection, including explicit zero/unlimited.
6. The ordinary engine call site's returned-error and output-check ordering.
7. Completed ordinary-step register replay, excluding full resume policy.
8. Best-effort callback delivery, with masking outside the fixture.

The inspected engine uses the returned Go error, not merely `Result.Error`.
The replay fixture deliberately returns a corrupt-JSON error; the real engine
uses its own `decodeState` helper. All such reductions are identified in the
exercise and reading text. The browser checks are not the Markov engine, full
compiler, persistence test, or substitute for native repository validation.
Native-lab reading completion is manual and does not imply command execution.

## Artifacts and maintenance

- Curriculum: `static/curriculum/core.js`.
- Exercise metadata/checkers: `static/problems/_core.js`.
- Per-problem sources: `static/problems/core-*/{starter,solution}.go`.
- Native lab: `static/labs/markov-core/` (instructions, starter/reference patches,
  upstream license/provenance, hashes, and downloadable bundle).
- Repackage with `python3 tools/build-core-lab.py`; archive metadata is fixed.

`npm test` compiles all authored starters/references using the existing native
Go fixture runner and retains every existing course's regression checks. Browser
QA separately runs every new reference and starter in the shipped interpreter.
An authoring checkout in `.state/markov-core-lab` holds the reference feature;
`.state/markov-core-starter` verifies the intended failing baseline. These are
isolated, ignored checkouts, not the user's active Markov worktree.

For a source update, inspect current Markov contracts and instructions again;
regenerate patches against a new explicit base, verify clean application, and
run the native lab instructions. Keep browser reductions and native contracts
aligned. Never silently move source links to a changing branch.

## Authoring validation (2026-12-01)

The native starter compiled and failed the intended TODO, cancellation, unknown
primitive, and missing-registration tests. Both patches passed `git apply
--check` against a clean pinned checkout. Extracted bundle hashes matched the
versioned instructions and patches.

The reference feature passed focused TextJoin executor/engine/CLI tests, all
schema tests, the full repository `make test`, `make vet`, `make fmt`, and
`make build`. Focused `go test -race` passed for executor and engine packages.
The real CLI validated and ran the example's assertions using a new temporary
SQLite database; schema output had the expected required/optional parameters.
Public Engine.Resume restored the register after a later fixture failure without
re-running the completed join step.

Dojo's full `npm test` passed. All eight references passed and all starters
failed in both native Go and the browser interpreter. Browser UI checks covered
syntax mode, saved code/progress, reading completion, every reading on mobile,
and desktop layout. Sandbox isolation, forbidden imports, timeout termination,
and recovery checks passed. Long identifiers in prose now wrap on small screens.
