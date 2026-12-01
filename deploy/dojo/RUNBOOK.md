# dojo on m720q (CC-133)

## Inventory

- Libvirt domain: `dojo`, UUID `8c4868f1-e344-4070-bbdc-198fa72cbb8b`.
- Debian 13, 1 vCPU, 2 GiB RAM, 20 GiB disk; autostart enabled.
- Bridge `br0`, static LAN `192.168.1.22/24`, gateway/DNS `192.168.1.1`.
- Address approved by jtanner; three duplicate-address ARP probes received no replies.
- Disk `/var/lib/libvirt/images/dojo.qcow2`; seed `/var/lib/libvirt/images/dojo-seed.iso`.
- Planned tailnet name `dojo.tailcb82af.ts.net`; planned HTTPS URL `https://dojo.tailcb82af.ts.net`.
- Dojo source pinned to `68a0ae543e7f233a6a12715074faa4337304b152`.
- No application image deployed yet. CLI version and image digest remain to be pinned.

## Provisioning

`create-vm.sh DIRECTORY_WITH_DEBIAN_IMAGE_AND_SHA512SUMS` refuses an existing
domain or disk. It verifies the Debian image checksum, generates nonsecret
cloud-init inputs, and creates the guest. Initial provisioning reused the
Debian cloud image and official checksum manifest already downloaded for
CC-127, without modifying them or the relay VM.

The guest installs rootless Podman, qemu-guest-agent, Tailscale and a dedicated
`dojo` user with lingering. Persistent application data belongs in
`/var/lib/dojo/data`. `dojo-private.service` loads its own nftables table;
it does not flush other tables. App port 8080 is refused outside loopback;
HTTPS is refused outside loopback/Tailscale. SSH is limited to LAN/Tailscale.
Container egress restriction is still to be implemented before application startup.

Dojo's AGENTS.md directs Breadboard deployment, but those targets import images
into K3s and manipulate Kubernetes resources/relay credentials. CC-133 explicitly
requires an independent rootless Podman VM with human-managed relay setup, so
those deployment targets must not run here. Breadboard was inspected at commit
`1ec15cee5f3e3d44fc0a2e3a7906538dd2a87d09` for reference.

## Human checkpoints

After verifying the guest SSH host key through the local libvirt guest agent,
the operator can join the tailnet in their own terminal:

```sh
ssh -t -o StrictHostKeyChecking=yes -o UserKnownHostsFile=/home/jtanner/workspace/jctanner.personal/dojo/.state/cc-133/known_hosts jtanner@192.168.1.22
sudo tailscale up --hostname=dojo
```

Never blindly accept a changed SSH host key. Do not put credentials or login
links in this runbook. Stop for jtanner before accessing any relay admin key,
Anthropic upstream credential, or dojo project token. Relay-side configuration
belongs to jtanner/CC-123/CC-127; do not change the relay VM.

The planned Claude endpoint is `https://model-relay-ops.tailcb82af.ts.net`,
with a dedicated relay project token granting `claude-haiku-5-5`. Proposed
limits: two dojo sessions and a $5/day relay project cap if supported. Verify
available relay controls with the operator before enabling live access.

Generate the dojo admin password locally with a root-only 0400 master;
the operator retrieves it privately. Remove the bootstrap password from the
runtime environment after initial account creation so Claude subprocesses do
not inherit it. Never print tokens, password hashes, or application signing keys.

## Scope and verification

- No existing VM, bridge, host firewall, or other service changed.
- No backup system or recovery copy is included in this initial plan.
- Provisioning shell/Python syntax and dojo `npm test` passed.
- Cloud-init completed successfully; guest firewall and tailscaled are active.
- SSH host key retrieved through libvirt guest-exec and pinned in ignored
  `.state/cc-133/known_hosts`; strict SSH connection succeeded. ED25519 fingerprint:
  `SHA256:oZ/TxVUuRJf63MgvhlHWG3VVIMxf022prwO2qyPMghY`.
- Guest filesystem has approximately 18 GiB available. Tailscale is logged out.
- Pending: Tailscale enrollment, pinned container deployment, credential setup,
  health/login/static lesson/live Claude checks, and guest reboot test.
- No host reboot: it would disrupt other services.
- CC Memory is unavailable here. Coordinator handoff must create a VM record
  with `hosted_on` m720q and a relationship to model-relay after validation.
- Commit locally; push only with explicit OK.
