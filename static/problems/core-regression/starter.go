package main

import (
	"fmt"
)

func Verify(run func(map[string]any) (string, error)) error {
	_ = fmt.Sprintf
	return nil
}
