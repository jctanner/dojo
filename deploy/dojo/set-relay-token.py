#!/usr/bin/env python3
"""Human-only credential entry. Never run from an agent transcript."""
import getpass
import os
from pathlib import Path
import subprocess

assert os.geteuid() == 0
os.chdir('/')
master = Path('/root/dojo-relay-token')
if master.exists():
    raise SystemExit('Token master exists; refusing to overwrite. Plan rotation separately.')
token = getpass.getpass('Paste the dojo relay project token (hidden): ').strip()
if not token or any(c.isspace() for c in token):
    raise SystemExit('Expected one nonempty token without whitespace.')
runtime = ['runuser', '-u', 'dojo', '--', 'env', 'XDG_RUNTIME_DIR=/run/user/1001']
result = subprocess.run(runtime + ['podman', 'secret', 'create', 'dojo-relay-token', '-'],
                        input=token.encode(), stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL)
if result.returncode:
    raise SystemExit('Could not create runtime secret; no service change made.')
fd = os.open(master, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o400)
with os.fdopen(fd, 'w') as stream:
    stream.write(token + '\n')
del token
unit = Path('/opt/dojo/current/dojo.container')
text = unit.read_text()
setting = 'Secret=dojo-relay-token,type=env,target=ANTHROPIC_API_KEY\n'
if setting not in text:
    unit.write_text(text.replace('[Container]\n', '[Container]\n' + setting, 1))
subprocess.run(runtime + ['systemctl', '--user', 'daemon-reload'], check=True)
subprocess.run(runtime + ['systemctl', '--user', 'restart', 'dojo'], check=True)
print('Relay token installed; dojo restarted. No token value was displayed.')
