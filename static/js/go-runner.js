// No submitted Go runs on the server or reaches a third-party execution service.
let runtime, active = false;
async function loadRuntime() {
  if (!runtime) runtime = Promise.all(['wasm_exec.js', 'runner.wasm'].map(async name => {
    const response = await fetch(`vendor/go-runner/${name}`, {signal:AbortSignal.timeout(30000)});
    if (!response.ok) throw new Error('Could not load the Go practice runtime.');
    return name.endsWith('.js') ? response.text() : response.arrayBuffer();
  })).catch(error => { runtime = null; throw error; });
  return runtime;
}
export async function executeGo(problem, source, mode, onStatus = () => {}) {
  if (active) return {ok:false,error:'A Go exercise is already running.'};
  if (source.length > 50000) return {ok:false,error:'Keep the exercise under 50 KB.'};
  active = true;
  let frame, timer, listener;
  try {
    onStatus('Loading Go practice runtime');
    const [support, wasm] = await loadRuntime();
    const payload = {source,tests:mode === 'run' ? problem.tests.slice(0,1) : problem.tests};
    return await new Promise(resolve => {
      const workerCode = support + `\nself.onmessage = async ({data}) => {
        try {
          self.dojoPayload = JSON.stringify(data.payload);
          const go = new Go();
          const {instance} = await WebAssembly.instantiate(data.wasm, go.importObject);
          await go.run(instance);
        } catch(error) { self.postMessage({error:String(error.message || error).slice(0,1500)}); }
      };`;
      const bootstrap = `const worker = new Worker(URL.createObjectURL(new Blob([${JSON.stringify(workerCode)}], {type:'text/javascript'})));
        worker.onmessage = event => parent.postMessage({channel:'dojo-go',...event.data},'*');
        worker.onerror = event => parent.postMessage({channel:'dojo-go',error:String(event.message || 'Go runtime failed').slice(0,1500)},'*');
        addEventListener('message',event=>{if(event.source===parent && event.data.channel==='dojo-go-start')worker.postMessage(event.data);});
        parent.postMessage({channel:'dojo-go',ready:true},'*');`;
      frame=document.createElement('iframe'); frame.hidden=true; frame.title='Isolated Go practice runner';
      frame.setAttribute('sandbox','allow-scripts');
      frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'"><script>${bootstrap.replace(/<\/script/gi,'<\\/script')}<\/script>`;
      listener=event=>{
        if(event.source!==frame.contentWindow || event.data?.channel!=='dojo-go')return;
        if(event.data.ready){ onStatus('Running Go behavior checks'); frame.contentWindow.postMessage({channel:'dojo-go-start',wasm,payload},'*'); }
        else if(event.data.resultJSON){try {resolve({ok:true,out:JSON.parse(event.data.resultJSON)});}catch{resolve({ok:false,error:'Invalid Go result'});}}
        else if(event.data.error)resolve({ok:false,error:event.data.error});
      };
      window.addEventListener('message',listener);
      timer=setTimeout(()=>resolve({ok:false,error:'Time Limit Exceeded: check for blocked channels, deadlocks, or loops.'}),12000);
      document.body.append(frame);
    });
  } catch(error){return {ok:false,error:error.message};}
  finally {clearTimeout(timer);if(listener)window.removeEventListener('message',listener);frame?.remove();active=false;}
}
