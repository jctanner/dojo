# dojo on m720q (CC-133)

## Inventory

- Libvirt domain: `dojo`, UUID `8c4868f1-e344-4070-bbdc-198fa72cbb8b`.
- Debian 13, 1 vCPU, 2 GiB RAM, 20 GiB disk; autostart enabled.
- Bridge `br0`, static LAN `192.168.1.22/24`, gateway/DNS `192.168.1.1`.
- Address approved by jtanner; three duplicate-address ARP probes received no replies.
- Disk `/var/lib/libvirt/images/dojo.qcow2`; seed `/var/lib/libvirt/images/dojo-seed.iso`.
- Tailnet name `dojo.tailcb82af.ts.net`, address `100.64.253.117`.
- HTTPS URL `https://dojo.tailcb82af.ts.net`.
- Current Dojo source: `04e6576faa36d1c37a480db85dc76297037cc25a`; release `/opt/dojo/releases/04e6576`.
- Original runtime source: `68a0ae543e7f233a6a12715074faa4337304b152`.
- Claude CLI `2.1.333`; original image tag `localhost/dojo:68a0ae5-claude2.1.333`.
- Original image ID `22f6915199ad8f55d828fea29c6a2c51f07c63c9909503e2802668da7c8fdc55`.
- Original manifest digest `sha256:83926bd87126f3925c6c941fb3854e78f9b9216815dfa20f33a742be0329597c`.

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
no bootstrap password. The initial service had no relay token. Human credential entry is now complete;
live Haiku access has been verified through the relay.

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
- Human login confirmed; relay token entered privately by jtanner. Haiku CLI
  and interactive PTY checks passed. Guest reboot and post-reboot checks passed.
- Pending: independent verification of relay project budget/limits and the
  coordinator-side CC Memory record. No upstream/admin credentials accessed.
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

## Markov course and relay integration (2026-11-30)

Course source: `f7eca8e2e475f70701db00812d5e54d5da74cc24` (includes the naming
correction to Claude Dynamic Workflows / repeatable). Markov language reference:
`718f611c2cba1b112d62382de6f2a63e1b7e94ba`. The six-module course has six
readings and twelve YAML authoring exercises. Every reference solution passed
that revision's actual `markov validate`; all starter/solution, curriculum,
parser, and desktop/mobile browser checks passed. No submitted Markov commands
execute; no Markov binary is installed on the VM.

Image tag: `localhost/dojo:f7eca8e`; image ID:
`835166cd43d05c68d56b3d402d11f3975c855ef95b1be39354b611de6df9b23c`.
Built offline from the original pinned runtime image with updated static assets.

jtanner entered the relay project token privately. The running container's
catalog request authenticated and included `claude-haiku-5-5`. A minimal request
through the embedded Claude CLI returned exactly the requested marker, exit 0,
using isolated temporary config and no tools. No credential value was printed,
read back into chat, or committed. Relay project budget/limit settings have not
been independently verified. The CLI requires positional prompts before the
variadic `--tools` option; the corrected smoke test follows that order.

The Markov release was activated successfully, preserving the existing relay
secret reference. Served HTML, curriculum, YAML checker, parser, problem content,
and app JS matched the tested files byte-for-byte. The interactive Claude
session used Dojo's own `TerminalSession` implementation, isolated temporary
config, default Haiku, and no tools; its computed answer matched the expected
marker without printing terminal output or credentials.

Guest reboot changed boot ID from `f9fcc29f-290c-4ac8-bf35-f61ebef6dfc9` to
`65154758-60e3-4079-9310-e3d744db19ac`. Dojo, dojo-private, dojo-egress, and
Tailscale recovered automatically; HTTPS health returned 200. Post-reboot
container tests allowed relay HTTPS and denied LAN/public/admin-port traffic.
Interactive Claude PTY also passed after reboot using the persisted relay token;
LAN app ports 443 and 8080 remained blocked.

## Wider page layout

Source `89a81a21196f58e6f6ac2e260fe2449b8f2c4540` makes catalog/practice/course
overview pages full-width with 16-pixel side padding and document scrolling.
Their scrollbar is at the viewport edge rather than inside a centered column.
Desktop/mobile browser checks verified width, scrolling, no horizontal overflow,
and scroll reset on navigation. The existing editor panes retain their own
scrolling behavior. Course readings also use the available content width.

