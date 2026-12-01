#!/bin/sh
set -eu
cd "$(dirname "$0")"
case "$(go version)" in
  *go1.26.11*) ;;
  *) echo 'Use Go 1.26.11 to rebuild the checked-in runtime.' >&2; exit 1 ;;
esac
GOTOOLCHAIN=local GOOS=js GOARCH=wasm go build -trimpath -ldflags='-s -w' -o ../../static/vendor/go-runner/runner.wasm .
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" ../../static/vendor/go-runner/wasm_exec.js
cd ../../static/vendor/go-runner
sha256sum runner.wasm wasm_exec.js > SHA256SUMS
