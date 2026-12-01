import assert from 'node:assert/strict';
import { FOUNDATION_COURSES, FOUNDATION_SETS } from '../static/curriculum/foundations.js';
import { FOUNDATION_PROBLEMS } from '../static/problems/_foundations.js';
import { COURSES, lessonsOf, lessonDone, problemMeta } from '../static/curriculum/index.js';
import { judgePythonLocal } from './python-local.mjs';

assert.equal(FOUNDATION_COURSES.length, 11);
assert.equal(FOUNDATION_PROBLEMS.length, 66);
for (const course of FOUNDATION_COURSES) {
  const lessons = lessonsOf(course);
  assert.equal(lessons.filter(l => l.kind === 'exercise').length, 6);
  assert.equal(lessons.filter(l => l.kind === 'reading').length, 3);
  const review = lessons.find(l => l.kind === 'design');
  assert(review && review.rubric.length >= 5);
  const values = { [`response:${course.id}:${review.id}`]: 'A draft is not a completed review' };
  const store = { get: (key, fallback) => values[key] ?? fallback };
  assert(!lessonDone(course, review, store));
  values[`lesson:${course.id}:${review.id}`] = true;
  assert(lessonDone(course, review, store));
}
const visited = new Set(), active = new Set();
function visit(id) {
  assert(!active.has(id), `Prerequisite cycle through ${id}`);
  if (visited.has(id)) return;
  active.add(id);
  for (const p of COURSES.find(c => c.id === id).prerequisites) visit(p);
  active.delete(id); visited.add(id);
}
for (const course of COURSES) visit(course.id);
for (const p of FOUNDATION_PROBLEMS) {
  assert.equal(problemMeta(p.slug).format, p.format);
  assert.equal(FOUNDATION_SETS.filter(s => s.problems.includes(p.slug)).length, 1);
  assert(p.tests.length >= 3);
}
// Plausible conceptual mistakes, not merely unimplemented starters. These check
// that fixtures distinguish the intended boundary from a common wrong model.
const mutants = {
  implication: 'return next((i for i,(p,q) in enumerate(data) if q and not p), None)',
  'array-growth': 'return data',
  'page-table': "return data['address']",
  'task-ownership': "return sorted({task for kind,task in data if kind=='spawn'} - {task for kind,task in data if kind in ('join','cancel')})",
  snapshot: "return max(data['versions'],key=lambda v:v['commit'])['value'] if data['versions'] else None",
  quorum: "return data['read']+data['write']>=data['n']",
  'token-bucket': "return [True]*len(data['times'])",
  bayes: "return data['sensitivity']",
  'gradient-step': "return data['w']-data['lr']*sum(x*(data['w']*x-y) for x,y in data['samples'])/len(data['samples'])",
  'group-leakage': 'return []',
  roofline: "return {'seconds':min(data['operations']/data['ops_per_second'],data['bytes']/data['bytes_per_second']),'bottleneck':'compute'}",
};
for (const [id, body] of Object.entries(mutants)) {
  const problem = FOUNDATION_PROBLEMS.find(p => p.slug === `foundations-${id}`);
  const result = judgePythonLocal(problem, `def solve(data):\n    ${body}\n`);
  assert.equal(result.verdict, 'Wrong Answer', `${id}: conceptual mistake must be rejected by an assertion`);
}
console.log('Foundations: 11 complete course structures, acyclic prerequisites, manual review semantics, and 11 conceptual mutants checked');
