#!/usr/bin/env python3
"""Activate an already-built local image, preserving config and rolling back on failure."""
import os
from pathlib import Path
import re
import subprocess
import sys
import time
import urllib.request

assert os.geteuid() == 0
assert os.uname().nodename.split('.')[0] == 'dojo'
os.chdir('/')
release = sys.argv[1]
assert re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9.-]*', release)
runtime = ['runuser', '-u', 'dojo', '--', 'env', 'XDG_RUNTIME_DIR=/run/user/1001']
def run(*args):
    return subprocess.run(runtime + list(args), check=True, capture_output=True, text=True)

image = run('podman', 'image', 'inspect', f'localhost/dojo:{release}', '--format', '{{.Id}}').stdout.strip()
assert re.fullmatch(r'(sha256:)?[0-9a-f]{64}', image)
# Prepare the UID mapping while the old service is still available. The first
# start of a new image can spend minutes copying/chowning layers on this host.
run('podman', 'run', '--rm', '--network=none', '--pull=never',
    '--userns=keep-id:uid=1000,gid=1000', '--read-only', '--cap-drop=all',
    '--security-opt=no-new-privileges', '--entrypoint=/bin/true', image)
current = Path('/opt/dojo/current')
previous = current.resolve(strict=True)
target = Path('/opt/dojo/releases') / release
target.mkdir(mode=0o755)  # Refuse to overwrite an existing release.
# Preserve secret references without exposing configuration or secret values.
config = (previous / 'dojo.container').read_text()
config, count = re.subn(r'^Image=.*$', f'Image={image}', config, flags=re.M)
assert count == 1
(target / 'dojo.container').write_text(config)

def switch(path):
    temporary = Path('/opt/dojo/current.next')
    temporary.symlink_to(path)
    temporary.replace(current)
    run('systemctl', '--user', 'daemon-reload')
    run('systemctl', '--user', 'restart', 'dojo')

try:
    switch(target)
    for attempt in range(30):
        try:
            with urllib.request.urlopen('http://127.0.0.1:8080/api/health', timeout=2) as response:
                assert response.status == 200
            break
        except (OSError, AssertionError):
            if attempt == 29:
                raise
            time.sleep(1)
except Exception:
    switch(previous)
    raise SystemExit('Activation failed; previous release restored. Inspect service status locally.') from None
print(f'Activated {release}; health passed; rollback release: {previous.name}')
