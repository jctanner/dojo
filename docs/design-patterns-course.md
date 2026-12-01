# Design Patterns Without the Jargon

Course: `#/courses/design-patterns`; topic: `#/topics/software-design`.
Ten readings and fourteen exercises assume basic Python, not prior familiarity
with pattern names, Go, Markov, or asyncio. The examples are original, small,
ordinary Python programs, graded by behavior rather than a mandatory hierarchy.

The course distinguishes design patterns, broader design techniques, and diagram
shapes. The star/diamond reading covers printed-character loop exercises,
hub-and-spoke topologies and star schemas, multiple-inheritance diamonds,
workflow fan-out/fan-in, and decision symbols. It does not guess which context
the learner previously encountered.

## Learning progression

- Vocabulary, basic objects/callables, and what pattern names communicate.
- Singleton lifetime tradeoffs and explicit dependency injection.
- Simple factories and builders, with distinctions from Factory Method and
  Abstract Factory; independent products and build snapshots.
- Adapter versus Facade: translation versus a simpler operation.
- Strategy versus Command: interchangeable policy versus captured action.
- Decorator versus Proxy: added behavior versus controlled access.
- Observer ownership/error policy and explicit state transitions.
- Composite object trees versus inheritance graphs.
- A small composition capstone and glossary for further reading.

The state exercise is explicitly a state machine, not a full State-pattern class
hierarchy. The factory exercise is explicitly a simple factory, not Factory
Method. Python @ syntax is distinguished from the Decorator design idea.
Observer error handling is a fixture policy, not a universal pattern guarantee.
The capstone accepts a straightforward function rather than rewarding extra
abstractions. Every reading explains tradeoffs and when a simpler design fits.

## Execution and authoring

`format: 'python'` selects synchronous `def solve` in the existing isolated
CPython/Pyodide worker. It has the same opaque-origin iframe, restricted CSP,
bounded output, and parent execution deadline as the asyncio course. No server
execution endpoint, API credential, or new runtime dependency was added.
Saved code/progress continue through the existing account paths.

The shared Python harness explicitly distinguishes synchronous `python` from
`python-asyncio`; existing asyncio exercises retain `async def solve` and their
result labels. Checkers remain async harness functions, but call ordinary solve
functions in the new course. This is a harness detail, not a requirement that
learners understand asyncio. Blocking synchronous loops are stopped by the
parent worker deadline rather than cooperative asyncio cancellation.

- Curriculum: `static/curriculum/patterns.js`.
- Metadata and checkers: `static/problems/_patterns.js`.
- Sources: `static/problems/patterns-*/{starter,solution}.py`.
- Shared runtime: `static/js/python-runner.js`, `static/js/python-harness.py`.

`npm test` exercises every authored reference and starter natively and checks
legacy course coverage. Browser QA tests all new references/starters, representative
asyncio cases, result labels, editor mode, saved progress, topic filtering,
readings at desktop/mobile widths, and blocking-loop termination/recovery.
No videos are selected; the existing lecture format remains available.

Further reading is linked within the lessons: versioned Python 3.12 class/MRO
documentation and Refactoring.Guru's pattern catalog, Strategy, and Factory Method
explanations. These are optional resources; the authored course stands alone.

## Validation (2026-12-01)

Full `npm test` passed. Every new reference was Accepted and every starter failed
in both native Python and browser Pyodide. Browser checks also reran asyncio
await, TaskGroup, and timeout exercises, preserving their async signatures and
result labels. Editor syntax, saved solution/progress, reading completion, topic
filters, and all ten readings at desktop/mobile widths passed. A synchronous
infinite loop hit the parent deadline; sandbox parent/API access was blocked;
a subsequent normal submission succeeded.