Image ID: `bfce63cf818222ebd9167bc2da4067ebb5ebd7a98b38e8bc6e2a2082ce7a6cc8`.
This is an offline static-assets update of the same pinned runtime; no server,
state, token, or firewall changes are included.

Release `89a81a2` activated successfully. Live CSS, app JS, and curriculum
assets matched the tested files; HTTPS health returned 200. Previous release
`f7eca8e` is retained for rollback.

## Python asyncio for Agent Builders (2026-11-30)

Source `b2c88028b3f7e76488159b7310295746701f65a3` adds six readings and twelve
runnable Python exercises, ending in a bounded model/tool agent loop. Course:
`https://dojo.tailcb82af.ts.net/#/courses/python-asyncio-agents`.
See `docs/asyncio-course.md` for authoring and execution boundaries.

Image ID `3b8f9a9236ed43b96e61108bcfb6e0cc46707b8d51affce6d4f563952929bda1`.
Built offline from the same original runtime image, copying only static assets.
Release `b2c8802` was prewarmed and activated; `89a81a2` remains for rollback.
No server, state, relay secret, guest networking, or host configuration changes.
The Python runtime downloads from pinned Pyodide 0.27.7 on the learner's browser,
so no container egress exception is needed. Each submission executes in a fresh
worker inside an opaque-origin sandbox; model/tool fixtures incur no API charges.

Validation: full `npm test` passed. All twelve Python references were Accepted
and all starters failed in both native CPython and browser Pyodide. Browser
probes confirmed Dojo API and unrelated external requests were blocked, a
blocking loop hit the parent deadline, and the next submission succeeded.
Course overview, readings, and capstone fit desktop and mobile viewports.
After activation, served HTML, runner, harness, curriculum, fixture catalog,
and app JS matched the tested files. Health returned 200; unauthenticated API
access returned 401. The first exercise and agent-loop capstone were both
Accepted through the deployed HTTPS site's actual browser runtime. No new
reboot was performed for this static-assets-only release; the preceding guest
reboot and relay PTY evidence remains recorded above.

## Go basics for Markov core development (2026-11-30)

Source `a0ab72aed1cf554f4cd42b4ce5abc7aba5237481` adds seven readings and fourteen
Go exercises, ending in a simplified context/executor/store capstone. Course:
`https://dojo.tailcb82af.ts.net/#/courses/go-basics-markov`.
The separate Markov core-development course has not yet been authored.
See `docs/go-course.md` for curriculum, interpreter limits, and rebuild steps.

Image ID `ba19cd18c86cb64fce841062b17e72eca7decb531c3854129c52a222373dcf4c`.
Offline static-assets build from the original runtime image. Release `a0ab72a`
was prewarmed and activated; `b2c8802` is retained for rollback. The browser
interpreter is pinned Yaegi v0.16.1 built with Go 1.26.11; both its WASM artifact
and matching JS support are served by Dojo, with checksums and licenses tracked.
No server, credential, VM package, or networking changes were needed.

Validation: full `npm test` passed, including native Go compilation/tests for
all fourteen solutions and starters. Every solution passed and every starter
failed in both native Go and browser Yaegi. Browser checks passed for Go syntax
highlighting, saved solution/progress, reading completion, and desktop/mobile
layouts. Privileged imports (os, net/http, syscall/js) were rejected; the opaque
sandbox blocked parent access and API fetches. A blocked loop hit the parent
deadline, and a subsequent submission succeeded.

After activation, served HTML, app JS, runner, curriculum, fixture definitions,
WASM binary, and Go support JS matched the tested files byte-for-byte. Health
returned 200 and unauthenticated API access returned 401. Both the first Go
exercise and capstone were Accepted through the deployed HTTPS browser runtime.
No reboot was needed for this static-assets-only update; prior reboot evidence
remains recorded above.

## Markov core development course (2026-12-01)

