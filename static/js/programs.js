import { COURSES } from '../curriculum/index.js';
import { PROGRAMS, programKey, programProgress } from '../curriculum/programs.js';
import { store } from './account.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const following = program => store.get(programKey(program, 'following'), false) === true;
const meter = (p, name) => `<div class="program-meter"><progress max="${p.total || 1}" value="${p.done}" aria-label="${esc(name)} coursework"></progress><b>${p.percent}% coursework</b></div>`;
const milestones = p => `<p class="program-counts">${p.completedCourses} / ${p.courses.length} required courses complete · ${p.done} / ${p.total} unique lessons complete</p><p class="muted">Capstone: ${p.capstoneReviewed ? 'reviewed (self-assessed)' : 'not yet reviewed'}</p>`;

function card(program) {
  const p = programProgress(program, store);
  return `<article class="course-card program-card"><span class="eyebrow">${following(program) ? 'Following · ' : ''}${esc(p.status)}</span><h2><a href="#/programs/${program.id}">${esc(program.title)}</a></h2><p>${esc(program.summary)}</p>${meter(p, program.title)}${milestones(p)}<a class="btn primary" href="#/programs/${program.id}">View program</a></article>`;
}

export function renderProgramSummary() {
  const tracked = PROGRAMS.filter(following);
  return `<section class="program-summary"><h2>Your programs</h2>${tracked.length ? `<div class="course-grid">${tracked.map(card).join('')}</div>` : '<p>Choose a program to follow a course sequence and track your progress toward its capstone. Work you have already completed counts immediately.</p>'}<p><a class="btn" href="#/programs">Browse programs</a></p></section>`;
}

export function coursePrograms(courseId) {
  const programs = PROGRAMS.filter(p => p.courses.includes(courseId) || p.electives.includes(courseId));
  return programs.length ? `<section class="course-programs" aria-label="Included in programs"><h2>Included in programs</h2><ul>${programs.map(p => `<li><a href="#/programs/${p.id}">${esc(p.title)}</a> <span class="muted">— ${p.courses.includes(courseId) ? 'Required course' : 'Elective'}</span></li>`).join('')}</ul>${programs.some(p => p.electives.includes(courseId)) ? '<p class="muted">Electives are optional and do not affect program completion.</p>' : ''}</section>` : '';
}

export function renderPrograms(view, programId, section) {
  if (!programId) {
    view.innerHTML = `<div class="list-page learning-page"><h1>Programs</h1><p>Follow a connected sequence of courses, then bring the skills together in a capstone.</p><p class="muted">Progress comes from your existing lessons and accepted exercises. Shared courses count across programs; optional electives do not affect completion. Coursework and self-assessed capstone review are tracked separately.</p><div class="course-grid">${PROGRAMS.map(card).join('')}</div></div>`;
    return true;
  }
  const program = PROGRAMS.find(p => p.id === programId);
  if (!program || (section && section !== 'capstone')) return false;
  if (section === 'capstone') return renderCapstone(view, program);
  const p = programProgress(program, store);
  view.innerHTML = `<div class="list-page learning-page program-page"><p><a href="#/programs">Programs</a> / ${esc(program.title)}</p><span class="eyebrow">${esc(p.status)}</span><h1>${esc(program.title)}</h1><p>${esc(program.summary)}</p><div class="program-dashboard">${meter(p, program.title)}${milestones(p)}<div class="program-actions"><button class="btn" id="follow-program" aria-pressed="${following(program)}">${following(program) ? 'Stop following' : 'Follow program'}</button><a class="btn primary program-continue" href="${p.next.href}">${esc(p.next.label)}</a></div><p class="muted">Each unique required lesson counts once toward coursework, regardless of length. Readings and design reviews use your completion marks; coding exercises require an Accepted submission. Program completion also requires the self-assessed capstone review.</p></div><h2>What you will be able to do</h2><ul>${program.outcomes.map(text => `<li>${esc(text)}</li>`).join('')}</ul><h2>Required courses</h2><p>Recommended order; you can work ahead. Existing progress counts without enrolling again.</p><ol class="program-course-list">${p.courses.map(({ course, done, total, complete }) => `<li class="program-course"><div><h3><a href="#/courses/${course.id}">${esc(course.title)}</a></h3><p>${complete ? 'Complete' : done ? 'In progress' : 'Not started'} · ${done} / ${total} lessons</p></div><progress value="${done}" max="${total}" aria-label="${esc(course.title)} completion"></progress></li>`).join('')}</ol><section class="program-capstone"><h2>Capstone: ${esc(program.capstone.title)}</h2><p>${esc(program.capstone.brief)}</p><p>${p.capstoneReviewed ? 'Reviewed · self-assessed' : 'Not yet reviewed'}</p><a class="btn" href="#/programs/${program.id}/capstone">${p.capstoneReviewed ? 'Review capstone evidence' : 'Open capstone'}</a></section><h2>Optional electives</h2><p>These deepen the program but do not change its completion percentage. Each course lists its own recommended preparation.</p><ul>${program.electives.map(id => `<li><a href="#/courses/${id}">${esc(COURSES.find(c => c.id === id).title)}</a></li>`).join('')}</ul></div>`;
  view.querySelector('#follow-program').addEventListener('click', () => {
    store.set(programKey(program, 'following'), !following(program));
    renderPrograms(view, programId);
    view.querySelector('#follow-program').focus();
  });
  return true;
}

