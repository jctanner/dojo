# Contextual Ask Claude

Every course lesson has an Ask Claude button in its heading, including readings,
videos, design reviews, exercises, and CPU labs. Standalone practice exercises
also expose Ask Claude for all formats. The original UI hid live assistance for
Python, Go, and Markov exercises; only Run for real remains format-restricted.

The shared tutor panel docks next to the lesson on wide screens and overlays on
smaller screens. It offers a question box, optional question starters, and the
existing interactive Claude terminal. Sending a question or pressing Ctrl/Cmd
Enter shares current context; merely opening the panel does not send a prompt
or create a new session. An existing session may be reattached. Close hides the
panel without stopping the user's session. Question drafts survive navigation
within the page, scoped to each lesson; they are not persisted across reloads.
Code, design-review drafts, and CPU drafts keep their existing saved behavior.

## Context and session handling

`static/js/tutor-context.js` explicitly selects the current course/title,
reading text, examples, resource links, exercise description, current draft,
latest check feedback, and question. Exercise lessons also include the nearest
preceding reading; design reviews include the rubric; CPU labs include their
MIPS-like model label, draft assembly, and current displayed status/registers.
Reference solutions, unrelated account state, and credentials are not selected.
A source link or video URL is not a fetched document/transcript, and the tutor
instructions explicitly acknowledge this limitation.

The snapshot is captured when Send is pressed. The existing authenticated
workspace endpoint stores it as a data-only JavaScript module in the user's
workspace. A short prompt asks Claude to read that file and teach the supplied
question. The historical endpoint adds `.workflow.js` to all filenames; the
context file is not a workflow and must never be executed. A unique `tutor-UUID`
filename per question prevents later sends from overwriting unread context.
These files remain in the existing user workspace; they can contain the user's
question and code. They follow existing state retention and backups.

The instructions request plain-language explanations, small examples, and hints
before solutions unless requested. They allow reading the context file and ask
Claude not to execute code, change files, or spawn agents. These are tutoring
instructions, not an additional enforcement boundary on Claude Code tools.
The existing container, permissions, account ownership, and relay configuration
are unchanged. No new server endpoint, credential, or model client is introduced.

`static/js/live.js` still owns one terminal per browser page connected to the
account's server session. The tutor and original console share it. The transport
now rejects missing-terminal/unavailable-session/connection failures, rejects
concurrent automated sends, and strips terminal control characters from the
short submitted prompt. Questions and multiline source stay in the context file.
Failed sends retain the question; errors identify the lesson being discussed.
After navigation to a non-lesson page, sending is disabled until a new eligible
context is selected. Navigation during a send does not change the captured file.

No charge-confirmation dialog was added to ordinary tutoring: Send question is
an explicit model request. The existing Run for real spending confirmation stays.
The response appears in the existing Claude terminal, including startup notices
or permission prompts if the underlying CLI requires attention.

## Validation

- `npm test` includes pure context serialization, size-limit, prompt-path, and
  reference-solution exclusion checks in `tests/check-tutor.mjs`.
- `tests/check-tutor-browser.cjs` uses a local static preview on port 8093,
  mocked session APIs, and a fake terminal WebSocket. It covers the reported
  discrete-math reading, all practice formats, actual JavaScript judge feedback,
  current code, CPU context, lesson navigation, retained questions, upload failure,
  unavailable Claude, and desktop/mobile layout. Screenshots are ignored under
  `.state/tutor-tests/`.
- `tests/check-tutor-pty.py` launches an isolated real Dojo server with a temporary
  account/state directory and a fake tutor executable. Its browser test verifies
  authenticated context upload, reading that file from the PTY process, and
  delivery of the response over the real WebSocket. It strips Anthropic settings
  from the test environment. This tests transport, not a real Claude response.

The optional browser checks use an existing Playwright installation:

```sh
DOJO_PLAYWRIGHT_MODULE=/path/to/playwright \
PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers \
node tests/check-tutor-browser.cjs

# Use a Python environment with the project's development dependencies installed.
DOJO_PLAYWRIGHT_MODULE=/path/to/playwright \
PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers \
python tests/check-tutor-pty.py
```

Deploy with the existing static-assets procedure. Live smoke tests may intercept
session/workspace calls with fixtures to verify the deployed UI without touching
production accounts or invoking a model. A real answer can be checked by a signed-in
user on the reading page using the already provisioned Model Relay connection.
