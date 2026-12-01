# Programs and progress

`#/programs` groups the existing courses into five programs: Software Engineering
Foundations, Agent Engineering, Distributed Systems Engineering, Markov Core
Developer, and ML Systems Foundations. Each has an ordered required-course list,
optional electives, outcomes, and a capstone brief with a self-review checklist.
Courses can be required or elective. Fullsend Internals is an Agent Engineering
elective and does not change existing completion denominators.

Progress is derived from the existing per-user store, never copied into a second
transcript. Accepted problem slugs and manual lesson completion flags retain
their existing meanings. Existing work counts before a user follows a program.
Shared courses count toward every containing program. Optional electives are
excluded from the program total.

The coursework percentage counts unique required completion units: an exercise
slug counts once, while a non-exercise lesson is scoped by course and lesson ID.
Each unit has equal weight; the percentage is not a time estimate. The integer
display rounds down so unfinished coursework cannot display 100%. Required-course
counts and individual course bars are also shown. Totals describe the current
curriculum; adding required lessons changes the denominator.

Coursework can reach 100% while a capstone remains pending. Program completion
requires both complete coursework and a reviewed capstone. Capstone review is
explicitly self-assessed, not an external assessment or automatic code grade.
Users record evidence, check every rubric item, and mark reviewed. Changes to
evidence or the checklist clear the review mark; uncompleting a course also
reverts overall program completion without deleting capstone evidence.

The next step is the first incomplete lesson in required-course order, then the
capstone. Courses remain accessible out of order. Course overviews link to the
programs that require them. Following a program adds its progress card to Home;
stopping following preserves coursework, evidence, and review state.

New keys are `program:<id>:following`, `capstone-notes`, `capstone-checks`, and
`capstone-reviewed` (each suffix uses the same program prefix). They use the
existing account progress API, or localStorage on a static preview. Draft text is
escaped on rendering and does not trigger model calls or execute linked work.
No backend migration or credential change is needed.

Validation: `tests/check-programs.mjs` checks required references and coverage,
existing/shared credit, deduplication, elective exclusion, separate completion
milestones, reversal, next-step selection, follow/unfollow, and independent user
stores. Browser checks cover routing, local and account persistence, completed
and incomplete states, evidence escaping, review invalidation, and mobile layout.
