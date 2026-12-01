import { setTutorContext, openTutor } from './tutor.js';
import { mountCpuLab } from './cpu-lab.js';
import { TOPICS, COURSES, SETS, lessonsOf, lessonHref, lessonDone, nextLesson, problemMeta, youtubeEmbed } from '../curriculum/index.js';
import { store } from './account.js';
import { renderProgramSummary, coursePrograms } from './programs.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topicOf = c => TOPICS.find(t => t.id === c.topic);
const progress = c => `${lessonsOf(c).filter(l => lessonDone(c,l,store)).length} / ${lessonsOf(c).length} lessons complete`;
const card = c => `<article class="course-card"><span class="eyebrow">${esc(topicOf(c).title)}</span><h2><a href="#/courses/${c.id}">${esc(c.title)}</a></h2><p>${esc(c.summary)}</p><p class="muted">${progress(c)}</p><a class="btn primary" href="${lessonHref(c,nextLesson(c,store))}">Continue course</a></article>`;
export function renderHome(view, browse = false, topicId = null) {
  const topic = TOPICS.find(t => t.id === topicId);
  if (topicId && !topic) return false;
  const recent = COURSES.find(c => c.id === store.get('learning:lastCourse', null));
  view.innerHTML = `<div class="list-page learning-page"><div class="hero"><h1>${esc(topic?.title || (browse ? 'Browse courses' : 'Learn by doing'))}</h1><p>${esc(topic?.summary || 'Follow a guided course or pick a focused practice set. Your work and progress travel with you.')}</p></div>
    ${!browse && !topic && recent ? `<section class="resume"><span class="eyebrow">Continue learning</span><h2>${esc(recent.title)}</h2><p>${progress(recent)}</p><a class="btn primary" href="${lessonHref(recent, lessonsOf(recent).find(l => l.id === store.get(`learning:last:${recent.id}`, '')) || nextLesson(recent,store))}">Resume lesson</a></section>` : ''}
    ${!browse && !topic ? renderProgramSummary() : ''}
    <nav class="topic-links" aria-label="Topics">${TOPICS.map(t => `<a class="chip" href="#/topics/${t.id}" ${t.id === topicId ? 'aria-current="page"' : ''}>${esc(t.title)}</a>`).join('')}</nav>
    ${topic?.id === 'engineering-foundations' ? `<section class="foundations-path"><h2>Choose a route through the foundations</h2><p>Start with <a href="#/courses/discrete-math">Discrete Math</a> and <a href="#/courses/computer-systems">How Computers Execute Programs</a>. Each course includes six Python exercises, three readings, and a written design review. Basic Python is assumed; prerequisite links are recommendations, not locks.</p><ul><li><b>Systems:</b> algorithms → concurrency and databases → distributed systems → system design.</li><li><b>Math and ML:</b> probability and statistics + linear algebra and optimization → machine learning.</li><li><b>Performance:</b> computer systems + concurrency + linear algebra → performance and GPU systems.</li></ul><p>Use the exercises to predict and check behavior. Use design reviews to explain assumptions, tradeoffs, and counterexamples. Reviews are self-assessed; browser models do not replace native databases, threads, clusters, or GPU measurements. These are introductory foundations, not a company-specific interview question bank.</p></section>` : ''}
    <div class="course-grid">${COURSES.filter(c => !topic || c.topic === topic.id).map(card).join('')}</div>
    <h2>Focused practice</h2><div class="set-grid">${SETS.filter(s => !topic || s.topic === topic.id).map(s => `<a class="set-card" href="#/practice/${s.id}"><b>${esc(s.title)}</b><span>${s.problems.filter(p => store.get('solved',[]).includes(p)).length} / ${s.problems.length} solved</span></a>`).join('')}</div>
    ${topic?.id === 'claude-workflows' ? '<p><a href="#/learn">Workflow reference</a> · <a href="#/playground">Workflow playground</a></p>' : ''}</div>`;
  return true;
}
function outline(course, all, active) {
  return course.modules.map(m => `<section><h3>${esc(m.title)}</h3><ol>${m.lessons.map(l => `<li><a href="${lessonHref(course,l)}" ${active === l.id ? 'aria-current="step"' : ''}><span>${lessonDone(course,l,store) ? '✓ ' : ''}${esc(l.title || all.find(p => p.slug === l.problem)?.title)}</span><small>${esc(l.kind === 'cpu-lab' ? 'CPU lab' : l.kind)}</small></a></li>`).join('')}</ol></section>`).join('');
}
export async function renderCourse(view, courseId, lessonId, all, renderProblem) {
  setTutorContext(null);
  const course = COURSES.find(c => c.id === courseId);
  if (!course) return false;
  const lessons = lessonsOf(course), lesson = lessons.find(l => l.id === lessonId);
  if (lessonId && !lesson) return false;
  const crumb = `<a href="#/topics/${course.topic}">${esc(topicOf(course).title)}</a> / <a href="#/courses/${course.id}">${esc(course.title)}</a>`;
  if (!lesson) {
    view.innerHTML = `<div class="list-page learning-page"><p>${crumb}</p><h1>${esc(course.title)}</h1><p>${esc(course.summary)}</p><p>${progress(course)}</p>${coursePrograms(course.id)}${course.prerequisites.length ? `<p>Recommended preparation: ${course.prerequisites.map(id => `<a href="#/courses/${id}">${esc(COURSES.find(c => c.id === id).title)}</a>`).join(', ')}</p>` : ''}<p><a class="btn primary" href="${lessonHref(course,nextLesson(course,store))}">Continue course</a></p><div class="course-outline">${outline(course,all)}</div></div>`;
    return true;
  }
  store.set('learning:lastCourse',course.id);
  store.set(`learning:last:${course.id}`,lesson.id);
  const idx = lessons.findIndex(l => l.id === lesson.id);
  const controls = `<nav class="lesson-controls" aria-label="Lesson navigation">${idx > 0 ? `<a class="btn" href="${lessonHref(course,lessons[idx-1])}">Previous</a>` : ''}<span>${idx+1} of ${lessons.length}</span>${idx+1 < lessons.length ? `<a class="btn primary" href="${lessonHref(course,lessons[idx+1])}">Continue</a>` : `<a class="btn primary" href="#/courses/${course.id}">Review course</a>`}</nav>`;
  let workspace;
  if (lesson.kind === 'exercise') {
    await renderProblem(lesson.problem, true);
    workspace = view.querySelector('.workspace');
  }
  view.innerHTML = `<div class="course-shell ${workspace ? 'exercise-lesson' : lesson.kind === 'cpu-lab' ? 'cpu-lesson' : ''}"><aside class="lesson-outline"><a href="#/courses/${course.id}">Course overview</a>${outline(course,all,lesson.id)}</aside><section class="lesson-main"><div class="lesson-heading"><div class="lesson-title-row"><div>${crumb}</div><button class="btn primary" data-tutor-open aria-controls="lesson-tutor" aria-expanded="false">Ask Claude</button></div>${course.topic === 'claude-workflows' ? '<p class="topic-tools"><a href="#/learn">Workflow reference</a> · <a href="#/playground">Workflow playground</a></p>' : ''}${controls}</div><div class="lesson-content"></div></section></div>`;
  const body = view.querySelector('.lesson-content');
  if (workspace) body.append(workspace);
  else if (lesson.kind === 'cpu-lab') {
    body.innerHTML = `<article class="lesson-reading"><span class="eyebrow">Interactive CPU lab</span><h1>${esc(lesson.title)}</h1><p class="lesson-prose">${esc(lesson.body)}</p></article>`;
    mountCpuLab(body,course,lesson,view);
  }
  else {
    const responseKey = `response:${course.id}:${lesson.id}`;
    body.innerHTML = `<article class="lesson-reading"><span class="eyebrow">${esc(lesson.kind === 'design' ? 'Design review · self-assessed' : lesson.kind+' lesson')}</span><h1>${esc(lesson.title)}</h1>${lesson.video ? `<div class="video-placeholder"><p>Load this lecture from YouTube when you’re ready.</p><button class="btn" id="load-video">Load video</button></div>` : ''}<p class="lesson-prose">${esc(lesson.body)}</p>${lesson.code ? `<pre><code>${esc(lesson.code)}</code></pre>` : ''}${lesson.resources?.length ? `<ul>${lesson.resources.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a></li>`).join('')}</ul>` : ''}${lesson.kind === 'design' ? `<h2>Your reasoning</h2><label for="design-response">State assumptions, work through examples, and explain tradeoffs.</label><textarea id="design-response" class="design-response" rows="12" maxlength="12000" placeholder="Requirements, assumptions, proposed approach, counterexamples, and tradeoffs…">${esc(store.get(responseKey,''))}</textarea><p class="muted" id="response-status" aria-live="polite">Your draft saves with your progress as you type. Saving does not call a model; review remains self-assessed.</p><h2>Self-review rubric</h2><ul class="design-rubric">${lesson.rubric.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}<button class="btn primary" id="complete-lesson">${lessonDone(course,lesson,store) ? 'Mark incomplete' : lesson.kind === 'design' ? 'Mark reviewed' : 'Mark complete'}</button><p class="muted">${lesson.kind === 'design' ? 'Completion records your self-review, not a correctness score. Compare your response against each rubric item before marking reviewed.' : lesson.kind === 'video' ? 'Watching a video does not automatically mark this lesson complete.' : 'Mark this reading complete when you’re ready to move on.'}</p></article>`;
    body.querySelector('#design-response')?.addEventListener('input', event => {
      store.set(responseKey,event.target.value);
      body.querySelector('#response-status').textContent = 'Draft updated in your progress. Review it against the rubric below.';
    });
    body.querySelector('#load-video')?.addEventListener('click', () => {
      const src = youtubeEmbed(lesson.video);
      body.querySelector('.video-placeholder').innerHTML = `<iframe class="lecture-video" src="${esc(src)}" title="${esc(lesson.title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    });
    body.querySelector('#complete-lesson').addEventListener('click', () => {
      store.set(`lesson:${course.id}:${lesson.id}`, !lessonDone(course,lesson,store));
      renderCourse(view,courseId,lessonId,all,renderProblem);
    });
  }
  const preparation = lesson.kind === 'exercise' ? lessons.slice(0,idx).reverse().find(l=>l.kind==='reading') : null;
  setTutorContext({
    key: `lesson:${course.id}:${lesson.id}`, title: lesson.title || all.find(p=>p.slug===lesson.problem)?.title || course.title,
    snapshot: () => {
      const attempt = workspace?.tutorSnapshot?.() || {};
      const cpu = lesson.kind === 'cpu-lab' ? view.querySelector('#cpu-lab-frame')?.contentDocument : null;
      return {
        ...attempt, course: course.title, title: lesson.title || attempt.title || course.title,
        kind: lesson.kind, format: lesson.kind === 'cpu-lab' ? 'Assembly: WepSIM 32-bit EP, MIPS-like teaching firmware' : attempt.format, body: [lesson.body || (preparation ? `Preparation: ${preparation.title}\n${preparation.body}` : ''), ...(lesson.rubric || [])].filter(Boolean).join('\n\n'), example: lesson.code || '', resources: lesson.resources || [],
        draft: lesson.kind === 'design' ? body.querySelector('#design-response').value : lesson.kind === 'cpu-lab' ? cpu?.querySelector('#source')?.value || '' : attempt.draft,
        exercise: lesson.kind === 'cpu-lab' ? cpu?.querySelector('#goal')?.textContent || '' : attempt.exercise,
        feedback: lesson.kind === 'cpu-lab' ? [cpu?.querySelector('#status')?.textContent, cpu?.querySelector('#grade')?.textContent, cpu?.querySelector('#counters')?.textContent, cpu?.querySelector('#registers')?.innerText].filter(Boolean).join('\n') : attempt.feedback,
      };
    },
  });
  view.querySelector('[data-tutor-open]').onclick=()=>openTutor();
  return true;
}
export function renderPractice(view, all, setId) {
  const set = SETS.find(s => s.id === setId);
  if (setId && !set) return false;
  const pool = set ? set.problems.map(id => all.find(p => p.slug === id)) : all;
  view.innerHTML = `<div class="list-page learning-page"><h1>${esc(set?.title || 'Practice')}</h1><p>Choose an exercise. Submissions also count toward any course that includes it.</p><div class="practice-filters"><label>Search<input id="practice-search" type="search" placeholder="Title or concept"></label><label>Topic<select id="practice-topic"><option value="">All topics</option>${TOPICS.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join('')}</select></label><label>Difficulty<select id="practice-difficulty"><option value="">All difficulties</option>${['Easy','Medium','Hard'].map(d => `<option>${d}</option>`).join('')}</select></label><label>Type<select id="practice-type"><option value="">All types</option><option>Build</option><option>Debug</option></select></label><label>Status<select id="practice-status"><option value="">All exercises</option><option value="unsolved">Unsolved</option><option value="solved">Solved</option></select></label></div><p class="practice-count" aria-live="polite"></p><div class="problem-table"><table class="problems"><thead><tr><th>Status</th><th>Exercise</th><th>Topic</th><th>Type</th><th>Difficulty</th></tr></thead><tbody></tbody></table></div></div>`;
  const draw = () => {
    const value = id => view.querySelector(`#practice-${id}`).value;
    const solved = new Set(store.get('solved',[]));
    const type = p => p.category === 'Debug' ? 'Debug' : 'Build';
    const rows = pool.filter(p => (!value('topic') || problemMeta(p.slug).topic === value('topic')) && (!value('difficulty') || p.difficulty === value('difficulty')) && (!value('type') || type(p) === value('type')) && (!value('status') || solved.has(p.slug) === (value('status') === 'solved')) && `${p.title} ${p.concepts.join(' ')}`.toLowerCase().includes(value('search').toLowerCase()));
    view.querySelector('.practice-count').textContent = `${rows.length} exercises`;
    view.querySelector('tbody').innerHTML = rows.map(p => `<tr><td>${solved.has(p.slug) ? '✓ Solved' : 'Unsolved'}</td><td><a href="#/p/${p.slug}">${esc(p.title)}</a></td><td>${esc(TOPICS.find(t => t.id === problemMeta(p.slug).topic)?.title)}</td><td>${type(p)}</td><td>${esc(p.difficulty)}</td></tr>`).join('') || '<tr><td colspan="5">No exercises match. Try another search or filter.</td></tr>';
  };
  view.querySelector('.practice-filters').addEventListener('input',draw);
  draw();
  return true;
}
