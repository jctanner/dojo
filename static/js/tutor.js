import { mountLive, saveScript, sendPrompt } from './live.js';
import { tutorContext, contextFile, tutorPrompt } from './tutor-context.js';
let context = null, panel = null, busy = false, lastFocus = null;
const drafts = new Map();
const $ = selector => panel.querySelector(selector);
function paint() {
  if (!panel) return;
  document.querySelectorAll('[data-tutor-open], [data-act="ask"]').forEach(b=>b.setAttribute('aria-expanded',String(!panel.hidden)));
  $('.tutor-context').textContent = context ? context.title : 'Open a lesson or exercise to ask about it.';
  $('.tutor-question').disabled = !context || busy;
  $('.tutor-send').disabled = !context || busy;
  $('.tutor-send').textContent = busy ? 'Sending…' : 'Send question';
  panel.querySelectorAll('[data-question]').forEach(b => { b.disabled = !context || busy; });
}
export function setTutorContext(next) {
  if (panel && context) drafts.set(context.key, $('.tutor-question').value);
  context = next;
  if (panel) {
    $('.tutor-question').value = context ? drafts.get(context.key) || '' : '';
    $('.tutor-send-status').textContent = '';
  }
  paint();
}
function closeTutor() {
  panel.hidden = true;document.body.classList.remove('tutor-open');
  document.querySelectorAll('[data-tutor-open], [data-act="ask"]').forEach(b => b.setAttribute('aria-expanded','false'));
  if (lastFocus?.isConnected) lastFocus.focus();
}
function build() {
  panel = document.createElement('aside');panel.id='lesson-tutor';panel.className='lesson-tutor';panel.hidden=true;panel.setAttribute('aria-label','Ask Claude');
  panel.innerHTML=`<div class="tutor-heading"><h2>Ask Claude</h2><button class="btn tutor-close" aria-label="Close Ask Claude">Close</button></div><p class="tutor-context"></p><p class="tutor-note">Ask in your own words. Claude receives this lesson and your current draft. Your conversation continues as you move between lessons.</p><form class="tutor-form"><label for="tutor-question">What would you like help with?</label><textarea id="tutor-question" class="tutor-question" rows="3" maxlength="4000" placeholder="I’m stuck on… Can you explain it with an example?"></textarea><div class="tutor-suggestions"><button class="btn" type="button" data-question="Explain this in simpler terms, defining any unfamiliar words.">Explain simply</button><button class="btn" type="button" data-question="Walk me through a small concrete example, one step at a time.">Show an example</button><button class="btn" type="button" data-question="Look at my current attempt and give me one hint. Please do not give the full solution.">Give me a hint</button></div><button class="btn primary tutor-send" type="submit">Send question</button><p class="tutor-send-status" role="status" aria-live="polite"></p></form><div class="tutor-terminal live-host"></div>`;
  document.body.append(panel);
  $('.tutor-close').onclick=closeTutor;
  panel.addEventListener('keydown',event=>{if(event.key==='Escape' && !event.target.closest('.live-term')){event.preventDefault();closeTutor();}});
  panel.querySelectorAll('[data-question]').forEach(button=>button.onclick=()=>{$('.tutor-question').value=button.dataset.question;$('.tutor-question').focus();});
  $('.tutor-question').addEventListener('keydown',event=>{if((event.ctrlKey || event.metaKey) && event.key==='Enter'){event.preventDefault();event.stopPropagation();$('.tutor-form').requestSubmit();}});
  $('.tutor-form').onsubmit=async event=>{
    event.preventDefault();if(busy || !context)return;
    const target=context, question=$('.tutor-question').value;
    let data;
    try { data=contextFile(tutorContext(target.snapshot(),question)); }
    catch(error){$('.tutor-send-status').textContent=error.message;return;}
    busy=true;paint();$('.tutor-send-status').textContent='Sending your question with the current lesson…';
    try{
      await mountLive($('.tutor-terminal'));
      // Unique file per question prevents later questions overwriting context before Claude reads it.
      const name='tutor-'+crypto.randomUUID();
      const {path}=await saveScript(name,data);
      await sendPrompt(tutorPrompt(path));
      drafts.delete(target.key);
      if(context?.key===target.key)$('.tutor-question').value='';
      $('.tutor-send-status').textContent=`Sent about “${target.title}”. Claude’s reply appears below; you can ask follow-up questions here.`;
    }catch(error){$('.tutor-send-status').textContent=`Could not send about “${target.title}”: ${error.message} Your question is kept with that lesson; retry when ready.`;}
    finally{busy=false;paint();}
  };
}
export async function openTutor() {
  if(!panel)build();lastFocus=document.activeElement;panel.hidden=false;document.body.classList.add('tutor-open');
  document.querySelectorAll('[data-tutor-open], [data-act="ask"]').forEach(b=>b.setAttribute('aria-expanded','true'));
  paint();$('.tutor-question').focus();
  try{await mountLive($('.tutor-terminal'));}catch(error){$('.tutor-send-status').textContent=error.message;}
}
