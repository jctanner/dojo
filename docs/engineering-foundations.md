# Engineering Foundations

Entry point: `#/topics/engineering-foundations`.

Eleven introductory courses, each with three readings, six executable Python
exercises, and one written design review: 110 lessons, including 66 exercises.
The path addresses transferable engineering foundations, not claims about a
particular company's current interview questions or a complete degree syllabus.
Basic Python is assumed. Course prerequisites are recommendations, not locks.

| Course | Recommended preparation |
| --- | --- |
| Discrete Math for Programmers | Basic Python |
| Algorithms: Why They Work | Discrete math |
| How Computers Execute Programs | Basic Python |
| Concurrency and Correctness | Computer systems, discrete math |
| Databases from First Principles | Algorithms, computer systems |
| Distributed Systems and Failure | Concurrency, databases |
| System Design from First Principles | Distributed systems |
| Probability and Statistics for Engineers | Discrete math |
| Linear Algebra, Calculus, and Optimization | Discrete math |
| Machine Learning Fundamentals | Probability/statistics, linear algebra |
| Performance and GPU Systems | Computer systems, concurrency, linear algebra |

## Authoring and grading

`tools/foundations/*.py` contains original lessons, independent expected fixtures,
reference implementations, hints, and rubrics. Run
`python3 tools/author_foundations.py` to regenerate the curriculum, problem catalog,
and per-problem files. Commit both authoring sources and generated assets.
Do not edit generated files alone. Stable course/problem IDs are progress keys.

All exercises use `def solve(data)` in the existing isolated browser Python
runtime. Tests compare results with independently specified expected values;
the grader never calls reference solutions. Floating-point results use a small
absolute/relative tolerance and reject nonfinite values. Passing tests establishes
the checked behavior, not a proof or a complexity bound. Expected results and
solutions are client-visible teaching material, not an examination security system.

Design reviews have a saved draft (`response:course:lesson`) and an explicitly
manual completion flag (`lesson:course:lesson`). They make no model calls and
do not assign correctness scores. Drafts follow the existing local/account
progress mechanism; merely typing an answer does not complete a review.

## Scope of the models

Systems exercises are deliberately bounded models with stated event ordering,
visibility, costs, and failure assumptions. They do not run native threads,
PostgreSQL, a cluster, CUDA, or distributed training. Examples of intentional
limits include fixed-membership quorum intersection, sequential register histories,
item-version conflict checks, a redo-only log model, and idealized cache segments.
These computations must not be presented as implementations of full consensus,
serializability, linearizability checking, database recovery, or GPU timing.

Native measurement is an explicit learner activity in the computer systems and
performance design reviews. No hardware benchmark result is claimed. Reading
resource links point to primary documentation, university material, and the
attention paper. Videos can use the existing opt-in YouTube lesson support;
this release does not add unverified video IDs or auto-load external lectures.

## Validation

`npm test` checks every reference solution and starter, existing runtime behavior,
curriculum references, prerequisite cycles, review-completion semantics, and
eleven plausible conceptual mistakes that must fail with Wrong Answer.

Before deployment, run all new references and starters through the browser
runtime as well. Check desktop/mobile layouts, the topic filter, prerequisite
navigation, editor submission, saved review drafts, escaping, and completion.
Deploy using the standalone VM procedure in `deploy/dojo/RUNBOOK.md`.
