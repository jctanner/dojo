#!/usr/bin/env python3
"""Prepare nonsecret cloud-init inputs for the dedicated dojo VM."""
import json
from pathlib import Path

source = Path(__file__).resolve().parent
out = source.parents[1] / '.state/cc-133/seed'
out.mkdir(parents=True, exist_ok=True)
key = (Path.home() / '.ssh/id_ed25519.pub').read_text().strip()
assert key.startswith('ssh-ed25519 ')
files = []
for local, remote, mode in (
    ('provision-guest.sh', '/usr/local/sbin/provision-dojo', '0755'),
    ('private.nft', '/etc/dojo/private.nft', '0644'),
    ('dojo-private.service', '/etc/systemd/system/dojo-private.service', '0644'),
):
    files.append(dict(path=remote, permissions=mode, content=(source / local).read_text()))
config = dict(
    hostname='dojo', manage_etc_hosts=True, ssh_pwauth=False, disable_root=True,
    users=[dict(name='jtanner', groups=['sudo'], shell='/bin/bash', lock_passwd=True,
                sudo=['ALL=(ALL) NOPASSWD:ALL'], ssh_authorized_keys=[key])],
    package_update=True,
    packages=['qemu-guest-agent', 'podman', 'uidmap', 'slirp4netns', 'fuse-overlayfs',
              'dbus-user-session', 'nftables', 'curl', 'ca-certificates'],
    write_files=files, runcmd=[['/usr/local/sbin/provision-dojo']],
)
(out / 'user-data').write_text('#cloud-config\n' + json.dumps(config, indent=2) + '\n')
(out / 'meta-data').write_text(json.dumps({'instance-id': 'dojo-cc133-20261130', 'local-hostname': 'dojo'}))
(out / 'network-config').write_text(json.dumps({'version': 2, 'ethernets': {'primary': {
    'match': {'name': 'en*'}, 'dhcp4': False, 'dhcp6': False,
    'addresses': ['192.168.1.22/24'],
    'routes': [{'to': '0.0.0.0/0', 'via': '192.168.1.1'}],
    'nameservers': {'addresses': ['192.168.1.1']},
}}}, indent=2) + '\n')
print(out)