function renderCapstone(view, program) {
  const notesKey = programKey(program, 'capstone-notes');
  const checksKey = programKey(program, 'capstone-checks');
  const reviewKey = programKey(program, 'capstone-reviewed');
  const p = programProgress(program, store);
  const checks = store.get(checksKey, {}) || {};
  view.innerHTML = `<div class="list-page learning-page program-page"><p><a href="#/programs">Programs</a> / <a href="#/programs/${program.id}">${esc(program.title)}</a> / Capstone</p><span class="eyebrow">Capstone · self-assessed</span><h1>${esc(program.capstone.title)}</h1><p>${esc(program.capstone.brief)}</p><p>Keep code in your own repository or workspace. Record evidence here: paths or links to your work, test results, design decisions, and remaining limitations. No automatic execution, model calls, or external review occurs.</p><label for="capstone-notes"><b>Evidence and reflection</b></label><textarea id="capstone-notes" class="design-response" rows="12" maxlength="16000" placeholder="Where is the work? What did you test? What tradeoffs and limitations remain?">${esc(store.get(notesKey, ''))}</textarea><h2>Self-review checklist</h2><div class="capstone-checklist">${program.capstone.criteria.map(item => `<label><input type="checkbox" data-criterion="${item.id}" ${checks[item.id] === true ? 'checked' : ''}><span>${esc(item.text)}</span></label>`).join('')}</div><p class="muted">Add evidence and check every item before marking reviewed. Editing evidence or the checklist clears the review mark so you can review the revised work.</p><button class="btn primary" id="review-capstone" ${!p.readyForReview ? 'disabled' : ''}>${p.capstoneReviewed ? 'Mark not reviewed' : 'Mark capstone reviewed'}</button><p id="capstone-status" aria-live="polite">${p.capstoneReviewed ? 'Capstone reviewed · self-assessed.' : 'Capstone not yet reviewed.'}</p><p><a class="btn" href="#/programs/${program.id}">Return to program progress</a></p></div>`;
  const update = () => {
    const latest = programProgress(program, store);
    view.querySelector('#review-capstone').disabled = !latest.readyForReview;
    view.querySelector('#review-capstone').textContent = latest.capstoneReviewed ? 'Mark not reviewed' : 'Mark capstone reviewed';
    view.querySelector('#capstone-status').textContent = latest.capstoneReviewed ? 'Capstone reviewed · self-assessed.' : 'Draft updated in your progress. Capstone not yet reviewed.';
  };
  view.querySelector('#capstone-notes').addEventListener('input', event => {
    store.set(notesKey, event.target.value);
    store.set(reviewKey, false);
    update();
  });
  view.querySelector('.capstone-checklist').addEventListener('change', () => {
    const updated = Object.fromEntries([...view.querySelectorAll('[data-criterion]')].map(input => [input.dataset.criterion, input.checked]));
    store.set(checksKey, updated);
    store.set(reviewKey, false);
    update();
  });
  view.querySelector('#review-capstone').addEventListener('click', () => {
    const current = programProgress(program, store);
    if (!current.readyForReview) return;
    store.set(reviewKey, !current.capstoneReviewed);
    update();
  });
  return true;
}
