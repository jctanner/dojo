# Markov language course

Course route: `#/courses/markov-language`. Topic: `#/topics/markov`.

The curriculum is pinned to upstream Markov revision
`718f611c2cba1b112d62382de6f2a63e1b7e94ba`. Reference links go to that revision.
The isolated authoring checkout is ignored at `.state/markov-source`; the
existing `/home/jtanner/workspace/vokramd/markov` checkout was not modified.

Six modules contain six readings and twelve exercises:

1. Entrypoint, variables, and registered results.
2. Conditions, facts, and assertions.
3. Fan-out identity, concurrency, and per-item filtering.
4. Subworkflow interfaces and custom step types.
5. Cleanup handlers and gate wiring.
6. Validation, execution, resume, and directory projects (reading).

## Grading boundary

Markov is a YAML authoring format, not the Claude JavaScript simulator.
`static/js/markov-judge.js` parses YAML with a vendored, pinned js-yaml parser,
checks basic structure for the taught subset, and checks each lesson's fields.
It does not execute commands, templates, conditions, gates, network operations,
Kubernetes jobs, or model calls. It is not full `markov validate` and does not
prove runtime behavior. Lesson expressions are matched with whitespace tolerance;
semantically equivalent expressions outside the specified task are not evaluated.
These limits are visible in the course and exercise UI.

There are no simulated timing/token/concurrency metrics for YAML submissions.
Workflow-only live controls are hidden for Markov. No server API changes, new
VM packages, credential reads, or runtime network exceptions are required.

`format: 'markov-yaml'` and `sourceExtension: 'yaml'` select the YAML editor and
checker. Each problem retains its own directory, with `problem.js`,
`starter.yaml`, and `solution.yaml`. Shared authored requirements are in
`static/problems/_markov.js`; course content is in `static/curriculum/markov.js`.
Add new problem IDs to the relevant course and practice set. Existing JavaScript
source filenames and all preexisting progress keys remain unchanged.

## Validation

`npm test` checks every solution is Accepted and every starter is not, as well
as malformed YAML, duplicate names, invalid step fields, flow-style YAML,
explicit non-execution, curriculum coverage, and legacy progress behavior.

For upstream validation, build the pinned source with `GOMAXPROCS=2 make build
GOFLAGS=-p=2`, then run `bin/markov validate` on each `solution.yaml`.
All twelve initial reference solutions passed the real CLI validator. This
validates declarations only; none of these commands ran the workflows.

Browser QA covers all twelve submissions through the real worker, reading
completion, persistence, topic/status filters, and desktop/mobile layouts.
No video lectures are selected for this course yet; reading lessons can be
supplemented with video lessons using the existing catalog format.
