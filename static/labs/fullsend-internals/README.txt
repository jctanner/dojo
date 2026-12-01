FULLSEND INTERNALS — NATIVE CONTRACT LAB

This is original Dojo teaching material. It imports the pinned Fullsend Go
parser and invokes the pinned agents shell helper from your own study checkouts.
It does not redistribute those repositories. The referenced projects use the
Apache License 2.0; their source and license files remain in their repositories.

Source snapshots (not a claim of a tested production release pair):
  fullsend: 641476a47eee39320443a14dcc982ef543a5e862
  agents:   2ffecbe510ccd51f4767018bb897b02a92b0ae77

PREREQUISITES
Python 3, Git, Bash, and a Go toolchain compatible with fullsend/go.mod
(Go 1.26.5 or newer for this snapshot). Use disposable study checkouts.
Read both repositories' AGENTS.md. No model, mint, forge, or cloud credentials
are required. Do not invoke fullsend run or live eval/behaviour suites for this lab.

SETUP
Clone each public repository into a new directory, then pin its revision:
  git clone https://github.com/fullsend-ai/fullsend.git study-fullsend
  git -C study-fullsend checkout --detach 641476a47eee39320443a14dcc982ef543a5e862
  git clone https://github.com/fullsend-ai/agents.git study-agents
  git -C study-agents checkout --detach 2ffecbe510ccd51f4767018bb897b02a92b0ae77

Check this bundle after extracting it:
  sha256sum -c SHA256SUMS

PREDICT, THEN TEST
1. Read the real producer scripts/lib/prescript-output.lib.sh in agents.
2. Read ParseFile in fullsend/internal/prescript/prescript.go.
3. Predict each assertion in starter_test.go before running anything.
4. Run the intentionally incomplete starter (it must fail):
  python3 run-lab.py --fullsend study-fullsend --agents study-agents --variant starter
5. Copy starter_test.go to my_test.go. Complete assertParsed: call ParseFile,
   reject unexpected errors, and compare Skipped, Reason, and the Outputs map.
   Keep the remaining tests intact. Then run:
  python3 run-lab.py --fullsend study-fullsend --agents study-agents --test-file my_test.go
6. Compare with the reference:
  python3 run-lab.py --fullsend study-fullsend --agents study-agents --variant reference

The runner verifies exact HEADs and rejects tracked modifications. It creates
one temporary Go test package inside fullsend/internal (needed for Go internal
imports) and removes it on completion. Go dependency lookup is disabled; the
lab imports the production parser and standard library, not upstream test deps.
A compatible Go toolchain must already be installed/cached. The shell producer
receives only PATH and the synthetic output-file path, not your credential env.

WHAT THIS PROVES
The actual shell helper can produce data accepted by the actual Go parser;
empty-file, repeated-assignment, missing-file, malformed-key/value, and absent
output-variable cases have the observed local behavior. It does not exercise
runPreScript's exit-78 arbitration, relay writes, sandbox creation, runtime
inference, authorization, or publication.

OPTIONAL EXISTING UNIT TESTS
From study-fullsend:
  go test ./internal/prescript ./internal/envfile
These packages' test dependencies may need downloading. They are local parser
tests. This is distinct from agents' live eval harness, which can create forge
repositories and call models.

NEXT REGRESSION
Add one case and explain which repository owns it. For a protocol change,
identify the producer, consumer, normative contract, compatibility behavior,
and relevant generated-script checks. Do not weaken expected outcomes simply
to make the test pass. Record predictions, actual results, and limitations in
the course's change-design review.
