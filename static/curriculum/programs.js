import { COURSES, lessonsOf, lessonDone, lessonHref } from './index.js';

// Stable IDs are progress keys. Courses keep their existing completion records:
// a program references work rather than copying it into a second transcript.
export const PROGRAMS = [
  {
    id: 'software-engineering', title: 'Software Engineering Foundations',
    summary: 'Reason about algorithms, software structure, execution, and concurrent work.',
    outcomes: ['Explain correctness and computational cost.', 'Choose design patterns with explicit tradeoffs.', 'Diagnose memory, scheduling, and concurrency failures.'],
    courses: ['discrete-math', 'algorithms-foundations', 'design-patterns', 'computer-systems', 'concurrency-correctness'],
    electives: ['go-basics-markov', 'python-asyncio-agents', 'assembly-hardware'],
    capstone: { title: 'Build a bounded job scheduler',
      brief: 'Implement a dependency-aware scheduler in a language you know. Define ready work, reject cycles, bound concurrency, and handle failed jobs. Include a short design note and tests. Use local deterministic jobs; model calls are not required.',
      criteria: [
        { id: 'invariant', text: 'State the scheduling invariant and justify the algorithm and its cost.' },
        { id: 'behavior', text: 'Demonstrate dependency ordering, cycle rejection, and bounded concurrency.' },
        { id: 'failure', text: 'Test a failed job, cancellation, and shutdown without orphaned work.' },
        { id: 'design', text: 'Explain one design-pattern choice and one simpler alternative.' },
      ] },
  },
  {
    id: 'agent-engineering', title: 'Agent Engineering',
    summary: 'Build repeatable agent workflows with explicit task ownership, recovery, and evaluation.',
    outcomes: ['Coordinate async tools and streams.', 'Implement and debug Claude Dynamic Workflows.', 'Evaluate failure handling and task completion with deterministic fixtures.'],
    courses: ['python-asyncio-agents', 'javascript-for-python', 'reliable-workflows', 'design-patterns'],
    electives: ['concurrency-correctness', 'distributed-systems', 'markov-language', 'fullsend-internals'],
    capstone: { title: 'Build a recoverable agent worker',
      brief: 'Build a bounded worker that performs a multi-step task through injected tool functions. Support cancellation, checkpoints, and replay. Use mocked tools for repeatable tests, then explain what would change for real model and external-service calls.',
      criteria: [
        { id: 'ownership', text: 'Bound in-flight work and show that cancellation joins children and releases resources.' },
        { id: 'recovery', text: 'Demonstrate checkpoint recovery and an explicit idempotency boundary.' },
        { id: 'evaluation', text: 'Include deterministic success, timeout, duplicate-request, and tool-failure evaluations.' },
        { id: 'limits', text: 'Document token/time budgets and which external effects remain unsafe to retry automatically.' },
      ] },
  },
  {
    id: 'distributed-engineering', title: 'Distributed Systems Engineering',
    summary: 'Design services with capacity budgets, durable state, consistency contracts, and recovery plans.',
    outcomes: ['Explain database and distributed consistency choices.', 'Trace failures across durable boundaries.', 'Design admission, observability, and recovery around user requirements.'],
    courses: ['discrete-math', 'algorithms-foundations', 'computer-systems', 'concurrency-correctness', 'database-foundations', 'distributed-systems', 'system-design'],
    electives: ['probability-statistics', 'design-patterns'],
    capstone: { title: 'Design and prototype a durable job service',
      brief: 'Write a design for a multi-tenant job service and build a small local prototype of its durable claim/complete/retry path. Explain which production guarantees your prototype demonstrates and which require further implementation.',
      criteria: [
        { id: 'requirements', text: 'Specify API behavior, consistency, tenancy, latency, and capacity estimates with units.' },
        { id: 'durability', text: 'Demonstrate durable job state and duplicate-submission handling in the prototype.' },
        { id: 'failures', text: 'Trace worker crashes, lost responses, stale leaders, and a network partition.' },
        { id: 'operations', text: 'Provide overload controls, useful monitoring signals, and a restoration procedure.' },
      ] },
  },
  {
    id: 'markov-developer', title: 'Markov Core Developer',
    summary: 'Move from Go and Markov workflows to a tested change in the workflow engine.',
    outcomes: ['Read and write the Go used by Markov.', 'Express workflows in the Markov language.', 'Implement, test, and document an engine change in the native repository.'],
    courses: ['go-basics-markov', 'markov-language', 'markov-core-development'],
    electives: ['concurrency-correctness', 'design-patterns', 'database-foundations'],
    capstone: { title: 'Complete a native Markov change',
      brief: 'Use the core-development course lab or an independently scoped engine change. Produce a patch against a recorded base commit, tests, an example workflow, and a review note. A local patch is sufficient; upstream submission is not required.',
      criteria: [
        { id: 'patch', text: 'Record the base commit and a reproducible patch or repository commit.' },
        { id: 'integration', text: 'Demonstrate the change through the public parser/engine or CLI path, with documentation.' },
        { id: 'tests', text: 'Run relevant native tests and include a regression that fails before the change.' },
        { id: 'review', text: 'Explain compatibility, failure behavior, and any checkpoint/resume implications.' },
      ] },
  },
  {
    id: 'ml-systems', title: 'ML Systems Foundations',
    summary: 'Connect mathematical reasoning and model evaluation to execution and performance.',
    outcomes: ['Explain uncertainty, gradients, and model evaluation.', 'Recognize leakage and numerical instability.', 'Build bottleneck hypotheses and distinguish models from hardware measurements.'],
    courses: ['discrete-math', 'probability-statistics', 'linear-algebra-optimization', 'machine-learning-foundations', 'computer-systems', 'concurrency-correctness', 'performance-gpu'],
    electives: ['algorithms-foundations', 'distributed-systems', 'assembly-hardware'],
    capstone: { title: 'Evaluate and profile a small prediction service',
      brief: 'Build a small prediction or retrieval pipeline with a simple baseline. Evaluate it on held-out data and profile a representative workload. A CPU implementation is sufficient; GPU measurements are optional and must identify actual hardware.',
      criteria: [
        { id: 'evaluation', text: 'Define the dataset split, leakage checks, baseline, and error-cost-sensitive metrics.' },
        { id: 'math', text: 'Explain the relevant loss or similarity calculation, shapes, and numerical checks.' },
        { id: 'measurement', text: 'Report measured latency/throughput with units, workload, environment, and repeated trials.' },
        { id: 'tradeoffs', text: 'Compare predictions from a bottleneck model with measurements and discuss batching or scaling tradeoffs.' },
      ] },
  },
];

