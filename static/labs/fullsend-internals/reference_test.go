// Original Dojo contract test. It imports Fullsend at the pinned study revision.
package course_test

import (
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"testing"

	"github.com/fullsend-ai/fullsend/internal/prescript"
)

func assertParsed(t *testing.T, path string, want prescript.Result) {
	t.Helper()
	got, err := prescript.ParseFile(path)
	if err != nil {
		t.Fatalf("ParseFile: %v", err)
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("got %#v; want %#v", got, want)
	}
}

func TestDojoCrossRepoContract(t *testing.T) {
	lib := filepath.Join(os.Getenv("DOJO_AGENTS_ROOT"), "scripts/lib/prescript-output.lib.sh")
	if _, err := os.Stat(lib); err != nil {
		t.Fatal("Use run-lab.py to supply the pinned agents checkout")
	}
	path, cleanup, err := prescript.Prepare(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	defer cleanup()
	assertParsed(t, path, prescript.Result{Outputs: map[string]string{}})
	cmd := exec.Command("/bin/bash", "--noprofile", "--norc", "-c", `set -eu; source "$1"; prescript_output skipped true; prescript_output reason 'already handled'`, "dojo-contract", lib)
	cmd.Env = []string{"PATH=/usr/bin:/bin", "FULLSEND_PRESCRIPT_OUTPUT=" + path}
	if output, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("producer failed: %v: %s", err, output)
	}
	assertParsed(t, path, prescript.Result{Skipped: true, Reason: "already handled", Outputs: map[string]string{"skipped": "true", "reason": "already handled"}})
	file, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0600)
	if err != nil {
		t.Fatal(err)
	}
	_, err = file.WriteString("skipped=false\n")
	if err != nil {
		t.Fatal(err)
	}
	if err = file.Close(); err != nil {
		t.Fatal(err)
	}
	assertParsed(t, path, prescript.Result{Skipped: false, Reason: "already handled", Outputs: map[string]string{"skipped": "false", "reason": "already handled"}})
	// Compatibility: without an output path the actual shell helper is a no-op.
	legacy := exec.Command("/bin/bash", "--noprofile", "--norc", "-c", `set -eu; source "$1"; prescript_output skipped true`, "dojo-contract", lib)
	legacy.Env = []string{"PATH=/usr/bin:/bin"}
	if output, err := legacy.CombinedOutput(); err != nil {
		t.Fatalf("legacy producer: %v: %s", err, output)
	}
	assertParsed(t, path, prescript.Result{Skipped: false, Reason: "already handled", Outputs: map[string]string{"skipped": "false", "reason": "already handled"}})
}

func TestDojoParserBoundaries(t *testing.T) {
	for name, content := range map[string]string{"miscased": "SKIPPED=true\n", "empty": "skipped=\n", "malformed": "skipped true\n", "heredoc": "reason<<EOF\nhello\nEOF\n"} {
		t.Run(name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "output")
			if err := os.WriteFile(path, []byte(content), 0600); err != nil {
				t.Fatal(err)
			}
			if _, err := prescript.ParseFile(path); err == nil {
				t.Fatal("Expected malformed output to fail")
			}
		})
	}
	if _, err := prescript.ParseFile(filepath.Join(t.TempDir(), "missing")); err == nil {
		t.Fatal("Missing output must fail")
	}
	path := filepath.Join(t.TempDir(), "output")
	if err := os.WriteFile(path, []byte("reason=already=handled\nskipped=invalid\nskipped=true\n"), 0600); err != nil {
		t.Fatal(err)
	}
	assertParsed(t, path, prescript.Result{Skipped: true, Reason: "already=handled", Outputs: map[string]string{"skipped": "true", "reason": "already=handled"}})
}
