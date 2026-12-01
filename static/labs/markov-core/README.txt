MARKOV CORE DEVELOPMENT — NATIVE LAB

Goal: implement the course-only text_join primitive in a real Markov checkout.
Pinned base: 718f611c2cba1b112d62382de6f2a63e1b7e94ba
Upstream: https://github.com/vokramd/markov
Course: https://dojo.tailcb82af.ts.net/#/courses/markov-core-development

This lab does not modify or deploy any running Markov service. text_join is an
instructional addition, not an upstream-supported primitive. Browser exercise
completion does not verify your local repository work.

1. PREPARE

Extract lab.tar.gz outside your source checkout and verify SHA256SUMS there:

    tar -xzf lab.tar.gz
    cd markov-core
    sha256sum -c SHA256SUMS

Use Go compatible with the pinned repository's go.mod (go 1.25.13), git, and
make. Go may need network access to download dependencies. Native race checks
also require a supported platform/toolchain. No model credentials are needed.

Create a separate checkout, not a production checkout or a tree with local work:

    git clone https://github.com/vokramd/markov.git markov-core-course
    cd markov-core-course
    git switch --detach 718f611c2cba1b112d62382de6f2a63e1b7e94ba
    git status --short

Read AGENTS.md, .ledger/AGENTS.md, and the linked ledger instructions. Create a
ledger task and link it from PLAN.md before implementing the feature. Replace
/path/to/markov-core below with the extracted lab directory.

    git apply --check /path/to/markov-core/starter.patch
    git apply /path/to/markov-core/starter.patch
    go test ./pkg/executor ./pkg/engine ./cmd/markov -run TextJoin -count=1

Expected initial failures: TODO executor behavior, unknown primitive, missing
CLI registration. The starter compiles. Dependency/compiler failures are not
the intended baseline; resolve the environment before diagnosing the feature.

2. IMPLEMENT THE CONTRACT

Edit pkg/executor/text_join.go:
- Execute(ctx context.Context, params map[string]any) (*Result, error).
- Already-cancelled contexts return nil, ctx.Err() before validating params.
- items is required: a non-null []any with only strings; []any{} is valid.
- separator is optional, defaults to one space, and must be a string if present.
- An explicitly empty separator is valid. Preserve item whitespace exactly.
- Return Output{"text": joined string, "count": item count} on success.
- Return nil Result and a non-nil Go error on invalid input; do not rely on
  Result.Error alone. Never mutate input maps or item lists.
- This primitive performs no network, filesystem, process, or model operation.

The supplied table-driven tests cover success and invalid cases, plus cancelled
contexts. Add regression cases as needed; do not weaken them to match a bug.

3. COMPLETE THE INTEGRATION

Wire the primitive into:
- pkg/parser/parser.go: primitives map.
- cmd/markov/main.go: buildExecutors factory.
- pkg/schema/schema.go: step metadata, required items and optional separator.
- pkg/schema/schema_test.go: executorFiles mapping for text_join.go.
- docs/reference/step-types.md: text_join parameter/output/failure/example section.
- docs/concepts.md and docs/README.md: primitive overview listings.

The engine owns rendering, output limits, failure policy, registers, checkpoints,
and masked callbacks. Do not duplicate those responsibilities in the executor.
The schema tests intentionally enforce consistency across code and documentation.

    gofmt -w pkg/executor/text_join.go pkg/parser/parser.go cmd/markov/main.go \
      pkg/schema/schema.go pkg/schema/schema_test.go
    go test ./pkg/executor ./pkg/engine ./cmd/markov -run TextJoin -count=1
    go test ./pkg/schema

The engine tests use a real parser and temporary SQLite store. They verify the
lab workflow, a completed checkpoint, register replay without re-execution, and
public Engine.Resume after a later fake executor fails once. The fake executor
registered under shell_exec never runs a shell command.

4. RUN THE ACTUAL CLI

    make build
    bin/markov validate examples/dojo-text-join.yaml
    task_lab_state=$(mktemp -d)
    bin/markov run examples/dojo-text-join.yaml \
      --state-store "$task_lab_state/state.db" \
      --kubeconfig "$task_lab_state/absent-kubeconfig"
    bin/markov schema > "$task_lab_state/schema.json"

Expected: workflow validation succeeds; join produces hello/world with count 2;
the following assert step succeeds; schema contains text_join with items required
and separator optional. A warning about the deliberately absent kubeconfig is
expected and does not affect these local steps. The lab uses a fresh database;
never substitute a production state path or run ID.

    go test -race ./pkg/executor ./pkg/engine -run TextJoin -count=1
    make test
    make vet
    make fmt

For resource-constrained machines, GOMAXPROCS=2 GOFLAGS=-p=1 can limit build/test
parallelism. Record any environment-related failure explicitly. Do not claim a
full pass on the basis of the focused tests alone.

5. REVIEW YOUR CHANGE

Inspect git diff. Explain the original failure, contract, integration points,
positive/negative tests, resume evidence, and remaining limitations. Record
completion in the repository ledger. No upstream push, PR, merge, or deployment
is performed by this lab.

reference.patch is an ALTERNATIVE COMPLETE patch against the same pinned base.
Do not apply it over starter.patch or over your own work. Read it for comparison,
or apply it to a second clean pinned checkout with git apply --check first.
It includes the same tests plus the reference implementation and wiring.

A subsequent upstream version may need a different patch; do not force-apply this
one. The included UPSTREAM-LICENSE covers Markov-derived patch context and API
shapes (Apache 2.0). See NOTICE.txt for provenance.
