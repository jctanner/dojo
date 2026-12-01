#!/bin/bash
set -euo pipefail
test "$(hostname -s)" = dojo
test "$(id -u)" = 0
test "$(id -u dojo)" = 1001
if test -e /root/dojo-relay-token; then
    echo 'Live credentials exist; use an upgrade plan preserving the secret configuration.' >&2
    exit 1
fi
source_dir=${1:?Usage: install-runtime.sh CONFIG_DIRECTORY}
cd /
runtime() { runuser -u dojo -- env XDG_RUNTIME_DIR=/run/user/1001 "$@"; }
image=$(runtime podman image inspect localhost/dojo:68a0ae5-claude2.1.333 --format '{{.Id}}')
[[ "$image" =~ ^[0-9a-f]{64}$|^sha256:[0-9a-f]{64}$ ]]
install -m 0644 "$source_dir/egress.nft" /etc/dojo/egress.nft
nft -c -f /etc/dojo/egress.nft
install -m 0644 "$source_dir/dojo-egress.service" /etc/systemd/system/dojo-egress.service
install -d /etc/systemd/system/user@1001.service.d
cat > /etc/systemd/system/user@1001.service.d/dojo-egress.conf <<'EOF'
[Unit]
Requires=dojo-egress.service
After=dojo-egress.service
EOF
systemctl daemon-reload
systemctl enable --now dojo-egress.service
install -d -m 0755 /opt/dojo/releases/68a0ae5-claude2.1.333
sed "s/@IMAGE_ID@/$image/" "$source_dir/dojo.container" > /opt/dojo/releases/68a0ae5-claude2.1.333/dojo.container
install -m 0755 "$source_dir/bootstrap-admin.py" /usr/local/sbin/dojo-bootstrap-admin
/usr/local/sbin/dojo-bootstrap-admin "$image"
install -d -o dojo -g dojo /var/lib/dojo/.config/containers/systemd
ln -sfn /opt/dojo/releases/68a0ae5-claude2.1.333 /opt/dojo/current
ln -sfn /opt/dojo/current/dojo.container /var/lib/dojo/.config/containers/systemd/dojo.container
runtime systemctl --user daemon-reload
runtime systemctl --user start dojo.service
tailscale serve --bg --yes --https=443 http://127.0.0.1:8080
