# Go Basics for Markov Core Development

Course: `#/courses/go-basics-markov`. Topic: `#/topics/go`.

Seven readings and fourteen exercises assume prior programming experience, not
prior Go experience. They cover functions, slices, maps, type assertions, structs,
JSON tags, pointer receivers, error wrapping, defer, interfaces, context,
goroutines, channels, mutexes, validation, and an executor/store capstone.
Readings also introduce packages/modules, native table-driven tests, formatting,
and the race detector. The Markov core-development course is a future course;
this release prepares for it rather than claiming to implement it.

Markov examples and source links use inspected commit
`718f611c2cba1b112d62382de6f2a63e1b7e94ba`. Relevant boundaries are
`pkg/parser/types.go`, `pkg/executor/executor.go`, `pkg/engine/engine.go`, and
`pkg/state/store.go`. Fixture interfaces are deliberately simplified, not copies
of the full core contracts. The next course should recheck upstream first.
The Markov language course is recommended domain preparation, not a Go-course
prerequisite. No video lectures have been selected.

## Runtime and limitations

Browser execution uses Yaegi **v0.16.1** compiled to WebAssembly with
**Go 1.26.11** (local toolchain reports the nodwarf5 experiment). The approximately
11 MB asset and matching `wasm_exec.js` are served by Dojo; no source goes to an
external compiler service. Saved code/progress still use existing account APIs.
Native Go source is checked separately with the real compiler in repository QA.

This is an interpreter, not the native compiler or all of Go. Its supported
standard-library surface is explicitly listed in `tools/go-runner/main.go`:
selected APIs from context, encoding/json, errors, fmt, reflect, sort, strconv,
strings, sync, and time. No generic-language exercises, external modules, native
race detector, OS processes, filesystem operations, networking, or syscall/js
exports are provided. Alternative solutions using unexported APIs may need to
be run in a local Go environment. Browser scheduling is not a performance model
for native Markov execution. The counter exercise exposes a missing lock, but
functional checks cannot prove race freedom; use native `go test -race` too.

The parent fetches runtime assets with a 30-second deadline. Each submission
gets a fresh worker inside an iframe with `sandbox="allow-scripts"` and an opaque
origin. CSP denies all connections and permits only inline setup, blob workers,
and WebAssembly compilation. No app data or relay credentials are passed in.
A 12-second parent timer removes the iframe/worker on deadlocks or blocked loops.
Source is limited to 50 KB; diagnostics/output are bounded. Browser memory does
not have a per-exercise quota. This is a learning checker, not an anti-cheating
system. Background goroutines live only until the submission worker is removed;
the harness does not prove that all user-created goroutines were joined.

## Authoring, tests, and rebuilding

`format: 'go'` and `sourceExtension: 'go'` select the editor and runtime.
Each problem has `problem.js`, `starter.go`, and `solution.go`.
`static/problems/_go.js` contains checker source with a `Check() string` function:
an empty result means success. Cases run with fresh interpreters. The runtime
merges fixture and exercise imports because Yaegi Eval shares an import scope.
Course readings and practice sets live in `static/curriculum/go.js`.

`npm test` now requires Go 1.22+ in addition to Python 3.11+ and Node. It compiles
only repository-authored sources with `tests/go-local.mjs`, using temporary
packages, native `go test`, a per-package runtime timeout, and no module network
access. Every reference must pass and every starter must fail. It is never a
server submission endpoint. Browser QA separately checks the same authored
sources against the shipped interpreter and verifies timeout recovery/isolation.

Rebuild using `tools/go-runner/build.sh` with Go 1.26.11. Go module checksums pin
Yaegi; the script builds the WASM file, copies the matching Go JS support, and
updates `static/vendor/go-runner/SHA256SUMS`. This optional maintainer build step
does not change the buildless frontend or add npm dependencies. Preserve
`GO-LICENSE` (Go BSD license) and `YAEGI-LICENSE` (Apache 2.0) beside these assets.
Upstream: https://github.com/traefik/yaegi/tree/v0.16.1 and
https://github.com/golang/go/tree/go1.26.11.
