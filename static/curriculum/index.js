import { ASSEMBLY_COURSE } from './assembly.js';
import { FULLSEND_COURSE, FULLSEND_SETS } from './fullsend.js';
import { FOUNDATION_COURSES, FOUNDATION_SETS } from './foundations.js';
import { PATTERN_COURSE, PATTERN_SETS } from './patterns.js';
import { CORE_COURSE, CORE_SETS } from './core.js';
import { GO_COURSE, GO_SETS } from './go.js';
import { ASYNCIO_COURSE, ASYNCIO_SETS } from './asyncio.js';
import { MARKOV_COURSE, MARKOV_SETS } from './markov.js';
// Stable IDs are also progress keys. Courses and sets reference problems; never copy them.
export const TOPICS = [
  { id: 'computer-architecture', title: 'Computer Architecture', summary: 'Connect assembly instructions to registers, control signals, and memory in an interactive CPU.' },
  { id: 'fullsend', title: 'Fullsend', summary: 'Read the platform and agent code, trace real contracts, and debug across repository boundaries.' },
  { id: 'engineering-foundations', title: 'Engineering Foundations', summary: 'Eleven connected courses in computer science, systems, mathematics, and machine learning. Practice calculations, find counterexamples, and defend design decisions.' },
  { id: 'software-design', title: 'Software Design', summary: 'Understand design vocabulary and make deliberate, testable choices.' },
  { id: 'markov-core', title: 'Markov Core', summary: 'Develop and test changes to the Markov workflow engine.' },
  { id: 'go', title: 'Go', summary: 'Learn Go fundamentals, then read and contribute to Markov core.' },
  { id: 'python', title: 'Python', summary: 'Build Python skills for async tools, streams, and agent orchestration.' },
  { id: 'markov', title: 'Markov', summary: 'Learn declarative YAML workflows: data, control flow, concurrency, and recovery.' },
  { id: 'javascript', title: 'JavaScript', summary: 'Build fluency in the language, one small exercise at a time.' },
  { id: 'claude-workflows', title: 'Claude Dynamic Workflows', summary: 'Orchestrate agents, debug execution, and build repeatable dynamic workflows.' },
];
const jsModules = [
  { id: 'language', title: 'Functions and language essentials', problems: ['js-arrows', 'js-template-strings', 'js-truthiness', 'js-const-let', 'js-strings', 'js-nullish', 'js-positional-args', 'js-scope'] },
  { id: 'collections', title: 'Collections and transformations', problems: ['js-sorting', 'js-array-predicates', 'js-loops', 'js-counting', 'js-objects', 'js-sets-maps', 'js-spread', 'js-nested-callbacks', 'js-json'] },
  { id: 'async', title: 'Errors and asynchronous code', problems: ['js-errors', 'js-regex-throw', 'js-await', 'js-thunks', 'js-then'] },
];
const workflowModules = [
  { id: 'fundamentals', title: 'Workflow fundamentals', problems: ['hello-workflow', 'structured-output', 'fan-out', 'pipeline-not-barrier', 'expect-failures', 'adversarial-verify', 'loop-until-dry', 'spend-the-budget'] },
  { id: 'debugging', title: 'Debugging workflows', problems: ['wont-start', 'why-so-slow', 'lost-results', 'never-converges'] },
  { id: 'reliability', title: 'Repeatable production workflows', problems: ['p-validate-first', 'p-hard-stop', 'p-skip-done', 'p-failure-ledger', 'p-verify-dont-trust', 'p-shape-vs-sense', 'p-gate-on-coverage', 'p-drop-one', 'p-schemas-from-data'] },
  { id: 'recovery', title: 'Recovery and safe side effects', problems: ['p-stale-reuse', 'p-intent-first', 'p-defer-stale', 'p-real-completion'] },
];
export const SETS = [...FULLSEND_SETS,...FOUNDATION_SETS,...PATTERN_SETS,...CORE_SETS,...GO_SETS,...ASYNCIO_SETS,...MARKOV_SETS,...jsModules.map(m => ({ ...m, id: `js-${m.id}`, topic: 'javascript' })),
  ...workflowModules.map(m => ({ ...m, id: `workflows-${m.id}`, topic: 'claude-workflows' }))];
const modules = groups => groups.map(m => ({ id: m.id, title: m.title,
  lessons: m.problems.map(problem => ({ id: problem, kind: 'exercise', problem })) }));
export const COURSES = [ASSEMBLY_COURSE,FULLSEND_COURSE,...FOUNDATION_COURSES,PATTERN_COURSE,CORE_COURSE,GO_COURSE,ASYNCIO_COURSE,MARKOV_COURSE,
  { id: 'javascript-for-python', topic: 'javascript', title: 'JavaScript for Python Developers',
    summary: 'Translate familiar Python habits into confident JavaScript. Practice functions, collections, errors, and promises.',
    prerequisites: [], modules: [{ id: 'welcome', title: 'Start here', lessons: [{ id: 'welcome', kind: 'reading', title: 'How to use this course',
      body: 'Each exercise focuses on one JavaScript habit and includes its Python equivalent. Read the goal, edit the starter, then Submit to check every test. Accepted exercises count toward course progress, including ones you solved before joining this course. Hints and reference solutions are available when you need them.' }] }, ...modules(jsModules)] },
  { id: 'reliable-workflows', topic: 'claude-workflows', title: 'From Scripts to Repeatable Dynamic Workflows',
    summary: 'Learn agent orchestration, diagnose broken scripts, and practice production and recovery patterns.',
    prerequisites: ['javascript-for-python'], modules: [{ id: 'welcome', title: 'Start here', lessons: [{ id: 'welcome', kind: 'reading', title: 'Practice before running for real',
      body: 'These exercises run in a deterministic simulator: agents are mocked, time is virtual, and submissions do not call a model. Begin with fundamentals, then debug workflows and practice repeatable patterns. The optional live Claude console uses real model calls. JavaScript for Python Developers is recommended preparation, not a prerequisite lock.' }] }, ...modules(workflowModules)] },
];
export const lessonsOf = course => course.modules.flatMap(module => module.lessons.map(lesson => ({ ...lesson, module: module.id })));
export const lessonHref = (course, lesson) => `#/courses/${course.id}/${lesson.id}`;
export const lessonDone = (course, lesson, store) => lesson.kind === 'exercise'
  ? store.get('solved', []).includes(lesson.problem)
  : store.get(`lesson:${course.id}:${lesson.id}`, false) === true;
export const nextLesson = (course, store) => lessonsOf(course).find(l => !lessonDone(course, l, store)) || lessonsOf(course)[0];
export function problemMeta(slug) {
  const set = SETS.find(s => s.problems.includes(slug));
  return { topic: set?.topic, format: set?.format || (set?.topic === 'software-design' ? 'python' : ['go', 'markov-core'].includes(set?.topic) ? 'go' : set?.topic === 'python' ? 'python-asyncio' : set?.topic === 'markov' ? 'markov-yaml' : set?.topic === 'javascript' ? 'javascript' : 'workflow') };
}
export function youtubeEmbed(video) {
  if (!video || !/^[A-Za-z0-9_-]{11}$/.test(video.id)) throw new Error('Invalid YouTube video ID');
  const start = video.start ?? 0;
  if (!Number.isSafeInteger(start) || start < 0) throw new Error('Invalid video start time');
  return `https://www.youtube-nocookie.com/embed/${video.id}?start=${start}`;
}
