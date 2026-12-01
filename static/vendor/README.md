# Vendored YAML parser

`js-yaml-4.1.1.mjs` is the unmodified browser ES module from
https://github.com/nodeca/js-yaml/blob/4.1.1/dist/js-yaml.mjs.
MIT license: `js-yaml-LICENSE`.

SHA-256: `efbc45850bf15f0c8ee3434983f512be656002d7507dc292c7ade4449b5d57fa`.

Vendoring lets the worker and plain Node tests share the same pinned parser,
without npm dependencies, a frontend build, or runtime CDN access for grading.
The Markov checker uses JSON_SCHEMA, never executable tags or eval. Worker
execution retains Dojo's existing timeout; input is limited to 100 KB.
