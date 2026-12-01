// Optional real-engine browser checks. Serve static/ on 127.0.0.1:8093 first.
const {chromium}=require(process.env.DOJO_PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
require('node:fs').mkdirSync('.state/assembly-tests',{recursive:true});
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const origin='http://127.0.0.1:8093/';
 for(const lab of ['arithmetic','memory','branch']){
  await page.goto(origin+'#/courses/assembly-hardware/'+lab);const frame=page.frameLocator('#cpu-lab-frame');
  await frame.locator('#status').filter({hasText:'Assembled'}).waitFor();
  await frame.locator('#check').click();assert(!(await frame.locator('#grade').innerText()).startsWith('Accepted'));
  const run=async()=>{for(let i=0;i<80;i++){if(await frame.locator('#instruction').isDisabled())break;await frame.locator('#instruction').click();}};
  await run();await frame.locator('#check').click();assert(!(await frame.locator('#grade').innerText()).startsWith('Accepted'),lab+' starter passed');
  await frame.getByText('Reference solution',{exact:true}).click();await frame.locator('#use-solution').click();
  await run();await frame.locator('#check').click();assert.match(await frame.locator('#grade').innerText(),/^Accepted/);
  await page.getByText('Accepted · lesson complete.',{exact:false}).waitFor();
  await page.reload();await page.getByText('Previously accepted',{exact:false}).waitFor();await page.frameLocator('#cpu-lab-frame').locator('#status').filter({hasText:'Assembled'}).waitFor();
  console.log('Reference accepted, starter rejected, progress and draft reload:',lab);
 }
 await page.goto(origin+'#/courses/assembly-hardware/arithmetic');let frame=page.frameLocator('#cpu-lab-frame');await frame.locator('#status').filter({hasText:'Assembled'}).waitFor();
 await frame.locator('#cycle').click();assert.match(await frame.locator('#signals').innerText(),/Read memory/);
 const active=await frame.locator('#svg_p').evaluate(o=>{const doc=o.contentDocument;return [...doc.querySelectorAll('[style]')].filter(e=>/rgb\(0, 102, 255\)|#0066ff/i.test(e.style.stroke)).length;});assert(active>0,'No actual datapath wires highlighted');
 await page.screenshot({path:'.state/assembly-tests/desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:900});await page.waitForTimeout(350);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert(await page.locator('.lesson-content').evaluate(el=>getComputedStyle(el).overflowY==='visible'));
 assert(await frame.locator('body').evaluate(()=>document.documentElement.scrollHeight<=innerHeight+4),'Iframe must fit its content');
 assert(await frame.locator('body').evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:'.state/assembly-tests/mobile.png',fullPage:true});
 console.log('Testing invalid assembly');await frame.locator('#source').fill('.text\nmain: badinstruction');await frame.locator('#assemble').click();assert(await frame.locator('#check').isDisabled());
 console.log('Testing directives');await frame.locator('#source').fill('.data\nx: .space 99999999\n.text\nmain: add $t0, $t0, $t0');await frame.locator('#assemble').click();assert.match(await frame.locator('#status').innerText(),/only .text/);
 console.log('Testing cycle limit');await frame.locator('#source').fill('.text\nmain: b main');await frame.locator('#assemble').click();
 await frame.locator('body').evaluate(()=>{document.querySelector('#svg_p').remove();document.querySelector('#svg_cu').remove();for(let i=0;i<800 && !document.querySelector('#instruction').disabled;i++)document.querySelector('#instruction').click();});assert.match(await frame.locator('#status').innerText(),/Cycle limit/);assert(await frame.locator('#check').isDisabled());
 assert.deepEqual(errors,[]);console.log('Signal rendering, mobile layout, compiler errors, restricted directives, and cycle budget passed');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