export const programKey = (program, suffix) => `program:${program.id}:${suffix}`;
export const courseProgress = (course, store) => {
  const lessons = lessonsOf(course);
  const done = lessons.filter(lesson => lessonDone(course, lesson, store)).length;
  return { done, total: lessons.length, complete: lessons.length > 0 && done === lessons.length };
};

export function programProgress(program, store) {
  const courses = program.courses.map(id => {
    const course = COURSES.find(c => c.id === id);
    if (!course) throw new Error(`Unknown required course: ${id}`);
    return { course, ...courseProgress(course, store) };
  });
  // Count a shared exercise once within a program, even if two courses reuse it.
  const unique = new Map();
  for (const { course } of courses) for (const lesson of lessonsOf(course)) {
    const key = lesson.kind === 'exercise' ? `problem:${lesson.problem}` : `lesson:${course.id}:${lesson.id}`;
    unique.set(key, lessonDone(course, lesson, store));
  }
  const total = unique.size, done = [...unique.values()].filter(Boolean).length;
  const courseworkComplete = total > 0 && done === total;
  const notes = store.get(programKey(program, 'capstone-notes'), '');
  const checks = store.get(programKey(program, 'capstone-checks'), {});
  const readyForReview = typeof notes === 'string' && notes.trim().length > 0 &&
    program.capstone.criteria.every(item => checks?.[item.id] === true);
  const capstoneReviewed = readyForReview && store.get(programKey(program, 'capstone-reviewed'), false) === true;
  const complete = courseworkComplete && capstoneReviewed;
  const pending = courses.find(c => !c.complete);
  const next = pending ? {
    href: lessonHref(pending.course, lessonsOf(pending.course).find(l => !lessonDone(pending.course, l, store))),
    label: `Continue ${pending.course.title}`,
  } : { href: `#/programs/${program.id}/capstone`, label: capstoneReviewed ? 'Review capstone' : 'Continue capstone' };
  return { courses, done, total, percent: total ? Math.floor(done / total * 100) : 0,
    completedCourses: courses.filter(c => c.complete).length, courseworkComplete,
    readyForReview, capstoneReviewed, complete, next,
    status: complete ? 'Program complete · self-assessed' : courseworkComplete ? 'Coursework complete · capstone pending' : done > 0 || (typeof notes === 'string' && notes.trim().length > 0) ? 'In progress' : 'Not started' };
}
