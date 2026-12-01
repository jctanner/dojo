#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=${1:?Usage: create-vm.sh DIRECTORY_WITH_DEBIAN_IMAGE_AND_SHA512SUMS}
disk=/var/lib/libvirt/images/dojo.qcow2
seed=/var/lib/libvirt/images/dojo-seed.iso
domains=$(sudo -n virsh -c qemu:///system list --all --name)
if printf '%s\n' "$domains" | rg -qx dojo; then
    echo 'dojo already exists; refusing to overwrite' >&2
    exit 1
fi
sudo -n test ! -e "$disk"
sudo -n test ! -e "$seed"
python3 - "$base" <<'PY'
import hashlib, sys
from pathlib import Path
base = Path(sys.argv[1])
image = base / 'debian-13-generic-amd64.qcow2'
expected = next(line.split()[0] for line in (base/'SHA512SUMS').read_text().splitlines() if line.split()[-1] == image.name)
with image.open('rb') as stream:
    assert hashlib.file_digest(stream, 'sha512').hexdigest() == expected, 'Image checksum mismatch'
PY
python3 deploy/dojo/prepare-seed.py
xorriso -as mkisofs -output .state/cc-133/dojo-seed.iso -volid cidata -joliet -rock .state/cc-133/seed
sudo -n qemu-img convert -f qcow2 -O qcow2 "$base/debian-13-generic-amd64.qcow2" "$disk"
sudo -n qemu-img resize "$disk" 20G
sudo -n install -m 0644 .state/cc-133/dojo-seed.iso "$seed"
sudo -n restorecon "$disk" "$seed"
sudo -n virt-install --connect qemu:///system --name dojo --memory 2048 --vcpus 1 \
    --osinfo debian13 --import --disk "path=$disk,format=qcow2,bus=virtio" \
    --disk "path=$seed,device=cdrom" --network bridge=br0,model=virtio --graphics none \
    --channel unix,target_type=virtio,name=org.qemu.guest_agent.0 --autostart --noautoconsole
