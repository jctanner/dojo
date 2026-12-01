// Called by check-tutor-pty.py against an isolated local server with a fake tutor.
const {chromium}=require(process.env.DOJO_PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{const base=process.env.DOJO_TUTOR_TEST_URL;assert(/^http:\/\/127\.0\.0\.1:\d+\/$/.test(base));
const browser=await chromium.launch();try{const page=await browser.newPage();let output='';page.on('websocket',socket=>socket.on('framereceived',event=>{output+=Buffer.isBuffer(event.payload)?event.payload.toString():event.payload;}));
const login=await page.request.post(base+'api/login',{data:{username:'tutor-test',password:'test-only-password'},headers:{'X-Dojo':'1'}});assert(login.ok());
await page.goto(base+'#/courses/discrete-math/logic-reading');await page.locator('[data-tutor-open]').click();await page.locator('.tutor-question').fill('Explain why Q does not imply P.');await page.locator('.tutor-send').click();await page.locator('.tutor-send-status').filter({hasText:'Sent about'}).waitFor();
for(let i=0;i<100 && !output.includes('TRANSPORT VERIFIED');i++)await page.waitForTimeout(100);
assert.match(output,/TRANSPORT VERIFIED: Logic and counterexamples/);assert.match(output,/Explain why Q does not imply P/);
await page.getByRole('button',{name:'Stop',exact:true}).click();
console.log('Real local API + authenticated workspace file + PTY/WebSocket round trip passed (fake tutor, no model calls)');
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exit(1)});
