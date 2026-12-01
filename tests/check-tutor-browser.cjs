// Uses a static preview at 8093, mocked session APIs and a fake PTY WebSocket.
const {chromium}=require(process.env.DOJO_PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');fs.mkdirSync('.state/tutor-tests',{recursive:true});
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1600,height:1000}}), errors=[],files=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  window.tutorInputs=[];
  class FakeSocket {
   static OPEN=1;static CONNECTING=0;static CLOSED=3;
   constructor(){this.readyState=0;setTimeout(()=>{this.readyState=1;this.onopen?.();this.onmessage?.({data:new TextEncoder().encode('Claude ready\r\n').buffer});},50);}
   send(value){const message=JSON.parse(value);if(message.type==='input'){window.tutorInputs.push(message.data);if(message.data==='\r')this.onmessage?.({data:new TextEncoder().encode('\r\nTutor: Let us work through a small example.\r\n').buffer});}}
   close(){this.readyState=3;this.onclose?.();}
  }window.WebSocket=FakeSocket;
 });
 const session={session_id:'test-tutor',model:'claude-haiku-5-5',alive:true,pid:1};
 let available=true,failSave=false;
 await page.route('**/api/live',route=>route.fulfill({json:{available,reason:available?null:'Temporarily unavailable',models:['claude-haiku-5-5'],default_model:'claude-haiku-5-5',active:available?session:null}}));
 await page.route('**/api/sessions',route=>route.fulfill({json:session}));
 await page.route('**/api/workspace/scripts/*',route=>{if(failSave)return route.fulfill({status:503,json:{detail:'Temporary workspace failure'}});const data=route.request().postDataJSON();files.push(data.source);return route.fulfill({json:{path:'/workspace/scripts/'+route.request().url().split('/').pop()+'.workflow.js'}});});
 const base='http://127.0.0.1:8093/';
 await page.goto(base+'#/courses/discrete-math/logic-reading');
 await page.locator('[data-tutor-open]').click();await page.waitForTimeout(250);assert(await page.locator('.tutor-question').evaluate(el=>el===document.activeElement),'Reattaching must preserve composer focus');await page.locator('.tutor-question').fill('Why is the converse different?');
 assert.equal(files.length,0,'Opening help must not send a question');
 await page.locator('.tutor-question').press('Control+Enter');await page.locator('.tutor-send-status').filter({hasText:'Sent about'}).waitFor();
 let context=JSON.parse(files.at(-1).split('export default ')[1].slice(0,-2));assert.equal(context.kind,'reading');assert.match(context.lesson,/implication|implies|true/i);assert.equal(context.question,'Why is the converse different?');
 assert((await page.evaluate(()=>window.tutorInputs)).some(s=>s.includes('patient tutor')));assert(await page.locator('.tutor-terminal .xterm').count());
 await page.screenshot({path:'.state/tutor-tests/reading-desktop.png',fullPage:true});
 await page.locator('.tutor-question').fill('Keep this reading question');
 // Resolve the exercise slug from the course, rather than guessing a route.
 const target=await page.evaluate(async()=>{const {COURSES,lessonsOf}=await import('/curriculum/index.js');return lessonsOf(COURSES.find(c=>c.id==='discrete-math')).find(l=>l.kind==='exercise').problem;});
 await page.goto(base+'#/p/'+target);await page.locator('[data-act="ask"]').waitFor();assert(await page.locator('[data-act="ask"]').isVisible());
 await page.locator('[data-act="ask"]').click();assert.equal(await page.locator('[data-act="ask"]').getAttribute('aria-expanded'),'true');
 await page.evaluate(()=>{const cm=document.querySelector('.CodeMirror')?.CodeMirror;if(cm)cm.setValue('def solve(data):\n    return False\n');else{const el=document.querySelector('.editor-wrap textarea');el.value='def solve(data):\n    return False\n';el.dispatchEvent(new Event('input',{bubbles:true}));}});
 await page.locator('.tutor-question').fill('What is wrong with my attempt?');await page.locator('.tutor-question').press('Control+Enter');await page.locator('.tutor-send-status').filter({hasText:'Sent about'}).waitFor();
 context=JSON.parse(files.at(-1).split('export default ')[1].slice(0,-2));assert.equal(context.kind,'exercise');assert.match(context.currentDraft,/return False/);assert.equal(context.format,'python');assert.equal(context.latestFeedback,'','Tutor shortcut must not trigger exercise Run');assert(context.exercise.length>50);assert(!context.lesson.includes('converse different'));
 // All practice formats expose help; real workflow execution remains separate.
 const practiceTargets=await page.evaluate(async()=>{const {COURSES,lessonsOf}=await import('/curriculum/index.js');return ['go-basics-markov','python-asyncio-agents','markov-language','reliable-workflows','javascript-for-python'].map(id=>lessonsOf(COURSES.find(c=>c.id===id)).find(l=>l.kind==='exercise').problem);});
 for(const slug of practiceTargets){
  await page.goto(base+'#/p/'+slug);await page.locator('[data-act="ask"]').waitFor();assert(await page.locator('[data-act="ask"]').isVisible(),slug);
 }
 await page.goto(base+'#/courses/javascript-for-python/'+practiceTargets.at(-1));await page.locator('[data-tutor-open]').click();
 await page.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setValue('throw new Error("tutor-feedback-probe");'));
 await page.locator('[data-act="run"]').click();await page.locator('.verdict').waitFor();
 await page.locator('.tutor-question').fill('Explain the error in my code');await page.locator('.tutor-send').click();await page.locator('.tutor-send-status').filter({hasText:'Sent about'}).waitFor();
 context=JSON.parse(files.at(-1).split('export default ')[1].slice(0,-2));assert.match(context.latestFeedback,/tutor-feedback-probe/);assert.equal(context.course,'JavaScript for Python Developers');
 await page.goto(base+'#/courses/discrete-math/logic-reading');await page.locator('[data-tutor-open]').click();assert.equal(await page.locator('.tutor-question').inputValue(),'Keep this reading question');
 failSave=true;await page.locator('.tutor-send').click();await page.locator('.tutor-send-status').filter({hasText:'Could not send'}).waitFor();assert.equal(await page.locator('.tutor-question').inputValue(),'Keep this reading question');failSave=false;
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.state/tutor-tests/reading-mobile.png',fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.getByRole('button',{name:'Close Ask Claude'}).click();assert(await page.locator('#lesson-tutor').isHidden());
 await page.goto(base+'#/courses/assembly-hardware/arithmetic');await page.frameLocator('#cpu-lab-frame').locator('#status').filter({hasText:'Assembled'}).waitFor();await page.locator('[data-tutor-open]').click();await page.locator('.tutor-question').fill('What does MAR do?');await page.locator('.tutor-send').click();await page.locator('.tutor-send-status').filter({hasText:'Sent about'}).waitFor();context=JSON.parse(files.at(-1).split('export default ')[1].slice(0,-2));assert.equal(context.kind,'cpu-lab');assert.match(context.currentDraft,/addi/);assert.match(context.format,/MIPS-like/);
 await page.goto(base+'#/courses');assert(await page.locator('.tutor-send').isDisabled());
 available=false;await page.goto(base+'#/courses/discrete-math/logic-reading');await page.reload();await page.locator('[data-tutor-open]').click();await page.locator('.live-off').filter({hasText:'Temporarily unavailable'}).waitFor();await page.locator('.tutor-question').fill('Retain this question while unavailable');await page.locator('.tutor-send').click();await page.locator('.tutor-send-status').filter({hasText:'Could not send'}).waitFor();assert.equal(await page.locator('.tutor-question').inputValue(),'Retain this question while unavailable');
 assert.deepEqual(errors,[]);console.log('Tutor browser: reading context, current exercise code, CPU lab, route changes, draft preservation, retry, visibility, desktop/mobile, and fake PTY transport passed');
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exit(1)});
