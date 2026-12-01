package main

import (
	"fmt"
)

func Verify(run func(map[string]any) (string, error)) error {
	v, e := run(map[string]any{"items": []any{"a", "b"}, "separator": ""})
	if e != nil || v != "ab" {
		return fmt.Errorf("empty separator regression")
	}
	if _, e = run(map[string]any{"items": []any{"a", 2}}); e == nil {
		return fmt.Errorf("accepted nonstring item")
	}
	return nil
}
