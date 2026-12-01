import assert from 'node:assert/strict';
import { COURSES, lessonsOf } from '../static/curriculum/index.js';
import { PROGRAMS, programKey, programProgress } from '../static/curriculum/programs.js';

const data = {};
const store = { get: (key, fallback) => data[key] ?? fallback };
const reset = () => { for (const key of Object.keys(data)) delete data[key]; };
function completeCourse(id) {
  for (const lesson of lessonsOf(COURSES.find(c => c.id === id))) {
    if (lesson.kind === 'exercise') data.solved = [...new Set([...(data.solved || []), lesson.problem])];
    else data[`lesson:${id}:${lesson.id}`] = true;
  }
}
assert.equal(new Set(PROGRAMS.map(p => p.id)).size, PROGRAMS.length);
const coverage = new Set();
for (const program of PROGRAMS) {
  assert(program.courses.length > 0);
  assert.equal(new Set(program.courses).size, program.courses.length);
  assert.equal(new Set(program.electives).size, program.electives.length);
  for (const id of [...program.courses, ...program.electives]) assert(COURSES.some(c => c.id === id), id);
  for (const id of program.electives) assert(!program.courses.includes(id));
  for (const id of [...program.courses, ...program.electives]) coverage.add(id);
  assert.equal(new Set(program.capstone.criteria.map(c => c.id)).size, program.capstone.criteria.length);
  assert(program.capstone.criteria.length >= 3);

  reset();
  let progress = programProgress(program, store);
  assert.equal(progress.percent, 0);
  assert.equal(progress.status, 'Not started');
  assert(!progress.complete);
  assert(progress.next.href.startsWith(`#/courses/${program.courses[0]}/`));

  // Already completed work is credited before following a program.
  completeCourse(program.courses[0]);
  progress = programProgress(program, store);
  assert.equal(progress.completedCourses, 1);
  assert(progress.percent > 0 && progress.percent < 100);
  assert(progress.next.href.startsWith(`#/courses/${program.courses[1]}/`));
  const snapshot = structuredClone(progress);
  data[programKey(program, 'following')] = true;
  assert.deepEqual(programProgress(program, store), snapshot);
  data[programKey(program, 'following')] = false;
  assert.deepEqual(programProgress(program, store), snapshot);

  // An elective that shares no required lesson must not inflate completion.
  reset();
  completeCourse(program.electives[0]);
  assert.equal(programProgress(program, store).done, 0);

  reset();
  for (const id of program.courses) completeCourse(id);
  progress = programProgress(program, store);
  assert.equal(progress.percent, 100);
  assert(progress.courseworkComplete && !progress.complete);
  assert.equal(progress.status, 'Coursework complete · capstone pending');
  assert.equal(progress.next.href, `#/programs/${program.id}/capstone`);

  data[programKey(program, 'capstone-reviewed')] = true;
  assert(!programProgress(program, store).capstoneReviewed, 'A flag without evidence/checklist does not complete a capstone');
  data[programKey(program, 'capstone-notes')] = '   ';
  data[programKey(program, 'capstone-checks')] = Object.fromEntries(program.capstone.criteria.map(c => [c.id, true]));
  assert(!programProgress(program, store).complete);
  data[programKey(program, 'capstone-notes')] = 'Repository, tests, and tradeoff evidence';
  assert(programProgress(program, store).complete);
  data[programKey(program, 'capstone-checks')][program.capstone.criteria[0].id] = false;
  assert(!programProgress(program, store).complete);
  data[programKey(program, 'capstone-checks')][program.capstone.criteria[0].id] = true;
  const first = lessonsOf(COURSES.find(c => c.id === program.courses[0]))[0];
  if (first.kind === 'exercise') data.solved = data.solved.filter(s => s !== first.problem);
  else data[`lesson:${program.courses[0]}:${first.id}`] = false;
  progress = programProgress(program, store);
  assert(progress.percent < 100 && !progress.complete && progress.capstoneReviewed);
  assert.equal(progress.next.href, `#/courses/${program.courses[0]}/${first.id}`);
}
assert.deepEqual(coverage, new Set(COURSES.map(c => c.id)), 'Every course is discoverable as a required course or elective in at least one program');

reset();
completeCourse('discrete-math');
for (const p of PROGRAMS.filter(p => p.courses.includes('discrete-math'))) {
  assert.equal(programProgress(p, store).completedCourses, 1, 'Shared course earns credit in every containing program');
}
assert.equal(programProgress(PROGRAMS.find(p => p.id === 'markov-developer'), store).done, 0);
assert.equal(programProgress(PROGRAMS[0], { get: (key, fallback) => fallback }).done, 0, 'Another user has independent progress');

// A course added later may reuse an exercise. Credit it once in program totals.
const synthetic = { id: 'test-shared-course', modules: [{ lessons: [{ id: 'copy', kind: 'exercise', problem: 'foundations-implication' }] }] };
COURSES.push(synthetic);
try {
  reset(); data.solved = ['foundations-implication', 'foundations-implication'];
  const base = { ...PROGRAMS[0], courses: ['discrete-math'] };
  const shared = { ...base, courses: ['discrete-math', synthetic.id] };
  assert.equal(programProgress(shared, store).done, 1);
  assert.equal(programProgress(shared, store).total, programProgress(base, store).total);
} finally { COURSES.pop(); }
console.log('Programs: existing/shared credit, unique weighting, course/capstone separation, electives, reversal, following, next steps, and user isolation passed');