Source `bf2e9eb2d8aa0b83ac7ba4897d4676c03a7dad94` adds eight Go exercises and
eight readings, including a three-stage native repository lab. Course:
`https://dojo.tailcb82af.ts.net/#/courses/markov-core-development`.
The lab bundle at `/labs/markov-core/lab.tar.gz` contains checksummed starter and
reference patches against Markov `718f611c2cba1b112d62382de6f2a63e1b7e94ba`.
It teaches a course-only text_join primitive, parser/CLI/schema/docs integration,
and real SQLite checkpoint/register/public-resume tests. See
`docs/markov-core-course.md` for source grounding and explicit browser reductions.
The Go basics course now links forward to this published course. Long prose
identifiers wrap on mobile without introducing page-wide horizontal scrolling.

Image ID `1d85521b972ffc7c684fe1b96c85ad53bc10a5cbea066e7adbc8a5e56c99b95f`.
Built offline by copying static assets into the same original runtime image.
Release `bf2e9eb` was prewarmed and activated; `a0ab72a` is retained for rollback.
No Markov service was deployed: the actual native lab was tested in isolated
ignored checkouts on m720q. No credentials, backend, VM packages, or networking
were changed for this course release.

Validation: all eight references passed and all starters failed in native Go
and browser execution. Full Dojo npm tests and browser UI/progress/mobile checks
passed. Both lab patches apply cleanly to the pinned base, and extracted bundle
hashes match the source files. The native starter compiled and failed for its
intended missing behavior/wiring. The reference passed full Markov make test,
make vet, make fmt, make build, focused TextJoin race checks, and real CLI YAML
validation/execution/schema checks. Public Engine.Resume replayed the completed
register without re-executing text_join after a later fixture failure.

After activation, live CSS, app JS, curriculum, exercise metadata, lab bundle,
both patches, and instructions matched the tested bytes. HTTPS health returned
200; unauthenticated API access returned 401. The executor and regression-writing
exercises were Accepted through the deployed HTTPS browser runtime. No reboot
was performed for this static-assets-only release; earlier reboot evidence
remains recorded above.

## Design patterns course (2026-12-01)

Source `3b2482cb1c2e5c1e9a2adbf41587436fca6f18ba` adds Design Patterns Without
the Jargon: ten readings and fourteen ordinary Python exercises. Course:
`https://dojo.tailcb82af.ts.net/#/courses/design-patterns`.
The opening lessons distinguish design patterns from star/diamond terminology;
subsequent lessons teach creation, interfaces, policy/action separation, wrappers,
observers, state machines, and composition with explicit tradeoffs.
See `docs/design-patterns-course.md` for curriculum and execution details.

Image ID `2bd5698cd9d54e5cf851df0eb05458b30452e2ec4e0da8aced30b880891bbd81`.
Offline static-assets build from the original pinned runtime image. Release
`3b2482c` was prewarmed and activated; `bf2e9eb` remains available for rollback.
The existing Python browser harness now supports synchronous def solve via the
python format alongside unchanged async def solve for python-asyncio. Its opaque
sandbox, restricted network policy, and parent deadline remain in place. No
server endpoint, credential, VM package, networking, or runtime dependency changed.

Validation: full npm test passed. All fourteen new solutions were Accepted and
all starters failed in native Python and browser Pyodide. Browser regression
checks covered asyncio await, TaskGroup, and timeout cases, with their async
result labels preserved. Course UI checks passed for syntax highlighting,
results, saved progress, topic filtering, and all ten readings at desktop/mobile
widths. A synchronous blocked loop was terminated; sandbox parent/API access was
blocked; a subsequent submission succeeded.

After activation, served HTML, app JS, Python runner/harness, curriculum, and
problem metadata matched the tested source. HTTPS health returned 200 and
unauthenticated API access returned 401. Adapter, design-pattern capstone, and
existing asyncio-await solutions were Accepted on the deployed HTTPS runtime.
No reboot was needed for this static-assets-only update; prior reboot evidence
remains recorded above.


## Engineering Foundations path (2026-12-01)

