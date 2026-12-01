package main

import (
	"fmt"
	"strings"
)

func Validate(names []string) error {
	seen := map[string]bool{}
	for _, raw := range names {
		name := strings.TrimSpace(raw)
		if name == "" {
			return fmt.Errorf("empty name")
		}
		if seen[name] {
			return fmt.Errorf("duplicate name: %s", name)
		}
		seen[name] = true
	}
	return nil
}
