# Topics, courses, and practice

`static/curriculum/index.js` owns the learning catalog. Problems remain in
`static/problems/`, with stable slugs registered in its `index.js`. Do not rename
existing problem slugs when reorganizing courses: URLs, code, submissions, and
solved progress depend on them.

- Topics organize subjects.
- Courses reference a topic and contain ordered modules with ordered lessons.
- Practice sets reference existing problem slugs; the same problem may appear
  in more than one set or course without duplicating progress.
- Lessons have stable IDs unique within a course, and a `kind` of `reading`,
  `video`, or `exercise`. Exercise lessons reference a problem slug.
- Prerequisite course IDs are recommendations, not enrollment locks.

The initial catalog includes JavaScript for Python Developers and From Scripts
to Repeatable Dynamic Workflows. Every previous problem remains available in Practice.
The previous `#/p/<slug>`, `#/learn`, and `#/playground` links still work.

## Adding a lecture

Add a lesson to a course module (replace the example ID with a selected lecture's
11-character YouTube ID before publishing):

```js
{
  id: 'concurrency-lecture',
  kind: 'video',
  title: 'Understanding concurrency',
  body: 'Watch the explanation, then practice fan-out in the next lesson.',
  video: { id: 'VIDEO_ID_11', start: 90 },
}
```

`body` is plain text, safely escaped. `start` is an optional nonnegative integer
in seconds. IDs are validated; arbitrary URLs and iframe HTML are not accepted.
Videos load from youtube-nocookie.com only when the learner clicks Load video.
The learner's browser accesses YouTube; no new VM/container egress is needed.
No third-party lectures are selected or embedded in the initial courses.

Reading and video completion is explicit and reversible. Loading/playing a
video never marks it complete. Exercise completion derives from the existing
Accepted/solved record; there is no manual completion shortcut. A course's
progress counts lessons, including exercises already solved in practice.

Progress keys use the existing account-backed store (or localStorage in static
mode): `lesson:<course-id>:<lesson-id>`, `learning:lastCourse`, and
`learning:last:<course-id>`. Existing `solved`, `code:<slug>`, and `subs:<slug>`
keys are unchanged. Stable IDs preserve history when titles/order change.

## Exercise formats

Current formats are plain JavaScript, the workflow simulator, and Markov YAML
authoring checks. See [the Markov course](markov-course.md) for its grading boundary. The catalog's
`problemMeta` identifies their topic/format independently from difficulty and
Build/Debug activity. Supporting SQL, shell labs, or explanation grading will
require a corresponding runner/editor; adding a topic alone does not provide
one. Plain JavaScript exercises do not offer workflow-specific Run for real.

Run `npm test` after catalog changes. Curriculum checks validate references,
coverage of existing problems, progress reuse, and video input validation.