Source `3b963f1beae3897d96d98eefe9149b1679cd5064` adds eleven introductory
courses: discrete math, algorithms, computer systems, concurrency, databases,
distributed systems, system design, probability/statistics, linear algebra and
optimization, machine learning, and performance/GPU systems. Entry point:
`https://dojo.tailcb82af.ts.net/#/topics/engineering-foundations`.
There are 110 lessons: 66 executable Python exercises, 33 readings, and eleven
self-assessed design reviews with saved drafts and explicit rubrics. Recommended
prerequisite links connect the courses. See `docs/engineering-foundations.md` for
scope, authoring, grading, and the limits of the deterministic systems models.

Image ID `2485952309db03962a07e77f35b301cb1f07dc3f48beade6a50291ba8fc4da37`.
Built offline from the original pinned runtime image, copying static assets only.
Release `3b963f1` was prewarmed and activated with a passing health check;
`3b2482c` remains available for rollback. No backend, credentials, VM packages,
networking, or runtime dependencies changed.

Validation: full npm test passed across all 173 exercises, including every
reference and starter, curriculum integrity, acyclic prerequisites, manual review
completion semantics, and eleven conceptual mutants rejected with Wrong Answer.
All 66 new references were Accepted and all 66 starters rejected in browser
Pyodide. Design-pattern adapter and asyncio await/TaskGroup/timeout regressions
also passed. The attention dimension-scaling fixture was additionally checked
in a fresh browser after it was added. Regeneration from authoring sources is
byte-for-byte deterministic.

Browser UI checks passed for all eleven overviews and all 44 readings/reviews at
1440px and 390px widths, saved and escaped response drafts, course-scoped manual
completion, practice filtering, and editor submission/progress. A synthetic
account verified the existing progress PATCH and reload flow without production
credentials. The models do not claim native database, cluster, or GPU execution.

After activation, served app/runtime/curriculum/CSS/catalog and representative
exercise assets matched local SHA-256 hashes. HTTPS health returned 200 and
unauthenticated API access returned 401. Logic, deadlock, snapshot, Bayes,
attention, and all-reduce solutions were Accepted on the deployed HTTPS browser
runtime, along with the existing pattern adapter and asyncio-await exercises.
No reboot was needed for this static-assets release; earlier reboot evidence
remains recorded above.


## Programs and degree progress (2026-12-01)

Source `492dfd4da5e2703600ec8b2b32eb66d3cb90c527` adds five programs with
required course sequences, electives, outcomes, and capstones. Entry point:
`https://dojo.tailcb82af.ts.net/#/programs`.
Program dashboards derive unique-lesson percentages and required-course counts
from existing user progress. Shared coursework earns credit across programs.
Following a program puts its card on Home without resetting existing work.
Coursework and self-assessed capstone review are separate completion milestones;
capstone evidence and checklist state use the existing account progress store.
See `docs/programs.md` for weighting, storage keys, and completion semantics.

Image ID `c1355703682d2d1c45845fa48ddb5636801bf3b9f512f473d294a2f5e405a242`.
Built offline from the original runtime image with static assets only. Release
`492dfd4` was prewarmed and activated with health passing; `3b963f1` remains the
rollback release. No backend migration, credential, package, or networking change.

Validation: full npm test passed, including all existing exercise fixtures and
new program tests for required references/coverage, existing/shared credit,
unique weighting, electives, follow/unfollow preservation, user isolation,
completion reversal, and next-step selection. Browser tests verified a real
Accepted exercise and a reading completion rolling into multiple program totals,
all program/capstone pages at desktop/mobile widths, escaped persistent evidence,
review gating and invalidation, and invalid routes. Synthetic account API tests
verified saved state on a second simulated device and independent user progress.
No production account credentials were used or account data modified by testing.

After activation, served HTML, app/learning/program modules, program curriculum,
and CSS matched local SHA-256 hashes. HTTPS health returned 200; unauthenticated
API access returned 401. The deployed browser modules rendered five program
cards and correctly calculated shared credit, percentages, completed-course
counts, and the next lesson from synthetic in-memory progress. No reboot was
needed for this static-assets release; earlier reboot evidence remains above.

## Fullsend internals course (2026-12-01)

