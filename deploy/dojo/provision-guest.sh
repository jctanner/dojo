#!/bin/bash
set -euo pipefail
test "$(hostname -s)" = dojo
systemctl daemon-reload
systemctl enable --now dojo-private.service qemu-guest-agent
install -d -m 0755 /usr/share/keyrings
curl -fsSL https://pkgs.tailscale.com/stable/debian/trixie.noarmor.gpg -o /usr/share/keyrings/tailscale-archive-keyring.gpg
curl -fsSL https://pkgs.tailscale.com/stable/debian/trixie.tailscale-keyring.list -o /etc/apt/sources.list.d/tailscale.list
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y tailscale
systemctl enable --now tailscaled
id dojo >/dev/null 2>&1 || useradd --create-home --home-dir /var/lib/dojo --shell /bin/bash dojo
chmod 0700 /var/lib/dojo
install -d -o dojo -g dojo -m 0700 /var/lib/dojo/data
loginctl enable-linger dojo
touch /var/lib/dojo/provisioned
# Human Tailscale login and application/credential setup are separate stages.
