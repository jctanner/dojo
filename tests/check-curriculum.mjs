import assert from 'node:assert/strict';
import { SLUGS } from '../static/problems/index.js';
import { TOPICS, COURSES, SETS, lessonsOf, lessonDone, nextLesson, youtubeEmbed } from '../static/curriculum/index.js';
const unique = values => assert.equal(new Set(values).size, values.length);
unique(TOPICS.map(t => t.id)); unique(COURSES.map(c => c.id)); unique(SETS.map(s => s.id));
const topics = new Set(TOPICS.map(t => t.id)), problems = new Set(SLUGS);
const covered = new Set();
for (const set of SETS) {
  assert(topics.has(set.topic)); unique(set.problems);
  for (const id of set.problems) { assert(problems.has(id), `Missing problem ${id}`); covered.add(id); }
}
assert.deepEqual(covered, problems, 'Every existing problem remains discoverable');
const data = { solved: ['js-arrows'] };
const store = { get: (key,fallback) => data[key] ?? fallback };
for (const course of COURSES) {
  assert(topics.has(course.topic)); unique(course.modules.map(m => m.id)); unique(lessonsOf(course).map(l => l.id));
  for (const prerequisite of course.prerequisites) assert(COURSES.some(c => c.id === prerequisite));
  for (const lesson of lessonsOf(course)) {
    assert(['reading','video','exercise','design','cpu-lab'].includes(lesson.kind));
    if (lesson.kind === 'cpu-lab') assert(['arithmetic','memory','branch'].includes(lesson.lab));
    if (lesson.kind === 'exercise') assert(problems.has(lesson.problem));
    if (lesson.kind === 'design') {
      assert(lesson.body.length > 100);
      assert(lesson.rubric.length >= 3 && lesson.rubric.every(item => typeof item === 'string' && item.length > 10));
    }
    if (lesson.video) youtubeEmbed(lesson.video);
  }
}
const course = COURSES.find(c => c.id === 'javascript-for-python'), lessons = lessonsOf(course);
assert(lessonDone(course, lessons.find(l => l.problem === 'js-arrows'), store), 'Legacy solved progress counts');
assert.equal(nextLesson(course,store).id, 'welcome');
data[`lesson:${course.id}:welcome`] = true;
assert.equal(nextLesson(course,store).id, 'js-template-strings');
assert(!lessonDone(COURSES.find(c => c.id === 'reliable-workflows'),lessonsOf(COURSES.find(c => c.id === 'reliable-workflows'))[0],store), 'Reading completion is scoped to course');
assert.equal(youtubeEmbed({id:'abcdefghijk',start:42}), 'https://www.youtube-nocookie.com/embed/abcdefghijk?start=42');
assert.throws(() => youtubeEmbed({id:'https://evil.example'}));
assert.throws(() => youtubeEmbed({id:'abcdefghijk',start:-1}));
console.log('Curriculum references, legacy progress, course completion, and video validation passed');
