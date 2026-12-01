#!/usr/bin/env python3
"""Generate the initial admin locally; never emit the password or put it in argv."""
import os
from pathlib import Path
import secrets
import subprocess
import sys

assert os.geteuid() == 0
os.chdir('/')
password_path = Path('/root/dojo-admin-password')
if not password_path.exists():
    fd = os.open(password_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o400)
    with os.fdopen(fd, 'w') as stream:
        stream.write(secrets.token_urlsafe(32) + '\n')
code = (
    'import sys; from pathlib import Path; from dojo.accounts import Accounts; '
    'a=Accounts(Path("/home/node/dojo")); '
    'created=a.ensure_admin("admin",sys.stdin.read().strip()); '
    'print("Admin initialized" if created else "Existing admin preserved")'
)
subprocess.run([
    'runuser', '-u', 'dojo', '--', 'env', 'XDG_RUNTIME_DIR=/run/user/1001',
    'podman', 'run', '--rm', '-i', '--network=none', '--pull=never',
    '--userns=keep-id:uid=1000,gid=1000', '--read-only', '--cap-drop=all',
    '--security-opt=no-new-privileges',
    '-v', '/var/lib/dojo/data:/home/node/dojo:rw',
    '--entrypoint=python3', sys.argv[1], '-c', code,
], input=password_path.read_bytes(), check=True)
