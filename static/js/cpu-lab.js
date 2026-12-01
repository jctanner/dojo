import { store } from './account.js';
import { LABS } from '../labs/assembly/lessons.js';
let active = null;
window.addEventListener('message', event => {
  if (!active || !active.frame.isConnected || event.source !== active.frame.contentWindow || event.origin !== location.origin) return;
  const data = event.data;
  if (data?.type !== 'dojo-cpu' || data.lab !== active.lesson.lab) return;
  const key = `cpu-draft:${active.course.id}:${active.lesson.id}`;
  if (data.event === 'ready') {
    active.frame.contentWindow.postMessage({type:'dojo-cpu-init',lab:active.lesson.lab,source:store.get(key,LABS[active.lesson.lab].starter)},location.origin);
  } else if (data.event === 'height' && Number.isFinite(data.height) && data.height > 0) {
    active.frame.style.height = `${Math.min(12000, Math.max(500, data.height))}px`;
  } else if (data.event === 'draft' && typeof data.source === 'string' && data.source.length <= 8192) {
    store.set(key,data.source);
  } else if (data.event === 'accepted') {
    store.set(`lesson:${active.course.id}:${active.lesson.id}`,true);
    active.status.textContent = 'Accepted · lesson complete. Your result is saved with your course progress.';
    const link=active.view.querySelector(`.lesson-outline a[href="#/courses/${active.course.id}/${active.lesson.id}"] span`);
    if(link && !link.textContent.startsWith('✓ '))link.textContent='✓ '+link.textContent;
  }
});
export function mountCpuLab(body, course, lesson, view) {
  const status = document.createElement('p');status.className='muted';status.setAttribute('role','status');
  status.textContent=store.get(`lesson:${course.id}:${lesson.id}`,false)?'Previously accepted · lesson complete. You can continue experimenting.':'Complete this lab by running a correct program and choosing Check result.';
  const frame=document.createElement('iframe');frame.id='cpu-lab-frame';frame.className='cpu-lab-frame';frame.title=lesson.title;frame.src=`/labs/assembly/index.html#${lesson.lab}`;
  frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads');
  active={frame,status,course,lesson,view};
  body.append(status,frame);
}
