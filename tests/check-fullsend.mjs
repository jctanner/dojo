import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { FULLSEND_COURSE, FULLSEND_SETS } from '../static/curriculum/fullsend.js';
import { FULLSEND_PROBLEMS } from '../static/problems/_fullsend.js';
import { PROGRAMS } from '../static/curriculum/programs.js';
import { lessonsOf, problemMeta } from '../static/curriculum/index.js';
import { judgePythonLocal } from './python-local.mjs';

const lessons = lessonsOf(FULLSEND_COURSE);
assert.equal(lessons.length, 25);
assert.equal(lessons.filter(l => l.kind === 'reading').length, 9);
assert.equal(lessons.filter(l => l.kind === 'design').length, 2);
assert.equal(FULLSEND_PROBLEMS.length, 14);
assert.deepEqual(new Set(FULLSEND_SETS.flatMap(s => s.problems)), new Set(FULLSEND_PROBLEMS.map(p => p.slug)));
for (const p of FULLSEND_PROBLEMS) {
  assert.equal(problemMeta(p.slug).format, 'python');
  assert.equal(problemMeta(p.slug).topic, 'fullsend');
  assert(p.tests.length >= 3);
}
const manifest = JSON.parse(await readFile(new URL('../static/labs/fullsend-internals/sources.json', import.meta.url)));
for (const [repo, pin] of Object.entries(manifest.pins)) assert.match(pin, /^[a-f0-9]{40}$/, repo);
for (const lesson of lessons) for (const resource of lesson.resources || []) {
  if (resource.url.startsWith('/labs/')) {
    await access(new URL('../static' + resource.url, import.meta.url));
    continue;
  }
  const match = resource.url.match(/^https:\/\/github.com\/fullsend-ai\/(fullsend|agents)\/blob\/([a-f0-9]{40})\/(.+)$/);
  assert(match, `Unpinned source: ${resource.url}`);
  assert.equal(match[2], manifest.pins[match[1]]);
  assert(manifest.files.some(f => f.repo === match[1] && f.path === match[3]));
}
assert(PROGRAMS.find(p => p.id === 'agent-engineering').electives.includes(FULLSEND_COURSE.id));
assert(PROGRAMS.every(p => !p.courses.includes(FULLSEND_COURSE.id)), 'Adding this elective must not change required progress denominators');
const mutants = {
  'false-defaults': "return {key:data.get(key) or True for key in ['closes_issue','inject_issue_scope']}",
  'privilege-stage': "return data['levels'].get(data['stage'],data['levels'].get('default','read'))",
  'dispatch-dedup': "return [name for name in data['matched'] if name.lower() not in data['builtins']]",
  'prescript-exit': "return 'error' if not data['parse_ok'] else 'skip' if data['skipped'] else 'proceed'",
  'post-gate': "return data['result_object'] or data['error']=='none'",
};
for (const [id, body] of Object.entries(mutants)) {
  const p = FULLSEND_PROBLEMS.find(p => p.slug === `fullsend-${id}`);
  assert.equal(judgePythonLocal(p, `def solve(data):\n    ${body}\n`).verdict, 'Wrong Answer', id);
}
console.log('Fullsend: pinned source references, 25-lesson structure, elective placement, formats, and five conceptual mutants passed');
