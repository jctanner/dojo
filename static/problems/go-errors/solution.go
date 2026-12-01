package main

import (
	"fmt"
)

func StepError(name string, cause error) error {
	if cause == nil {
		return nil
	}
	return fmt.Errorf("step %s: %w", name, cause)
}
