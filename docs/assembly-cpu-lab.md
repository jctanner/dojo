# Assembly CPU lab prototype

Entry point: `#/courses/assembly-hardware`. Five lessons: model introduction,
three automatically checked CPU labs, and one self-assessed explanation review.
It is an elective in Software Engineering Foundations and ML Systems Foundations;
required-course denominators are unchanged.

## Engine and model

WepSIM `6724993b20ee2afc60741ff2e60082431e06aa8e` provides the EP hardware,
assembler, microcode compiler, register-transfer simulator, and original SVGs.
We use `repo/microcode/mips/ep_sig1_base.mc`, which contains signal microcode
rather than native JavaScript shortcuts. This is a 32-bit teaching ISA with
MIPS-like syntax, not LEGv8, full MIPS compatibility, or a modern physical CPU.
Register zero is not hardwired by this firmware; lessons explicitly require
leaving it unchanged. No branch delay slot is assumed. Cycle counts describe
this microcoded model, not processor performance measurements.

`static/vendor/wepsim/manifest.json` pins the exact upstream files and hashes.
The separate engine bundle and jQuery dependency are unmodified. WepSIM's LGPL
and incorporated GPL terms, jQuery's MIT terms, and attribution are distributed
alongside the files. `source.tar.gz` includes the pinned source, microcode,
diagrams, build scripts, dependency inputs, and license documents. The UI links
to these files; a compatible modified engine can replace `engine.js`.

The source archive was created with:

```sh
git -C PATH_TO_PINNED_WEPSIM archive --format=tar.gz \
  --output=ABSOLUTE_OUTPUT_PATH HEAD \
  src devel external repo docs images/fire.gif LICENSE.md README.md \
  package.json package-lock.json webpack.config.mjs
```

The original processor SVG also references `/images/fire.gif` for bus-contention
indication; that upstream asset is distributed at its expected path.

The adapter is original Dojo code in `static/labs/assembly/lab.js`. It calls
`ws.simcore_init(false)`, selects `ep`, loads fixed firmware, and compiles the
student's assembly. `simcore_execute_microinstruction()` advances the real
engine. Instruction stepping repeatedly calls it until microaddress zero.
Reset recompiles firmware and source, clearing prior program state. It does
not use WepSIM's full application shell, analytics, PWA, remote examples, or
external UI dependencies. Assets are served locally with no build step.

The CONTROL_MEMORY UI callback uses WepSIM's own SVG renderer and signal
metadata. After a clock, highlights represent the newly selected microinstruction
and current combinational signal state; the trace captures the microinstruction
that just executed. The engine's microinstruction object uses inherited fields:
read `control_memory_get(MC, microaddress).value` for the explicit signal list,
not `Object.entries(REG_MICROINS.value)`. Registers, buses, and ALU input values
come from the engine. Text descriptions supplement color. Reduced-motion users
get signal highlighting without transition effects.

## Progress and execution limits

The new `cpu-lab` lesson kind renders an isolated document containing the engine,
with its own CSS. A height message sizes the iframe to its content; the CPU lesson
uses document scrolling. The trusted same-origin iframe is not a security
boundary for arbitrary JavaScript. Learners edit assembly only: firmware is
fixed, and no native microcode editor is exposed. Source is limited to 8,192
characters / 120 lines. Only .text, .data, and numeric .word directives are
accepted; allocation directives and file inclusion are rejected. Execution is
bounded to 4,096 cycles. Play yields each cycle and pauses when hidden; changing
source disables execution and checking until assembly succeeds.

`static/js/cpu-lab.js` verifies message origin, source window, lab ID, and that
the current iframe is still connected. It uses the existing account store for
`cpu-draft:COURSE:LESSON` drafts and `lesson:COURSE:LESSON` completion. No new
backend endpoints or credentials are involved. Switching routes removes the
old iframe; messages from it cannot award completion. This is educational
client-side grading, not a tamper-resistant examination system.

Checking requires execution to finish exactly at the end of .text at a fetch
boundary, with no execution error, and the expected registers/data words.
Jumping outside the text segment, stopping midway, or reaching the cycle budget
cannot pass. The tests check the provided fixed examples, not correctness for
arbitrary input. Accepted completion is retained while experimenting, matching
existing solved-exercise semantics. Loading a reference is explicit.

## Verification

`npm test` includes grading regressions, source limits, catalog/program
membership, and vendor integrity in `tests/check-assembly.mjs`.

Optional browser checks run the actual WepSIM engine and verify reference and
starter behavior, saved drafts/completion, visible SVG signals, desktop/mobile
layout, invalid assembly, unsupported directives, and a bounded infinite loop:

```sh
python3 -m http.server 8093 --bind 127.0.0.1 --directory static
# In another terminal, with an existing Playwright installation and browser:
DOJO_PLAYWRIGHT_MODULE=/path/to/playwright \
PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers \
node tests/check-assembly-browser.cjs
```

The test uses only the local static preview and synthetic browser progress.
Screenshots go to ignored `.state/assembly-tests/`. Deployment uses the existing
offline static-assets release procedure, leaving backend/runtime configuration
unchanged. Live smoke tests render with an in-memory store and need no production
account credentials or writes.