Source `c2101340dbf7e9739fc6573b0d192e467e6be207` adds Fullsend Internals:
From Event to Forge Mutation, with 9 readings, 14 exercises, and 2 saved design
reviews. Entry point: `https://dojo.tailcb82af.ts.net/#/courses/fullsend-internals`.
The course is an Agent Engineering elective; required progress denominators are
unchanged. See `docs/fullsend-internals-course.md` for authoring and validation.

Source references pin Fullsend to `641476a47eee39320443a14dcc982ef543a5e862`
and Agents to `2ffecbe510ccd51f4767018bb897b02a92b0ae77`. These are separate
source snapshots, not an assertion of production compatibility. Browser exercises
model selected contracts. The downloadable native lab tests the actual Agents
shell output producer against Fullsend's Go parser without model or forge calls.
An execution diagram, source manifest, and checksummed archive accompany it.

Image ID `d97d4f75430b6ae9293fd65def8ebb42046b48641dd026f984b99da35eeb70a4`.
Built offline from the original runtime image with static assets only. Release
`c210134` activated with health passing; rollback release is `492dfd4`.
No backend, credential, package, or network configuration changed.

Validation: npm test passed all 187 exercise reference/starter checks and the
curriculum, program, and contract mutation checks. All 14 new browser references
passed and starters failed as intended. Native reference tests passed; the native
starter compiled and failed as intended. Upstream prescript and envfile package
tests passed, with no tracked changes to either source checkout. Regeneration,
archive checksums, and pinned source paths were checked. Desktop/mobile browser
checks covered readings, reviews, saved progress, lab download, practice filters,
exercise submission, and exclusion of elective work from required program totals.

After activation, course modules, representative exercise source, and all checked
lab assets matched local SHA-256 hashes. HTTPS health returned 200 and protected
API access returned 401 without authentication. Live browser execution accepted
the trigger, parser, publication-gate, and privilege-stage reference solutions,
plus existing attention and asyncio exercises. No production credentials or
account writes were needed. No reboot was needed for this static-assets release;
earlier reboot evidence remains above.

## Neutral Fullsend course wording (2026-12-01)

Source `2e940b025d98b9b9bb111e0b4072388457a5eb7c` removes personal employment
references from the course summary and design review. Generated curriculum and
authoring sources agree. Full npm test passed. Static-only offline image
`5a0e618fe1dd2c15f5d6963f60f3137f5be0d0b9bc938dd03b6a8f7186ec5eea`
activated as `2e940b0`; rollback release is `c210134`. Served assets matched
local hashes, HTTPS health returned 200, and protected API access returned 401.

## Course program memberships (2026-12-01)

Source `c911537595f13cc4e05a3d5c69c949182dd7e5a4` adds an Included in programs
section to course overviews, linking required and elective memberships with
explicit role labels. Electives remain excluded from completion percentages.
Full npm test passed. Local and deployed browser checks covered elective-only
Fullsend, shared design patterns, mixed required/elective asyncio, absent
membership, link destinations, and desktop/mobile widths without account writes.

Static-only offline image
`c78d2cce9f30c0a0c42e686726e2bd01d6513560cc6817094c6281d94943c415`
activated as `c911537`; rollback release is `2e940b0`. The served program module
matched the tested source hash, and HTTPS health returned 200.

## Interactive assembly CPU prototype (2026-12-01)

Source `7fb20d9d3226d5b79d80479f5e1f20a8974c59a3` adds the five-lesson course
`https://dojo.tailcb82af.ts.net/#/courses/assembly-hardware`: a model introduction,
three checked WepSIM labs, and a self-assessed explanation review. Required
program progress is unchanged; Software Engineering Foundations and ML Systems
Foundations list it as an elective. See `docs/assembly-cpu-lab.md`.

WepSIM is pinned to `6724993b20ee2afc60741ff2e60082431e06aa8e`, using the
32-bit EP and fully microcoded MIPS-like teaching firmware. The engine, SVG
diagrams, firmware, licenses, and corresponding source archive are served
locally. This is a register-transfer/control-signal model, not LEGv8 or a
transistor/timing simulator. There are no model calls or new backend endpoints.
Drafts and accepted results use the existing account progress store. CPU lessons
size the embedded lab to its content and use document scrolling.

