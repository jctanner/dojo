"""Exercise the real API/file/PTY path without any model credentials or calls."""
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='dojo-tutor-test-') as temporary:
    test_root = Path(temporary)
    fake = test_root / 'fake_tutor.py'
    fake.write_text('''import json, re, sys
from pathlib import Path
print("Tutor test ready", flush=True)
for line in sys.stdin:
    match = re.search(r'data file at ("(?:[^"\\\\]|\\\\.)*") for', line)
    if not match:
        continue
    context_path = Path(json.loads(match[1]))
    text = context_path.read_text().split("export default ", 1)[1].removesuffix(";\\n")
    context = json.loads(text)
    assert context["kind"] == "reading"
    assert "Implication" in context["lesson"]
    print("TRANSPORT VERIFIED: " + context["title"] + " | " + context["question"], flush=True)
''')
    with socket.socket() as listener:
        listener.bind(('127.0.0.1', 0))
        port = listener.getsockname()[1]
    env = dict(os.environ)
    for name in ('ANTHROPIC_API_KEY', 'ANTHROPIC_BASE_URL'):
        env.pop(name, None)
    env.update(DOJO_HOST='127.0.0.1', DOJO_PORT=str(port), DOJO_STATE_DIR=str(test_root/'state'),
               DOJO_COMMAND_JSON=json.dumps([sys.executable, '-u', str(fake)]),
               DOJO_MODELS='test-model', DOJO_DEFAULT_MODEL='test-model',
               DOJO_ADMIN_USER='tutor-test', DOJO_ADMIN_PASSWORD='test-only-password')
    process = subprocess.Popen([sys.executable, '-m', 'dojo'], cwd=ROOT, env=env,
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        base = f'http://127.0.0.1:{port}/'
        for _ in range(100):
            try:
                with urllib.request.urlopen(base+'api/health',timeout=.5) as response:
                    assert response.status == 200
                break
            except OSError:
                if process.poll() is not None:
                    raise RuntimeError('Test server exited')
                time.sleep(.1)
        else:
            raise RuntimeError('Test server did not start')
        subprocess.run(['node','tests/check-tutor-pty.cjs'],cwd=ROOT,
                       env={**env,'DOJO_TUTOR_TEST_URL':base},check=True,timeout=90)
    finally:
        process.terminate()
        process.wait(timeout=10)
