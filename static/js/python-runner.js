// Submitted Python runs only in a fresh worker in an opaque-origin sandbox.
// The sandbox CSP permits the pinned runtime CDN, never Dojo's authenticated APIs.
export const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let active = false;
export async function executePython(problem, source, mode, onStatus = () => {}) {
  if (active) return { ok: false, error: 'A Python exercise is already running.' };
  active = true;
  let frame, timer, listener;
  try {
    const response = await fetch('js/python-harness.py');
    if (!response.ok) throw new Error('Could not load the Python test harness.');
    const harness = await response.text();
    const payload = { format: problem.format || 'python-asyncio', source, checker: problem.pythonCheck, tests: mode === 'run' ? problem.tests.slice(0, 1) : problem.tests };
    return await new Promise(resolve => {
      let finished = false;
      const finish = result => { if (!finished) { finished = true; resolve(result); } };
      const arm = (ms, error) => { clearTimeout(timer); timer = setTimeout(() => finish({ ok: false, error }), ms); };
      const workerCode = `
        importScripts('${PYODIDE_URL}pyodide.js');
        const send = self.postMessage.bind(self);
        self.onmessage = async ({ data }) => {
          try {
            const py = await loadPyodide({ indexURL: '${PYODIDE_URL}', stdout: () => {}, stderr: () => {} });
            send({ phase: 'running' });
            py.globals.set('dojo_payload_json', JSON.stringify(data.payload));
            const result = await py.runPythonAsync(data.harness + '\\nawait dojo_grade_json(dojo_payload_json)');
            send({ result: JSON.parse(result) });
          } catch (error) { send({ error: String(error.message || error).slice(0, 1500) }); }
        };`;
      const bootstrap = `
        const worker = new Worker(URL.createObjectURL(new Blob([${JSON.stringify(workerCode)}], {type:'text/javascript'})));
        worker.onmessage = event => parent.postMessage({ channel:'dojo-python', ...event.data }, '*');
        worker.onerror = event => parent.postMessage({channel:'dojo-python', error:'Python runtime could not start: ' + String(event.message || 'Check your connection to the runtime CDN.').slice(0, 1000)}, '*');
        addEventListener('message', event => { if(event.source === parent && event.data.channel === 'dojo-python-start') worker.postMessage(event.data); });
        parent.postMessage({channel:'dojo-python', phase:'ready'}, '*');`;
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.title = 'Isolated Python exercise runner';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('referrerpolicy', 'no-referrer');
      frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: ${PYODIDE_URL}; worker-src blob:; connect-src ${PYODIDE_URL}; style-src 'none'; base-uri 'none'; form-action 'none'"><script>${bootstrap.replace(/<\/script/gi, '<\\/script')}<\/script>`;
      listener = event => {
        if (event.source !== frame.contentWindow || event.data?.channel !== 'dojo-python') return;
        const data = event.data;
        if (data.phase === 'ready') {
          onStatus('Loading Python runtime (first run may take a moment)');
          frame.contentWindow.postMessage({ channel: 'dojo-python-start', payload, harness }, '*');
        } else if (data.phase === 'running') {
          onStatus('Running asyncio tests');
          arm(12000, 'Time Limit Exceeded: Python did not finish. Check for a blocking loop, deadlock, or swallowed cancellation.');
        } else if (data.result) finish({ ok: true, out: data.result });
        else if (data.error) finish({ ok: false, error: data.error });
      };
      window.addEventListener('message', listener);
      arm(90000, 'Python runtime could not load in time. Check your connection and try again.');
      document.body.append(frame);
    });
  } catch (error) { return { ok: false, error: error.message }; }
  finally {
    clearTimeout(timer);
    if (listener) window.removeEventListener('message', listener);
    frame?.remove(); // Discards the iframe's worker and all submitted Python state.
    active = false;
  }
}
