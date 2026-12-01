# dojo on m720q (CC-133)

## Inventory

- Libvirt domain: `dojo`, UUID `8c4868f1-e344-4070-bbdc-198fa72cbb8b`.
- Debian 13, 1 vCPU, 2 GiB RAM, 20 GiB disk; autostart enabled.
- Bridge `br0`, static LAN `192.168.1.22/24`, gateway/DNS `192.168.1.1`.
- Address approved by jtanner; three duplicate-address ARP probes received no replies.
- Disk `/var/lib/libvirt/images/dojo.qcow2`; seed `/var/lib/libvirt/images/dojo-seed.iso`.
- Tailnet name `dojo.tailcb82af.ts.net`, address `100.64.253.117`.
- HTTPS URL `https://dojo.tailcb82af.ts.net`.
- Dojo source pinned to `68a0ae543e7f233a6a12715074faa4337304b152`.
- Claude CLI `2.1.333`; image tag `localhost/dojo:68a0ae5-claude2.1.333`.
- Image ID `22f6915199ad8f55d828fea29c6a2c51f07c63c9909503e2802668da7c8fdc55`.
- Manifest digest `sha256:83926bd87126f3925c6c941fb3854e78f9b9216815dfa20f33a742be0329597c`.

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
`dojo-egress.service` restricts UID 1001 outbound connections to relay HTTPS
(`100.106.108.111:443`) and established replies. The container pins the relay
hostname in `/etc/hosts`, so runtime DNS is unnecessary. Its slirp4netns network
disables host loopback access. The user manager requires the egress service at
boot. This is guest-only filtering; Tailscale and guest maintenance run outside
the restricted UID. Relay address changes require updating the hosts mapping
and firewall together.

The runtime uses an immutable local image ID, read-only root filesystem,
no capabilities, no privilege escalation, a 256 MiB temporary directory,
and only the persistent state bind mount. The service has a 1536 MiB memory
limit and 256-task limit. Claude sessions share this container and UID: only
trusted user accounts belong here.

## Build and runtime

The initial build copied `git archive 68a0ae543e7f233a6a12715074faa4337304b152`
into `/var/lib/dojo/build/68a0ae5`, then ran as `dojo`:

```sh
podman build --build-arg CLAUDE_CODE_VERSION=2.1.333 \
  -t localhost/dojo:68a0ae5-claude2.1.333 \
  -f /var/lib/dojo/build/68a0ae5/Containerfile /var/lib/dojo/build/68a0ae5
```

The Containerfile resolves a base tag and Python dependencies during build;
the resulting image is pinned, but rebuilding can produce a different digest.
Keep this image for rollback. Builds need broader network access than runtime;
for a future build, stop dojo first and explicitly manage the guest-only egress
restriction for the maintenance interval. Restore and verify the restriction
before restarting dojo. Never leave a live Claude container with build-time egress.

`install-runtime.sh` takes an absolute directory containing these deployment
files. It installs the firewall, initializes the admin offline, installs the
Quadlet and starts Serve. Admin initialization passes the generated password
over stdin to a one-shot networkless container; it never puts it in an argument,
environment variable, image, bind mount, or log. The application service receives
no bootstrap password. The current service has no relay token, so live sessions
are disabled until human credential setup.

Guest service commands:

```sh
sudo -iu dojo env XDG_RUNTIME_DIR=/run/user/1001 systemctl --user status dojo
sudo -iu dojo env XDG_RUNTIME_DIR=/run/user/1001 systemctl --user restart dojo
sudo tailscale serve status
```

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

The human configures the Anthropic upstream and `dojo` project/grants in the
relay admin UI, coordinating with its live deployment owners. In the human's
own SSH terminal on dojo, enter the issued project token with:

```sh
sudo /usr/local/sbin/dojo-set-relay-token
```

The helper prompts without echo, creates a root-only 0400 master at
`/root/dojo-relay-token`, supplies a Podman secret through stdin, adds its
environment-secret reference to the Quadlet, and restarts dojo. It refuses
to overwrite an existing token; rotation needs a separate procedure. Agents
must not invoke this helper or inspect the master/runtime secret. Do not run
`podman inspect` indiscriminately after credential setup.

To retrieve the generated admin password, the human runs
`sudo cat /root/dojo-admin-password` in their own terminal, then logs in as
`admin` at the HTTPS URL. Never paste the password into chat.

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
- Tailscale enrollment completed by jtanner. Relay HTTPS health returns 200 from
  the guest without credentials; Claude CLI `--version` reports `2.1.333`.
- Admin master permissions verified as root:root 0400; value never displayed.
- Rootless runtime active; tailnet HTTPS health and static page return 200;
  unauthenticated session API returns 401. LAN ports 8080 and 443 refused.
- `check-network.py` passed inside the container: relay HTTPS health 200 with
  certificate verification; tested LAN router, public IPv4/IPv6, relay admin
  port 8443, and slirp host loopback SSH connections blocked.
- Pending: human login/static lesson, relay credential setup/project limits,
  live Claude checks, and guest reboot test. The human-only relay token helper
  is installed but has not been executed; no Anthropic/relay credentials accessed.
- No host reboot: it would disrupt other services.
- CC Memory is unavailable here. Coordinator handoff must create a VM record
  with `hosted_on` m720q and a relationship to model-relay after validation.
- Commit locally; push only with explicit OK.

## Course UI release (2026-11-30)

Deployment approval is standing authorization from jtanner. Push still requires
explicit OK; credential entry remains human-only.

The course UI source is `fc8e93ab5bf1dd16a3c3e7357d00e0df48a759b4`.
It preserves server code, accounts, saved scripts, and solved problem IDs.
The image is built offline from the original immutable runtime image above:

```Dockerfile
FROM 22f6915199ad8f55d828fea29c6a2c51f07c63c9909503e2802668da7c8fdc55
COPY static /app/static
LABEL org.opencontainers.image.revision=fc8e93ab5bf1dd16a3c3e7357d00e0df48a759b4
```

Use `podman build --pull=never --network=none` as dojo, tagging
`localhost/dojo:fc8e93a`. This frontend-only build requires no firewall changes
or package downloads. Image ID:
`6c7dc34dc770fe96ec917d63d5a56e449830d6c14c1a9c0eb9ad08610bf560d2`.

`activate-release.py RELEASE` runs as root on the guest, prewarms rootless UID
mapping without networking, copies the prior Quadlet configuration without
printing it, changes only the image reference, switches the release symlink,
and restarts the service. A failed activation restores the previous release.
It neither reads credential files nor creates/replaces tokens. Never use
`install-runtime.sh` for an upgrade with existing credentials.

The first course rollout exposed a slow rootless UID-mapping preparation;
the activation helper now prewarms this before stopping the old service.
Local curriculum/simulator tests and desktop/mobile browser checks passed,
including completion, submissions, saved progress, old links, practice filters,
and click-to-load video behavior using a test-only lecture fixture.

Activation succeeded as release `fc8e93a-r2`; manifest digest
`sha256:c4fba9b3d9f4942357e8e96af69afd3824779a4a4fb2118d9fbf9624470875a0`.
The original `68a0ae5-claude2.1.333` release and image remain available for
rollback. The first attempt hit its startup timeout and automatically restored
that original release before the prewarmed retry succeeded.

Post-deployment HTTPS health returned 200 and unauthenticated session access
returned 401. The served HTML, app JS, learning JS, curriculum catalog, and CSS
matched the tested source byte-for-byte. Container egress checks passed again.
No account, progress, credential, relay VM, or host networking changes were made.