Static-only offline image
`36c5d89dbb098b2ab63e62a5d7d954d8daf4a38fd312c5a3ca4732b08ca7ff8e`
activated as `7fb20d9`; rollback release is `c911537`. Disk had 5.3 GiB free
before the build. Runtime, account data, networking, and credential configuration
were unchanged. No reboot was needed for this static-assets release.

Validation: full npm test passed, including all 187 existing exercise checks
and new grading, bounded-source, elective-membership, and vendor-hash checks.
Browser tests ran all three actual CPU reference programs successfully and
rejected their starters. They verified saved drafts/completion after reload,
highlighted SVG wires, desktop/mobile layout and document scrolling, invalid
assembly, rejected allocation directives, and the 4,096-cycle infinite-loop
limit. The committed optional browser test is `tests/check-assembly-browser.cjs`.

After activation, 22 served assets matched local hashes, including the engine,
firmware, diagrams, source archive, and license files. HTTPS health returned 200;
unauthenticated API access returned 401. All three deployed CPU solutions passed
through the real engine; the progress bridge credited 3/5 lessons in an in-memory
test store and ignored messages from a wrong source window. Both elective links
rendered. These live checks used no production account credentials or writes.

The final asset-complete release is `e73d799c1cc3b3842fdb12c6f6cd78e95fe5ee44`,
image `f879c3b3df31f75200d4620a9b69759e067ec40d98be109821354c6b472ef068`.
It adds the upstream `/images/fire.gif` dependency referenced by the processor
SVG for bus-contention indication, and includes it in the source archive and
hash manifest. Activation passed; rollback release is `7fb20d9`. Full npm test
passed again. All 23 checked live assets matched local hashes, health returned
200, and protected API access returned 401. All three live labs and progress
checks passed again. The SVG's resolved warning-image URL loaded successfully
in the browser (256 pixels wide), with no missing lab/vendor resources observed.

## Contextual Claude tutoring on every lesson (2026-12-01)

Feature source `f865bd856e816924d0cf062512758abd244d0210` adds Ask Claude to
all course lessons and all standalone exercise formats. Final source
`04e6576faa36d1c37a480db85dc76297037cc25a` also preserves question-box focus
when an existing Claude terminal reattaches. Entry point verified:
`https://dojo.tailcb82af.ts.net/#/courses/discrete-math/logic-reading`.
See `docs/lesson-tutor.md` for context, retention, and validation details.

The panel accepts a question, offers explanation/example/hint starters, and
shares the current reading or exercise, draft, and latest check feedback using
a data-only file in the existing per-user workspace. Course exercises include
preceding reading context; CPU labs include draft assembly and displayed machine
state. Reference solutions and unrelated account data are excluded. The existing
account-owned Claude terminal and Model Relay configuration are reused. Opening
the panel does not send a prompt or start a new session. No backend endpoints,
credentials, runtime packages, or network rules changed.

Static-only offline image
`446a4f6b6704b9dcae356c000c5c7b30a4f5b589672de4815b5faa71296a87ce`
activated as `04e6576`; rollback release is `f865bd8` (the feature's first
deployment). The pre-feature release `e73d799` remains available. Disk had
3.5 GiB free before the first tutor image build. No reboot was required.

Full npm test passed, including context allowlisting, size limits, multiline
source preservation, and safe prompt paths. Browser tests verified the reported
reading, all practice formats, current source and actual JavaScript judge errors,
CPU context, route changes, retained questions on failures, unavailable Claude,
Ctrl/Cmd-Enter handling, reconnect focus, and desktop/mobile layout. An isolated
real Dojo server with temporary account/state and a fake tutor executable passed
the authenticated context-upload/file-read/PTY/WebSocket round trip. That test
removed Anthropic settings and made no model calls.

After activation, seven served tutor assets matched local hashes, HTTPS health
returned 200, and protected API access returned 401. Deployed browser checks
verified the exact reading route, context delivery, shared panel, CPU lesson,
and 1600/1280/390-pixel layouts using intercepted API fixtures. No production
account data was read or written by these checks. A real Claude response was
not tested; a signed-in user can send a question through the existing relay.
